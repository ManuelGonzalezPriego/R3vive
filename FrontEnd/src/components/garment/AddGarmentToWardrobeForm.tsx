import React, { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { GarmentService } from "../../services/garmentService";
import { OutfitService } from "../../services/outfitService";
import { TypeService } from "../../services/typeService";
import type { Outfit, TagDTO } from "../../models/outfit/outfit.model";
import type { Type } from "../../models/type/type.model";

import "./AddGarmentToWardrobeForm.css";

type Props = {
  onCreated?: () => void;
  onClose?: () => void;
  variant?: "full" | "mini";
  showOutfitAssociation?: boolean;
};

export const AddGarmentToWardrobeForm: React.FC<Props> = ({
  onCreated,
  onClose,
}) => {
  const { id: userId } = useAuth();

  // imagen (opcional, para parecerse a tu UI)
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // campos
  const [name, setName] = useState("");
  const [size, setSize] = useState("");
  const [price, setPrice] = useState("");

  // types
  const [types, setTypes] = useState<Type[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<number | "">("");
  const [newTypeName, setNewTypeName] = useState("");

  // outfit association
  const [attachToOutfit, setAttachToOutfit] = useState<"no" | "yes">("no");
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [selectedOutfitId, setSelectedOutfitId] = useState<number | "">("");

  // ui
  const [loading, setLoading] = useState(false);
  const [loadingOutfits, setLoadingOutfits] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  // cargar types
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const all = await TypeService.getAll();
        if (!alive) return;
        setTypes(all ?? []);
      } catch {
        if (!alive) return;
        setTypes([]);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // cargar outfits solo si elige “sí”
  useEffect(() => {
    if (attachToOutfit !== "yes" || !userId) return;

    let alive = true;
    (async () => {
      setLoadingOutfits(true);
      try {
        const all = await OutfitService.getAll();
        if (!alive) return;
        const mine = (all ?? []).filter(
          (o) => Number(o.userId) === Number(userId)
        );
        setOutfits(mine);
      } catch {
        if (!alive) return;
        setOutfits([]);
      } finally {
        if (alive) setLoadingOutfits(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [attachToOutfit, userId]);

  // preview imagen
  useEffect(() => {
    if (!files.length) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(files[0]);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [files]);

  const canSubmit = useMemo(() => {
    if (!userId) return false;
    if (!name.trim()) return false;
    if (!size.trim()) return false;
    const p = Number(price);
    if (!Number.isFinite(p) || p < 0) return false;
    if (attachToOutfit === "yes" && !selectedOutfitId) return false;
    return true;
  }, [userId, name, size, price, attachToOutfit, selectedOutfitId]);

  const handlePickImage = () => fileInputRef.current?.click();

  const handleCreateType = async () => {
    setError(null);
    setOk(null);

    const t = newTypeName.trim();
    if (!t) return;

    try {
      const created = await TypeService.create(t); // ← ojo: patch en TypeService abajo
      setTypes((prev) =>
        prev.some((x) => x.id === created.id) ? prev : [...prev, created]
      );
      setSelectedTypeId(created.id);
      setNewTypeName("");
      setOk("Tipo creado y seleccionado.");
    } catch {
      setError("No se pudo crear el tipo.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setOk(null);

    if (!userId) {
      setError("No hay usuario autenticado.");
      return;
    }
    if (!canSubmit) {
      setError("Revisa los campos obligatorios.");
      return;
    }

    setLoading(true);
    try {
      const typeIds = selectedTypeId ? [Number(selectedTypeId)] : [];

      // ✅ El userId NO se pide al usuario: se toma de useAuth() (como el resto del proyecto)
      const createdGarment = await GarmentService.create(
        {
          name: name.trim(),
          size: size.trim(),
          price: Number(price),
          available: true,
          types: typeIds,
          userId: Number(userId),
        } as any,
        files
      );

      // Asociar a outfit (si elige sí): lo hacemos añadiendo Tag (x,y centro)
      if (attachToOutfit === "yes" && selectedOutfitId) {
        const outfit = await OutfitService.getOneById(Number(selectedOutfitId));

        // 1) Tags existentes
        let existingTags: TagDTO[] = Array.isArray(outfit.tags)
          ? outfit.tags
          : [];

        // 2) Si no hay tags pero sí garmentIds (outfits antiguos), los convertimos a tags para no perder prendas
        if (
          existingTags.length === 0 &&
          Array.isArray((outfit as any).garmentIds)
        ) {
          existingTags = (outfit as any).garmentIds.map((gid: number) => ({
            garmentId: gid,
            x: 50,
            y: 50,
          }));
        }

        // 3) Evitar duplicados
        const already = new Set(existingTags.map((t) => Number(t.garmentId)));
        if (!already.has(Number(createdGarment.id))) {
          existingTags = [
            ...existingTags,
            { garmentId: createdGarment.id, x: 50, y: 50 },
          ];
        }

        // 4) PATCH con TODOS los tags (esto evita que el backend limpie prendas anteriores)
        await OutfitService.update(outfit.id, {
          name: outfit.name,
          userId: outfit.userId,
          garmentIds: existingTags.map((t) => Number(t.garmentId)), // para TS (aunque el backend usa tags)
          tags: existingTags,
        } as any);
      }

      setOk("Prenda guardada correctamente.");
      setName("");
      setSize("");
      setPrice("");
      setSelectedTypeId("");
      setAttachToOutfit("no");
      setSelectedOutfitId("");
      setFiles([]);

      onCreated?.();
    } catch {
      setError("No se pudo guardar la prenda. Revisa datos / types / backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="garment-upload-shell">
      <div className="garment-upload-card">
        {onClose && (
          <button
            type="button"
            className="garment-close-btn"
            onClick={onClose}
            aria-label="Cerrar"
          >
            ✕
          </button>
        )}

        <div className="garment-upload-badge" aria-hidden="true">
          <i className="fas fa-pen"></i>
        </div>

        <div className="garment-upload-title">Subir prenda</div>
        <div className="garment-upload-subtitle">
          Rellena los datos y guarda <br /> para subir la prenda
        </div>

        {/* Imagen (opcional) */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: "none" }}
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
        />

        <div
          className={`image-area garment-photo-area ${
            previewUrl ? "has-image" : "is-empty"
          }`}
          onClick={handlePickImage}
          style={
            previewUrl
              ? { background: `url(${previewUrl}) center / cover no-repeat` }
              : undefined
          }
        >
          {!previewUrl && (
            <div className="image-area-placeholder">
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3l2-3h8l2 3h3a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
          )}
        </div>

        {/* “preview” del nombre como en tu captura */}
        <div className="garment-name-preview">{name.trim() || "\u00A0"}</div>

        {error && <div className="garment-msg garment-msg--error">{error}</div>}
        {ok && <div className="garment-msg garment-msg--ok">{ok}</div>}

        <form onSubmit={handleSubmit} className="garment-form">
          <label className="garment-label">
            Nombre de la prenda <span className="req">*</span>
          </label>
          <input
            className="auth-input garment-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre"
          />

          <div className="garment-two-cols">
            <div>
              <label className="garment-label">
                Talla <span className="req">*</span>
              </label>
              <input
                className="auth-input garment-input"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="Talla"
              />
            </div>

            <div>
              <label className="garment-label">
                Precio <span className="req">*</span>
              </label>
              <input
                className="auth-input garment-input"
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Precio"
              />
            </div>
          </div>

          <label className="garment-label">Tipo de ropa</label>
          <select
            className="auth-input garment-input"
            value={selectedTypeId}
            onChange={(e) =>
              setSelectedTypeId(e.target.value ? Number(e.target.value) : "")
            }
          >
            <option value="">Opcional.</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.type}
              </option>
            ))}
          </select>

          <div className="garment-new-type-row">
            <input
              className="auth-input garment-input"
              value={newTypeName}
              onChange={(e) => setNewTypeName(e.target.value)}
              placeholder="Crear nuevo tipo (opcional)"
            />
            <button
              type="button"
              className="garment-mini-btn"
              onClick={handleCreateType}
              disabled={!newTypeName.trim()}
            >
              Crear
            </button>
          </div>

          <label className="garment-label">
            ¿Asociar a Outfit existente? <span className="req">*</span>
          </label>
          <select
            className="auth-input garment-input"
            value={attachToOutfit}
            onChange={(e) => {
              const v = e.target.value as "no" | "yes";
              setAttachToOutfit(v);
              if (v === "no") setSelectedOutfitId("");
            }}
          >
            <option value="no">No</option>
            <option value="yes">Sí</option>
          </select>

          {attachToOutfit === "yes" && (
            <select
              className="auth-input garment-input"
              value={selectedOutfitId}
              onChange={(e) =>
                setSelectedOutfitId(
                  e.target.value ? Number(e.target.value) : ""
                )
              }
              disabled={loadingOutfits}
            >
              <option value="">
                {loadingOutfits
                  ? "Cargando outfits..."
                  : "Selecciona un outfit"}
              </option>
              {outfits.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          )}

          <button
            className="garment-save-btn"
            type="submit"
            disabled={loading || !canSubmit}
          >
            {loading ? "Guardando..." : "Guardar prenda"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddGarmentToWardrobeForm;

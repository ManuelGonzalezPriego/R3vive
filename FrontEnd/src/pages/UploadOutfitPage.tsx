import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { GarmentService } from "../services/garmentService";
import { OutfitService } from "../services/outfitService";
import PageTitle from "../components/ui/PageTitle";
import { useToast } from "../context/ToastContext";

// Interfaz local para el estado visual de los tags
interface Tag {
  id: number; // ID temporal para el renderizado en React
  x: number;
  y: number;
  garmentId: number;
}

const belongsToMe = (g: any, userId: number) => {
  const uid = g?.userId ?? g?.user?.id ?? g?.ownerId;
  return uid != null && Number(uid) === Number(userId);
};

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

const UploadOutfitPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useAuth();

  const [wardrobe, setWardrobe] = useState<any[]>([]);
  const [loadingWardrobe, setLoadingWardrobe] = useState(true);

  const [outfitName, setOutfitName] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { push } = useToast();

  // Ref para calcular coordenadas en drag (mejor que e.currentTarget)
  const imageRef = useRef<HTMLDivElement | null>(null);
  const draggingTempRef = useRef(false);

  const [tags, setTags] = useState<Tag[]>([]);
  const [tempTag, setTempTag] = useState<Omit<Tag, "id"> | null>(null);

  // 1. Cargar el armario del usuario
  useEffect(() => {
    const load = async () => {
      if (!id) {
        setWardrobe([]);
        setLoadingWardrobe(false);
        return;
      }

      setLoadingWardrobe(true);

      const local = JSON.parse(
        localStorage.getItem("userWardrobe") || "[]"
      ) as any[];

      let api: any[] = [];
      try {
        api = await GarmentService.getAll();
      } catch {
        api = [];
      }

      const merged = [
        ...api.filter((g) => belongsToMe(g, id)),
        ...local.filter((g) => belongsToMe(g, id)),
      ];

      const map = new Map<string, any>();
      merged.forEach((g) => map.set(String(g.id), g));
      setWardrobe(Array.from(map.values()));

      setLoadingWardrobe(false);
    };

    load();
  }, [id]);

  // 2. Preview de la imagen seleccionada
  useEffect(() => {
    if (!photoFile) {
      setPhotoPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  // Mapa para buscar prendas rápido por ID
  const wardrobeById = useMemo(() => {
    const map = new Map<number, any>();
    wardrobe.forEach((g) => map.set(Number(g.id), g));
    return map;
  }, [wardrobe]);

  // --- Drag del tempTag (solo si garmentId === 0) ---
  const updateTempTagFromClient = (clientX: number, clientY: number) => {
    if (!imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    setTempTag((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        x: clamp(x, 0, 100),
        y: clamp(y, 0, 100),
      };
    });
  };

  const onTempTagPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Solo arrastrable si existe tempTag y todavía NO tiene prenda asignada
    if (!tempTag) return;
    if (Number(tempTag.garmentId) !== 0) return;

    e.stopPropagation();
    draggingTempRef.current = true;

    e.currentTarget.setPointerCapture(e.pointerId);
    updateTempTagFromClient(e.clientX, e.clientY);
  };

  const onTempTagPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingTempRef.current) return;
    updateTempTagFromClient(e.clientX, e.clientY);
  };

  const onTempTagPointerUpOrCancel = () => {
    draggingTempRef.current = false;
  };

  // Manejador de clics en la imagen (añadir tag)
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tempTag) return;

    if (!photoPreviewUrl) {
      fileInputRef.current?.click();
      return;
    }

    if (tags.length >= 10) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setTempTag({ x, y, garmentId: 0 });
  };

  const handleSaveTag = () => {
    if (!tempTag) return;
    if (!tempTag.garmentId || !wardrobeById.has(Number(tempTag.garmentId))) {
      push({ type: "error", message: "..." });

      return;
    }
    setTags((prev) => [...prev, { id: Date.now(), ...tempTag }]);
    setTempTag(null);
  };

  const handleDeleteTag = (idToDelete: number) => {
    setTags((prev) => prev.filter((t) => t.id !== idToDelete));
  };

  // -------------------------------------------------------------
  // ✅ FUNCIÓN CORREGIDA PARA ENVIAR GARMENTIDS Y TAGS
  // -------------------------------------------------------------
  const handlePublish = async () => {
    if (!id) {
      navigate("/login");
      return;
    }
    if (!photoFile) {
      push({ type: "error", message: "..." });

      return;
    }
    if (tags.length === 0) {
      push({ type: "error", message: "..." });

      return;
    }

    const name = outfitName.trim() || "Outfit";

    // 1. Preparar el array de Tags limpio (TagDTO)
    const tagsPayload = tags.map((t) => ({
      garmentId: Number(t.garmentId),
      x: t.x,
      y: t.y,
    }));

    // 2. Preparar el array de IDs de prendas (garmentIds)
    const garmentIdsPayload = Array.from(
      new Set(tagsPayload.map((t) => t.garmentId))
    );

    // 3. Crear el objeto final que cumple con CreateOutfitDTO
    const outfitData = {
      name: name,
      userId: id,
      garmentIds: garmentIdsPayload,
      tags: tagsPayload,
    };

    try {
      console.log("Enviando Payload:", outfitData);

      // 4. Enviar al servicio
      const response = await OutfitService.create(outfitData, [photoFile]);

      console.log("Respuesta del servidor:", response);

      const createdId = response?.id;

      if (!createdId) {
        console.error("No se recibió ID del outfit creado", response);
        push({ type: "error", message: "..." });

        return;
      }

      // 5. Redirigir al detalle
      navigate(`/outfit/${createdId}`);
    } catch (e) {
      console.error("Error fatal creando outfit:", e);
      push({ type: "error", message: "..." });
    }
  };

  return (
    <div className="container fade-in" style={{ marginTop: "20px" }}>
      <PageTitle title="Crear un Outfit" />

      <div style={{ marginTop: "15px", marginBottom: "10px" }}>
        <label style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
          Nombre (opcional)
        </label>
        <input
          className="auth-input"
          type="text"
          placeholder="Ej: Outfit diario"
          value={outfitName}
          onChange={(e) => setOutfitName(e.target.value)}
        />
      </div>

      <div className="upload-layout">
        {/* Zona de imagen */}
        <div
          ref={imageRef}
          className={`image-area ${photoPreviewUrl ? "has-image" : "is-empty"}`}
          onClick={handleImageClick}
          style={
            photoPreviewUrl
              ? {
                  background: `url(${photoPreviewUrl}) center / cover no-repeat`,
                }
              : undefined
          }
        >
          {!photoPreviewUrl && (
            <div className="image-area-placeholder">
              <svg
                width="84"
                height="84"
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

              <div className="image-area-placeholder-title">
                Sube una foto del outfit
              </div>
              <div className="image-area-placeholder-subtitle">
                Luego haz clic en la imagen para añadir tags
              </div>
            </div>
          )}

          {/* Renderizado de Tags sobre la imagen */}
          {tags.map((t) => {
            const g = wardrobeById.get(Number(t.garmentId));
            return (
              <div
                key={t.id}
                className="tag-point"
                style={{ left: `${t.x}%`, top: `${t.y}%` }}
              >
                <span className="tooltip">{g ? g.name : "Prenda"}</span>
              </div>
            );
          })}

          {/* Punto temporal mientras seleccionas */}
          {tempTag && tempTag.x !== undefined && (
            <div
              className="tag-point active"
              style={{
                left: `${tempTag.x}%`,
                top: `${tempTag.y}%`,
                cursor: Number(tempTag.garmentId) === 0 ? "grab" : "default",
                zIndex: 10,
              }}
              onPointerDown={onTempTagPointerDown}
              onPointerMove={onTempTagPointerMove}
              onPointerUp={onTempTagPointerUpOrCancel}
              onPointerCancel={onTempTagPointerUpOrCancel}
            />
          )}
        </div>

        {/* Zona de formulario lateral */}
        <div className="form-area">
          {tempTag ? (
            <div className="tag-form-card fade-in">
              <h3>Nueva etiqueta</h3>

              {loadingWardrobe ? (
                <p style={{ color: "var(--text-gray)" }}>Cargando armario…</p>
              ) : wardrobe.length === 0 ? (
                <div className="empty-state-form">
                  <p>No tienes prendas en tu armario todavía.</p>
                </div>
              ) : (
                <select
                  className="auth-input"
                  aria-label="Selecciona una prenda del armario"
                  value={tempTag.garmentId || 0}
                  onChange={(e) =>
                    setTempTag({
                      ...tempTag,
                      garmentId: Number(e.target.value),
                    })
                  }
                >
                  <option value={0} disabled>
                    Selecciona una prenda…
                  </option>
                  {wardrobe
                    .slice()
                    .sort((a, b) => Number(b.id) - Number(a.id))
                    .map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} {g.size ? `· ${g.size}` : ""}
                      </option>
                    ))}
                </select>
              )}

              <div className="btn-action-group" style={{ marginTop: 20 }}>
                <button
                  className="btn-primary"
                  style={{ flex: 1 }}
                  type="button"
                  onClick={handleSaveTag}
                >
                  Guardar Tag
                </button>
                <button
                  className="btn-secondary"
                  style={{ flex: 1 }}
                  type="button"
                  onClick={() => setTempTag(null)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="fade-in" style={{ width: "100%" }}>
              <h3 className="wardrobe-title">
                <b>Foto del Outfit</b>
              </h3>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="auth-input"
                placeholder="Selecciona una foto del outfit"
                onChange={(e) => {
                  const f = e.target.files?.[0] || null;
                  setPhotoFile(f);
                  setTags([]);
                  setTempTag(null);
                }}
              />

              <h3 className="wardrobe-title">
                <b>Nº de Tags ({tags.length})</b>
              </h3>
              {tags.length === 0 ? (
                <p style={{ color: "var(--text-gray)" }}>
                  {photoPreviewUrl
                    ? "Haz clic en la foto para añadir tags."
                    : "Sube una foto para empezar."}
                </p>
              ) : (
                <div
                  style={{
                    marginTop: 12,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  {tags.map((t) => {
                    const g = wardrobeById.get(Number(t.garmentId));
                    return (
                      <div
                        key={t.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: 12,
                          background: "var(--white)",
                          borderRadius: 8,
                          border: "1px solid #eee",
                        }}
                      >
                        <div>
                          <div
                            style={{ fontWeight: 600, color: "var(--primary)" }}
                          >
                            {g?.name ?? "Prenda"}
                          </div>
                          <div
                            style={{
                              fontSize: "0.9rem",
                              color: "var(--text-gray)",
                            }}
                          >
                            {g?.size ? `Talla ${g.size}` : ""}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteTag(t.id)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#ff7675",
                            cursor: "pointer",
                          }}
                          title="Eliminar tag"
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                className="btn-primary"
                style={{ marginTop: 20, width: "100%" }}
                type="button"
                onClick={handlePublish}
              >
                Publicar Outfit
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadOutfitPage;

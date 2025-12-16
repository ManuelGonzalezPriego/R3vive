import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { GarmentService } from "../services/garmentService";
import { OutfitService } from "../services/outfitService";

interface Tag {
  id: number;
  x: number;
  y: number;
  garmentId: number;
}

const belongsToMe = (g: any, userId: number) => {
  const uid = g?.userId ?? g?.user?.id ?? g?.ownerId;
  return uid != null && Number(uid) === Number(userId);
};

const UploadOutfitPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useAuth();

  const [wardrobe, setWardrobe] = useState<any[]>([]);
  const [loadingWardrobe, setLoadingWardrobe] = useState(true);

  const [outfitName, setOutfitName] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tags, setTags] = useState<Tag[]>([]);
  const [tempTag, setTempTag] = useState<Omit<Tag, "id"> | null>(null);

  // Cargar armario (API + localStorage), filtrado por usuario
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

  // Preview de imagen
  useEffect(() => {
    if (!photoFile) {
      setPhotoPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPhotoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photoFile]);

  const wardrobeById = useMemo(() => {
    const map = new Map<number, any>();
    wardrobe.forEach((g) => map.set(Number(g.id), g));
    return map;
  }, [wardrobe]);

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tempTag) return;

    // ✅ Si no hay foto aún, abre el selector (sin alert, sin romper layout)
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
      alert("Selecciona una prenda del armario.");
      return;
    }
    setTags((prev) => [...prev, { id: Date.now(), ...tempTag }]);
    setTempTag(null);
  };

  const handleDeleteTag = (idToDelete: number) => {
    setTags((prev) => prev.filter((t) => t.id !== idToDelete));
  };

  const handlePublish = async () => {
    if (!id) {
      navigate("/login");
      return;
    }
    if (!photoFile) {
      alert("Necesitas subir una foto del outfit.");
      return;
    }
    if (tags.length === 0) {
      alert("Añade al menos un tag.");
      return;
    }

    const garmentIds = Array.from(
      new Set(tags.map((t) => Number(t.garmentId)))
    );
    const name = outfitName.trim() || "Outfit";

    try {
      // ✅ 1) Crear en BACKEND (Swagger)
      const created = await OutfitService.create(
        { name, userId: id, garmentIds },
        [photoFile]
      );

      // ✅ 2) Guardar tags (x,y) en localStorage porque backend no los guarda
      const tagMap = JSON.parse(localStorage.getItem("outfitTags") || "{}");
      tagMap[String(created.id)] = tags;
      localStorage.setItem("outfitTags", JSON.stringify(tagMap));

      // ✅ 3) Redirigir a Mis Outfits y abrirlo grande
      navigate(`/profile/saved?outfitId=${created.id}`);
    } catch (e) {
      console.error(e);
      alert("Error creando el outfit en el servidor.");
    }
  };

  return (
    <div className="container fade-in" style={{ marginTop: "20px" }}>
      <h2>Crear Outfit</h2>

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
        <div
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

          {tempTag && (
            <div
              className="tag-point active"
              style={{ left: `${tempTag.x}%`, top: `${tempTag.y}%` }}
            />
          )}
        </div>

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
              <h3>Foto del outfit</h3>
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

              <h3 style={{ marginTop: 20 }}>Etiquetas ({tags.length})</h3>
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

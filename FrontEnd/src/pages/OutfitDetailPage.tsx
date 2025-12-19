import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { OutfitService } from "../services/outfitService";
import type {
  Outfit,
  TagDTO,
  CreateOutfitDTO,
} from "../models/outfit/outfit.model";
import { GarmentService } from "../services/garmentService";
import { useToast } from "../context/ToastContext";
import ConfirmModal from "../components/ui/ConfirmModal";

// Helpers de Imagen
const resolveImageUrl = (url?: string): string | null => {
  if (!url) return null;
  if (url.startsWith("http") || url.startsWith("data:")) return url;
  const path = url.startsWith("/") ? url : `/${url}`;
  return encodeURI(`http://localhost:8080${path}`);
};

const resolveOutfitImage = (outfit: Outfit | null) => {
  const raw = outfit?.imageUrls?.[0] ?? null;
  return resolveImageUrl(raw!);
};

const resolveGarmentImage = (g: any) => {
  const raw = g?.imageUrls?.[0] ?? g?.image ?? null;
  return resolveImageUrl(raw);
};

// Helper para verificar propiedad
function belongsToMe(g: any, userId: any) {
  return Number(g?.userId ?? g?.user?.id) === Number(userId);
}

const OutfitDetailPage: React.FC = () => {
  const { id: paramId } = useParams();
  const { id: currentUserId } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from as string | undefined;

  const [outfit, setOutfit] = useState<Outfit | null>(null);
  const [wardrobe, setWardrobe] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados de Edición
  const [isEditing, setIsEditing] = useState(false);

  const [tags, setTags] = useState<TagDTO[]>([]);
  const [tempTag, setTempTag] = useState<Partial<TagDTO> | null>(null);
  const [outfitName, setOutfitName] = useState("");

  const isOwner = useMemo(() => {
    if (!outfit || !currentUserId) return false;
    return Number(outfit.userId) === Number(currentUserId);
  }, [outfit, currentUserId]);

  const wardrobeById = useMemo(() => {
    const map = new Map<number, any>();
    wardrobe.forEach((g) => map.set(Number(g.id), g));
    return map;
  }, [wardrobe]);

  // ✅ Dedup: evita prendas repetidas (múltiples tags al mismo garmentId)
  const uniqueTags = useMemo(() => {
    const seen = new Set<number>();
    return (tags || []).filter((t) => {
      const gid = Number(t.garmentId);
      if (!gid) return false;
      if (seen.has(gid)) return false;
      seen.add(gid);
      return true;
    });
  }, [tags]);

  // Hover: qué prenda está “activa” por pasar el ratón por tag o por la tarjeta
  const [hoveredGarmentId, setHoveredGarmentId] = useState<number | null>(null);

  const { push } = useToast();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Drag del tag temporal (solo cuando garmentId=0)
  const imageRef = React.useRef<HTMLDivElement | null>(null);
  const draggingTempRef = React.useRef(false);

  // 1. CARGA DE DATOS
  useEffect(() => {
    const loadData = async () => {
      if (!paramId) return;
      setLoading(true);

      try {
        let allGarments: any[] = [];
        try {
          const apiGarments = await GarmentService.getAll();
          allGarments = [...apiGarments];
        } catch (e) {
          console.error("Error cargando armario", e);
        }

        const localWardrobe = JSON.parse(
          localStorage.getItem("userWardrobe") || "[]"
        );
        const mergedWardrobe = [...allGarments, ...localWardrobe];

        const mapW = new Map<string, any>();
        mergedWardrobe.forEach((g) => mapW.set(String(g.id), g));
        setWardrobe(Array.from(mapW.values()));

        let foundOutfit: Outfit | null = null;
        try {
          foundOutfit = await OutfitService.getOneById(Number(paramId));
        } catch {
          console.error("Error fetching specific outfit");
        }

        if (foundOutfit) {
          setOutfit(foundOutfit);
          setOutfitName(foundOutfit.name || "");

          const serverTags = foundOutfit.tags || [];
          const localTagsMap = JSON.parse(
            localStorage.getItem("outfitTags") || "{}"
          );
          const myLocalTags = localTagsMap[String(foundOutfit.id)] || [];

          if (serverTags.length > 0) setTags(serverTags);
          else if (myLocalTags.length > 0) setTags(myLocalTags);
          else setTags([]);
        }
      } catch (error) {
        console.error("Error cargando datos:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [paramId]);

  // --- FUNCIONES VISUALES ---
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditing || !isOwner) return;
    if (tempTag) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setTempTag({ x, y, garmentId: 0 });
  };

  const clamp = (n: number, min: number, max: number) =>
    Math.max(min, Math.min(max, n));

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
    if (!isEditing || !isOwner || !tempTag) return;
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

  const saveTempTag = () => {
    if (!tempTag?.garmentId) return alert("Selecciona una prenda.");
    if (tags.some((t) => Number(t.garmentId) === Number(tempTag.garmentId))) {
      return alert("Esa prenda ya está puesta.");
    }
    const newTag: TagDTO = {
      garmentId: tempTag.garmentId,
      x: tempTag.x!,
      y: tempTag.y!,
    };
    setTags((prev) => [...prev, newTag]);
    setTempTag(null);
  };

  const removeTag = (garmentId: number) => {
    setTags((prev) => prev.filter((t) => t.garmentId !== garmentId));
  };

  const handleSaveChanges = async () => {
    if (!outfit) return;
    try {
      const updatePayload: CreateOutfitDTO = {
        name: outfitName,
        userId: Number(outfit.userId),
        garmentIds: tags.map((t) => Number(t.garmentId)),
        tags: tags,
      };
      const updatedOutfit = await OutfitService.update(
        Number(outfit.id),
        updatePayload
      );
      setOutfit(updatedOutfit);

      if (updatedOutfit.tags && updatedOutfit.tags.length > 0) {
        setTags(updatedOutfit.tags);
        const localTagsMap = JSON.parse(
          localStorage.getItem("outfitTags") || "{}"
        );
        delete localTagsMap[String(outfit.id)];
        localStorage.setItem("outfitTags", JSON.stringify(localTagsMap));
      }

      setIsEditing(false);
      setTempTag(null);
      alert("¡Guardado correctamente!");
    } catch (error) {
      console.error("Error al guardar:", error);
      alert("Error al conectar con el servidor.");
    }
  };

  // ✅ Borrar: abre modal (la acción real está en ConfirmModal.onConfirm)
  const handleDeleteOutfit = () => {
    if (!outfit?.id || deleting) return;
    setShowDeleteConfirm(true);
  };

  // --- RENDER ---
  if (loading)
    return (
      <div className="container" style={{ marginTop: 50, textAlign: "center" }}>
        Cargando...
      </div>
    );

  if (!outfit)
    return (
      <div className="container" style={{ marginTop: 50, textAlign: "center" }}>
        No encontrado.
      </div>
    );

  const outfitImgUrl = resolveOutfitImage(outfit);

  return (
    <div
      className="container fade-in"
      style={{ marginTop: "20px", paddingBottom: 40 }}
    >
      {/* CABECERA */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <div
          onClick={() => {
            if (from) navigate(from);
            else navigate(-1);
          }}
          style={{
            cursor: "pointer",
            color: "#666",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "1rem",
          }}
        >
          <i className="fas fa-arrow-left"></i> Volver
        </div>

        {isOwner && !isEditing && (
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={() => setIsEditing(true)}>
              Editar
            </button>

            <button
              className="btn-secondary"
              style={{ color: "red", borderColor: "red" }}
              onClick={handleDeleteOutfit}
              title="Borrar outfit"
            >
              Borrar
            </button>
          </div>
        )}

        {isEditing && (
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-primary" onClick={handleSaveChanges}>
              Guardar
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                setIsEditing(false);
                setTempTag(null);
                setTags(outfit.tags || tags);
                setOutfitName(outfit.name);
              }}
            >
              Cancelar
            </button>
          </div>
        )}
      </div>

      {isEditing ? (
        <input
          className="auth-input"
          value={outfitName}
          onChange={(e) => setOutfitName(e.target.value)}
          placeholder="Nombre del outfit..."
          style={{ fontSize: "1.5rem", fontWeight: "bold", marginBottom: 20 }}
        />
      ) : (
        <h2 className="wardrobe-title" style={{ marginBottom: 20 }}>
          {outfit.name}
        </h2>
      )}

      {/* --- Layout --- */}
      <div className="upload-layout">
        {/* IMAGEN */}
        <div
          ref={imageRef}
          className="image-area"
          onClick={handleImageClick}
          style={{
            cursor: isEditing ? "crosshair" : "default",
            position: "relative",
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            overflow: "hidden",
            aspectRatio: "3 / 4",
            maxWidth: "400px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {outfitImgUrl ? (
            <img
              src={outfitImgUrl}
              alt="outfit"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                pointerEvents: "none",
              }}
            />
          ) : (
            <div style={{ color: "#999" }}>Sin imagen</div>
          )}

          {/* ✅ Tags en imagen: renderiza solo únicos */}
          {uniqueTags.map((t, idx) => {
            const g = wardrobeById.get(Number(t.garmentId));
            const isHot =
              hoveredGarmentId != null &&
              Number(t.garmentId) === Number(hoveredGarmentId);

            return (
              <div
                key={t.id || `temp-${idx}`}
                className="tag-point"
                style={{
                  left: `${t.x}%`,
                  top: `${t.y}%`,
                  transform: isHot
                    ? "translate(-50%, -50%) scale(1.15)"
                    : "translate(-50%, -50%)",
                  boxShadow: isHot
                    ? "0 0 0 6px rgba(108,92,231,0.18)"
                    : undefined,
                  zIndex: isHot ? 5 : 2,
                }}
                onMouseEnter={() => setHoveredGarmentId(Number(t.garmentId))}
                onMouseLeave={() => setHoveredGarmentId(null)}
              >
                <span className="tooltip">{g ? g.name : "..."}</span>
              </div>
            );
          })}

          {tempTag && tempTag.x !== undefined && (
            <div
              className="tag-point active"
              style={{
                left: `${tempTag.x}%`,
                top: `${tempTag.y}%`,
                cursor:
                  isEditing && isOwner && Number(tempTag.garmentId) === 0
                    ? "grab"
                    : "default",
                zIndex: 10,
              }}
              onPointerDown={onTempTagPointerDown}
              onPointerMove={onTempTagPointerMove}
              onPointerUp={onTempTagPointerUpOrCancel}
              onPointerCancel={onTempTagPointerUpOrCancel}
            />
          )}
        </div>

        {/* LISTA DE PRENDAS */}
        <div className="form-area" style={{ justifyContent: "flex-start" }}>
          {isEditing && tempTag ? (
            <div className="tag-form-card fade-in" style={{ width: "100%" }}>
              <h4>Seleccionar Prenda</h4>
              <select
                className="auth-input"
                style={{ marginTop: 10 }}
                onChange={(e) =>
                  setTempTag({ ...tempTag, garmentId: Number(e.target.value) })
                }
                value={tempTag.garmentId || 0}
              >
                <option value={0} disabled>
                  Elige...
                </option>
                {wardrobe
                  .filter((g) => belongsToMe(g, currentUserId))
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
              </select>
              <div style={{ display: "flex", gap: 10, marginTop: 15 }}>
                <button
                  className="btn-primary"
                  style={{ flex: 1 }}
                  onClick={saveTempTag}
                >
                  OK
                </button>
                <button
                  className="btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setTempTag(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div
              className="tag-form-card"
              style={{ width: "100%", maxWidth: "none" }}
            >
              <h4 className="wardrobe-title">
                <b>Lista de Prendas ({uniqueTags.length})</b>
              </h4>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  marginTop: 10,
                }}
              >
                {uniqueTags.map((t, idx) => {
                  const g = wardrobeById.get(Number(t.garmentId));
                  const gImg = g ? resolveGarmentImage(g) : null;

                  const isHot =
                    hoveredGarmentId != null &&
                    Number(t.garmentId) === Number(hoveredGarmentId);

                  return (
                    <div
                      key={t.id || `list-${idx}`}
                      onClick={() => {
                        if (!isEditing && g?.id) {
                          navigate(`/item/${g.id}`, {
                            state: { cameFromOutfitId: outfit.id },
                          });
                        }
                      }}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: 10,
                        border: isHot
                          ? "1px solid rgba(108,92,231,0.55)"
                          : "1px solid #eee",
                        borderRadius: 8,
                        alignItems: "center",
                        backgroundColor: isHot
                          ? "rgba(108,92,231,0.06)"
                          : "white",
                        cursor: isEditing ? "default" : "pointer",
                        transition:
                          "background 0.2s, border-color 0.2s, transform 0.2s",
                        transform: isHot ? "translateY(-1px)" : "none",
                      }}
                      onMouseEnter={(e) => {
                        if (!isEditing) {
                          setHoveredGarmentId(Number(t.garmentId));
                          e.currentTarget.style.background = isHot
                            ? "rgba(108,92,231,0.06)"
                            : "#f9f9f9";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isEditing) {
                          setHoveredGarmentId(null);
                          e.currentTarget.style.background = "white";
                        }
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 4,
                          background: gImg
                            ? `url("${gImg}") center/cover`
                            : "#ddd",
                        }}
                      />

                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: "bold", fontSize: "0.9rem" }}>
                          {g?.name || "Cargando..."}
                        </div>
                      </div>

                      {isEditing && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeTag(t.garmentId);
                          }}
                          title="Eliminar prenda"
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "red",
                            cursor: "pointer",
                          }}
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      )}
                    </div>
                  );
                })}

                {uniqueTags.length === 0 && (
                  <div style={{ color: "#888", fontStyle: "italic" }}>
                    No hay prendas etiquetadas.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ✅ Confirmación borrar (con borrado real) */}
      <ConfirmModal
        open={showDeleteConfirm}
        title="¿Eliminar outfit?"
        description="Esta acción no se puede deshacer."
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        loading={deleting}
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={async () => {
          try {
            if (!outfit?.id) return;
            setDeleting(true);

            await OutfitService.DeleteById(Number(outfit.id));

            push({ type: "success", message: "Outfit eliminado." });

            // Si venías desde un post, vuelve ahí. Si no, vuelve a guardados.
            if (from) navigate(from);
            else navigate("/profile/saved");
          } catch (e) {
            console.error(e);
            push({ type: "error", message: "No se pudo eliminar el outfit." });
          } finally {
            setDeleting(false);
            setShowDeleteConfirm(false);
          }
        }}
      />
    </div>
  );
};

export default OutfitDetailPage;

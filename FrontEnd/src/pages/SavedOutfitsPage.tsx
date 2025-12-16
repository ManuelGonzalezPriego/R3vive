import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ProductCard from "../components/common/ProductCard";
import { useAuth } from "../context/AuthContext";
import { OutfitService } from "../services/outfitService";
import { GarmentService } from "../services/garmentService";
import type { Outfit } from "../models/outfit/outfit.model";

type Tag = { id: number; x: number; y: number; garmentId: number };

const resolveImageUrl = (outfit: Outfit): string | null => {
  const raw = outfit?.imageUrls?.[0] ?? null;
  if (!raw) return null;

  if (raw.startsWith("http") || raw.startsWith("data:")) return raw;

  const path = raw.startsWith("/") ? raw : `/${raw}`;
  return encodeURI(`http://localhost:8080${path}`);
};

const resolveGarmentImageUrl = (g: any): string | null => {
  const raw = g?.imageUrls?.[0] ?? g?.image ?? null;
  if (!raw) return null;

  if (raw.startsWith("http") || raw.startsWith("data:")) return raw;

  const path = raw.startsWith("/") ? raw : `/${raw}`;
  return encodeURI(`http://localhost:8080${path}`);
};

const SavedOutfitsPage: React.FC = () => {
  const { id } = useAuth();
  const [items, setItems] = useState<Outfit[]>([]);
  const [wardrobe, setWardrobe] = useState<any[]>([]);
  const location = useLocation();
  const navigate = useNavigate();

  const outfitId = useMemo(() => {
    const p = new URLSearchParams(location.search);
    return p.get("outfitId");
  }, [location.search]);

  // 1) Outfits desde BACKEND
  useEffect(() => {
    const load = async () => {
      if (!id) {
        setItems([]);
        return;
      }
      const all = await OutfitService.getAll();
      const mine = all.filter((o) => Number(o.userId) === Number(id));
      setItems(mine);
    };
    load().catch(console.error);
  }, [id]);

  // 2) Armario para tooltips/lista
  useEffect(() => {
    const load = async () => {
      if (!id) return;

      const local = JSON.parse(
        localStorage.getItem("userWardrobe") || "[]"
      ) as any[];

      let api: any[] = [];
      try {
        api = await GarmentService.getAll();
      } catch {
        api = [];
      }

      const belongsToMe = (g: any, userId: number) =>
        Number(g?.userId ?? g?.user?.id) === Number(userId);

      const merged = [
        ...api.filter((g) => belongsToMe(g, id)),
        ...local.filter((g) => belongsToMe(g, id)),
      ];

      const map = new Map<string, any>();
      merged.forEach((g) => map.set(String(g.id), g));
      setWardrobe(Array.from(map.values()));
    };

    load().catch(console.error);
  }, [id]);

  const wardrobeById = useMemo(() => {
    const map = new Map<number, any>();
    wardrobe.forEach((g) => map.set(Number(g.id), g));
    return map;
  }, [wardrobe]);

  const selected = useMemo(() => {
    if (!outfitId) return null;
    return items.find((o) => String(o.id) === String(outfitId)) ?? null;
  }, [items, outfitId]);

  const selectedImg = selected ? resolveImageUrl(selected) : null;

  const selectedTags: Tag[] = useMemo(() => {
    if (!selected) return [];
    const tagMap = JSON.parse(localStorage.getItem("outfitTags") || "{}");
    return (tagMap[String(selected.id)] || []) as Tag[];
  }, [selected]);

  // ✅ fallback: si no hay tags guardados, al menos mostramos las prendas por garmentIds (backend)
  const tagOrGarmentList = useMemo(() => {
    if (!selected) return [];
    if (selectedTags.length > 0) return selectedTags;

    return (selected.garmentIds || []).map((gid, idx) => ({
      id: gid * 1000 + idx,
      garmentId: gid,
      x: null,
      y: null,
    }));
  }, [selected, selectedTags]);

  // ✅ eliminar outfit (desde listado)
  const handleDeleteOutfit = async (outfitIdToDelete: number) => {
    const ok = window.confirm("¿Seguro que quieres eliminar este outfit?");
    if (!ok) return;

    try {
      await OutfitService.DeleteById(outfitIdToDelete);

      // quitar de estado
      setItems((prev) =>
        prev.filter((o) => Number(o.id) !== Number(outfitIdToDelete))
      );

      // limpiar tags guardados localmente (si existían)
      const tagMap = JSON.parse(localStorage.getItem("outfitTags") || "{}");
      if (tagMap[String(outfitIdToDelete)]) {
        delete tagMap[String(outfitIdToDelete)];
        localStorage.setItem("outfitTags", JSON.stringify(tagMap));
      }

      // si estabas viendo el detalle de ese outfit, vuelve a la lista
      if (outfitId && Number(outfitId) === Number(outfitIdToDelete)) {
        navigate("/profile/saved");
      }
    } catch (e) {
      console.error(e);
      alert("No se pudo eliminar el outfit.");
    }
  };

  return (
    <div className="container fade-in" style={{ marginTop: "20px" }}>
      <h2>Mis Outfits</h2>

      {selected && (
        <div style={{ marginTop: 15 }}>
          <button
            className="btn-secondary"
            onClick={() => navigate("/profile/saved")}
            style={{ marginBottom: 16 }}
          >
            ← Volver
          </button>

          <h3 style={{ marginBottom: 14 }}>{selected.name ?? "Outfit"}</h3>

          <div className="upload-layout">
            {/* IZQUIERDA: FOTO */}
            <div
              className="image-area"
              style={
                selectedImg
                  ? {
                      backgroundImage: `url("${selectedImg}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                      cursor: "default",
                    }
                  : { cursor: "default" }
              }
            >
              {/* ✅ puntos SOLO si existen tags con coordenadas */}
              {selectedTags.map((t: any) => {
                const g = wardrobeById.get(Number(t.garmentId));
                return (
                  <div
                    key={t.id ?? `${t.x}-${t.y}-${t.garmentId}`}
                    className="tag-point"
                    style={{ left: `${t.x}%`, top: `${t.y}%` }}
                  >
                    <span className="tooltip">{g ? g.name : "Prenda"}</span>
                  </div>
                );
              })}
            </div>

            {/* DERECHA: DETALLES */}
            <div className="form-area" style={{ justifyContent: "flex-start" }}>
              <div
                className="tag-form-card"
                style={{ maxWidth: "none", width: "100%" }}
              >
                <h4 style={{ marginBottom: 14 }}>Prendas etiquetadas</h4>

                {tagOrGarmentList.length === 0 ? (
                  <p style={{ color: "var(--text-gray)" }}>
                    Este outfit no tiene prendas asociadas.
                  </p>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    {tagOrGarmentList.map((t: any) => {
                      const g = wardrobeById.get(Number(t.garmentId));
                      const gImg = g ? resolveGarmentImageUrl(g) : null;

                      return (
                        <div
                          key={`detail-${t.id ?? `${t.garmentId}`}`}
                          style={{
                            display: "flex",
                            gap: 12,
                            padding: 12,
                            borderRadius: 12,
                            border: "1px solid #eee",
                            background: "var(--white)",
                            alignItems: "center",
                          }}
                        >
                          <div
                            style={{
                              width: 64,
                              height: 64,
                              borderRadius: 12,
                              background: gImg
                                ? `url("${gImg}") center / cover no-repeat`
                                : "var(--bg-gray)",
                              flexShrink: 0,
                            }}
                          />

                          <div style={{ flex: 1 }}>
                            <div
                              style={{ fontWeight: 700, color: "var(--dark)" }}
                            >
                              {g?.name ?? `Prenda #${t.garmentId}`}
                            </div>

                            <div
                              style={{
                                color: "var(--text-gray)",
                                fontSize: "0.95rem",
                              }}
                            >
                              {g?.brand ? `Marca: ${g.brand}` : ""}
                              {g?.brand && g?.size ? " · " : ""}
                              {g?.size ? `Talla: ${g.size}` : ""}
                            </div>

                            {g?.category && (
                              <div
                                style={{
                                  color: "var(--text-gray)",
                                  fontSize: "0.9rem",
                                }}
                              >
                                {g.category}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LISTADO */}
      {!selected &&
        (items.length === 0 ? (
          <div className="empty-state-form">
            <p>No tienes outfits guardados.</p>
          </div>
        ) : (
          <div className="grid">
            {items.map((outfit) => (
              <div key={outfit.id} style={{ position: "relative" }}>
                <ProductCard product={outfit as any} />

                <button
                  type="button"
                  title="Eliminar outfit"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleDeleteOutfit(Number(outfit.id));
                  }}
                  style={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    border: "1px solid #eee",
                    background: "var(--white)",
                    boxShadow: "0 6px 14px rgba(0,0,0,0.08)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#ff7675",
                    zIndex: 2,
                  }}
                >
                  <i className="fas fa-trash-alt"></i>
                </button>
              </div>
            ))}
          </div>
        ))}
    </div>
  );
};

export default SavedOutfitsPage;

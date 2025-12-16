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
  return `http://localhost:8080${raw}`;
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

  return (
    <div className="container fade-in" style={{ marginTop: "20px" }}>
      <h2>Mis Outfits</h2>

      {selected && (
        <div style={{ marginTop: 15, marginBottom: 25 }}>
          <button
            className="btn-secondary"
            onClick={() => navigate("/profile/saved")}
            style={{ marginBottom: 12 }}
          >
            ← Volver
          </button>

          <h3 style={{ marginBottom: 10 }}>{selected.name ?? "Outfit"}</h3>

          <div
            className="image-area"
            style={
              selectedImg
                ? {
                    backgroundImage: `url(${selectedImg})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }
                : undefined
            }
          >
            {selectedTags.map((t) => {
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

          {Array.isArray(selected.garmentIds) &&
            selected.garmentIds.length > 0 && (
              <div style={{ marginTop: 15 }}>
                <h4>Prendas del outfit</h4>
                <ul>
                  {selected.garmentIds.map((gid) => {
                    const g = wardrobeById.get(Number(gid));
                    return <li key={gid}>{g ? g.name : `Prenda #${gid}`}</li>;
                  })}
                </ul>
              </div>
            )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty-state-form">
          <p>No tienes outfits guardados.</p>
        </div>
      ) : (
        <div className="grid">
          {items.map((outfit) => (
            <ProductCard key={outfit.id} product={outfit as any} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedOutfitsPage;

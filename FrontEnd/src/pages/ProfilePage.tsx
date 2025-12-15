import React, { useEffect, useState } from "react";
import Sidebar from "../components/profile/Sidebar";
import ProductCard from "../components/common/ProductCard";
import { useAuth } from "../context/AuthContext";
import { GarmentService } from "../services/garmentService";

const WardrobePreview: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const { id } = useAuth();

  const belongsToMe = (g: any, userId: number) => {
    const uid = g?.userId ?? g?.user?.id ?? g?.ownerId ?? g?.user?.userId;
    if (uid == null) return false;
    return Number(uid) === Number(userId);
  };

  useEffect(() => {
    const run = async () => {
      if (!id) {
        setItems([]);
        return;
      }

      // 1) LOCALSTORAGE
      const savedGarments = JSON.parse(
        localStorage.getItem("userWardrobe") || "[]"
      ) as any[];

      // ✅ Migración: prendas antiguas sin userId pasan a ser del usuario actual
      let changed = false;
      const normalizedLocal = savedGarments.map((g) => {
        const uid = g?.userId ?? g?.user?.id ?? g?.ownerId;
        if (uid == null) {
          changed = true;
          return { ...g, userId: id };
        }
        return g;
      });

      if (changed) {
        localStorage.setItem("userWardrobe", JSON.stringify(normalizedLocal));
      }

      const localMine = normalizedLocal.filter((g) => belongsToMe(g, id));

      // 2) BACKEND
      let apiMine: any[] = [];
      try {
        const all = await GarmentService.getAll();
        apiMine = (all as any[]).filter((g) => belongsToMe(g, id));
      } catch {
        apiMine = [];
      }

      // 3) MERGE + DEDUPE (por id)
      const map = new Map<string, any>();
      for (const g of [...apiMine, ...localMine]) {
        const key = String(g.id);
        if (!map.has(key)) map.set(key, g);
      }
      const merged = Array.from(map.values());

      // 4) ORDER + TAKE 5 (últimas)
      const latest5 = merged
        .sort((a, b) => {
          const aTime = a?.createdAt
            ? new Date(a.createdAt).getTime()
            : Number(a?.id ?? 0);
          const bTime = b?.createdAt
            ? new Date(b.createdAt).getTime()
            : Number(b?.id ?? 0);
          return bTime - aTime;
        })
        .slice(0, 5);

      setItems(latest5);
    };

    run();
  }, [id]);

  return (
    <div
      style={{
        background: "var(--white)",
        padding: "20px",
        borderRadius: "var(--radius)",
      }}
    >
      <h3 style={{ marginBottom: "20px" }}>Mi Armario</h3>

      {items.length === 0 ? (
        <p style={{ color: "var(--text-gray)", marginTop: "20px" }}>
          Aún no has subido prendas.
        </p>
      ) : (
        <div
          className="grid"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          }}
        >
          {items.map((item, idx) => (
            <ProductCard
              key={item.id || idx}
              product={item}
              hideFavorite={true}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const ProfilePage: React.FC = () => {
  const { isLoading } = useAuth();

  if (isLoading)
    return (
      <div className="container" style={{ padding: "50px" }}>
        Cargando perfil...
      </div>
    );

  return (
    <div id="view-profile" className="fade-in">
      <h2 style={{ marginBottom: "20px" }}>Mi Perfil</h2>
      <div className="profile-layout">
        <Sidebar />
        <WardrobePreview />
      </div>
    </div>
  );
};

export default ProfilePage;

import React, { useEffect, useState } from "react";
import ProductCard from "../components/common/ProductCard";
import { useAuth } from "../context/AuthContext";

const SavedOutfitsPage: React.FC = () => {
  const { id } = useAuth();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem("userOutfits") || "[]"
    ) as any[];
    const mine = saved.filter(
      (o) => o.userId === id || (o.userId == null && id != null)
    );
    setItems(mine.reverse());
  }, [id]);

  return (
    <div className="fade-in">
      <h2>Outfits Guardados</h2>
      <p style={{ marginBottom: "20px", color: "var(--text-gray)" }}>
        Solo tus outfits asociados a tu usuario.
      </p>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#b2bec3" }}>
          <p>No tienes outfits guardados.</p>
        </div>
      ) : (
        <div className="grid">
          {items.map((outfit) => (
            <ProductCard key={outfit.id} product={outfit} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedOutfitsPage;

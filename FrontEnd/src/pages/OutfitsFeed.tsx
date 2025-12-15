import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import ProductCard from "../components/common/ProductCard";
import { useAuth } from "../context/AuthContext";

const OutfitsFeed: React.FC = () => {
  const [feedItems, setFeedItems] = useState<any[]>([]);
  const { id } = useAuth();

  useEffect(() => {
    loadFeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadFeed = () => {
    const savedOutfits = JSON.parse(
      localStorage.getItem("userOutfits") || "[]"
    ) as any[];
    const mine = savedOutfits.filter(
      (o) => o.userId === id || (o.userId == null && id != null)
    ); // fallback antiguos
    setFeedItems(mine.reverse());
  };

  const handleDelete = (outfitId: number) => {
    if (window.confirm("¿Seguro que quieres eliminar este outfit?")) {
      const savedOutfits = JSON.parse(
        localStorage.getItem("userOutfits") || "[]"
      ) as any[];
      const updated = savedOutfits.filter((item) => item.id !== outfitId);
      localStorage.setItem("userOutfits", JSON.stringify(updated));
      loadFeed();
    }
  };

  return (
    <div id="view-outfits-feed" className="container fade-in">
      <div style={{ marginBottom: "20px" }}>
        <h2>Mis Outfits</h2>
        <p style={{ color: "var(--text-gray)" }}>
          Tus publicaciones recientes.
        </p>
      </div>

      <NavLink
        to="/add-new-outfit"
        style={{
          textDecoration: "none",
          display: "block",
          marginBottom: "30px",
        }}
      >
        <button
          className="btn-primary"
          style={{ width: "100%", padding: "15px", fontSize: "1.1rem" }}
        >
          <i className="fas fa-plus"></i> Subir Nuevo Outfit
        </button>
      </NavLink>

      {feedItems.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#b2bec3" }}>
          <p>No has subido outfits aún.</p>
        </div>
      ) : (
        <div className="grid">
          {feedItems.map((outfit) => (
            <div key={outfit.id} style={{ position: "relative" }}>
              <ProductCard product={outfit} />

              <button
                type="button"
                aria-label="Eliminar outfit"
                title="Eliminar outfit"
                onClick={() => handleDelete(outfit.id)}
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  background: "#ff7675",
                  color: "white",
                  border: "none",
                  borderRadius: "50%",
                  width: "30px",
                  height: "30px",
                  cursor: "pointer",
                  boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <i
                  className="fas -alt"
                  style={{ fontSize: "14px" }}
                  aria-hidden="true"
                ></i>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OutfitsFeed;

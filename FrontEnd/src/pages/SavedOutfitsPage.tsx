import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import ProductCard from "../components/common/ProductCard";
import { useAuth } from "../context/AuthContext";
import { OutfitService } from "../services/outfitService"; // Import actualizado
import type { Outfit } from "../models/outfit/outfit.model";
import PageTitle from "../components/ui/PageTitle";

const SavedOutfitsPage: React.FC = () => {
  const { id } = useAuth();
  const [items, setItems] = useState<Outfit[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      try {
        const all = await OutfitService.getAll();
        // Filtramos solo los míos
        const mine = all.filter((o) => Number(o.userId) === Number(id));
        setItems(mine);
      } catch (error) {
        console.error("Error cargando outfits:", error);
      }
    };
    load();
  }, [id]);

  return (
    <div className="container fade-in" style={{ marginTop: "20px" }}>
      <div
        style={{
          marginBottom: "15px",
          cursor: "pointer",
          color: "var(--text-gray)",
          fontWeight: 600,
        }}
        onClick={() => navigate(-1)}
      >
        <i className="fas fa-arrow-left"></i> Volver
      </div>

      <PageTitle title={`Mis Outfits (${items.length})`} />

      {items.length === 0 ? (
        <div className="empty-state-form">
          <p>No tienes outfits guardados.</p>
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
        </div>
      ) : (
        <div>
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
          <div className="grid">
            {items.map((outfit) => (
              <div
                key={outfit.id}
                style={{ cursor: "pointer", transition: "transform 0.2s" }}
                onClick={() => navigate(`/outfit/${outfit.id}`)}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.transform = "scale(1.02)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.transform = "scale(1)")
                }
              >
                {/* ProductCard probablemente necesite ajustes si usa garmentIds internamente, 
                    pero visualmente suele usar solo imagen y nombre */}
                <ProductCard product={outfit as any} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedOutfitsPage;

import React, { useEffect, useState, useMemo } from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom"; // <--- Importamos useSearchParams
import ProductCard from "../components/common/ProductCard";
import { OutfitService } from "../services/outfitService";
import { UserService } from "../services/userService";
import type { Outfit } from "../models/outfit/outfit.model";
import PageTitle from "../components/ui/PageTitle";

interface OutfitWithUser extends Outfit {
  userName?: string;
}

const OutfitsFeed = () => {
  const [feedItems, setFeedItems] = useState<OutfitWithUser[]>([]);
  const [loading, setLoading] = useState(true);

  // 1. LEER EL BUSCADOR DE LA URL (Lo que escribe el Navbar)
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("q") || ""; // Si no hay nada, es string vacío

  const navigate = useNavigate();

  useEffect(() => {
    loadFeed();
  }, []);

  const loadFeed = async () => {
    try {
      setLoading(true);
      const data = await OutfitService.getAll();

      if (Array.isArray(data)) {
        // Cargar usuarios para cada outfit
        const outfitsWithUsers = await Promise.all(
          data.map(async (outfit) => {
            let userName = "Usuario";
            if (outfit.userId) {
              try {
                const user = await UserService.getOneById(outfit.userId);
                userName = user.username || "Usuario";
                console.log(
                  "Usuario cargado:",
                  userName,
                  "para outfit:",
                  outfit.id
                );
              } catch (error) {
                console.error(
                  `Error cargando usuario ${outfit.userId}:`,
                  error
                );
              }
            }
            return { ...outfit, userName };
          })
        );

        console.log("Outfits con usuarios cargados:", outfitsWithUsers);
        setFeedItems([...outfitsWithUsers].reverse());
      }
    } catch (error) {
      console.error("Error al cargar los outfits:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. FILTRADO AUTOMÁTICO
  // Cada vez que cambie la URL (searchTerm) o los datos, se recalcula esto.
  const filteredItems = useMemo(() => {
    if (!searchTerm) return feedItems;

    return feedItems.filter((outfit) => {
      const term = searchTerm.toLowerCase();
      const name = outfit.name?.toLowerCase() || "";
      return name.includes(term);
    });
  }, [searchTerm, feedItems]);

  return (
    <div
      id="view-outfits-feed"
      className="container fade-in"
      style={{ marginTop: "20px" }}
    >
      {/* Cabecera */}
      <div style={{ marginBottom: "20px" }}>
        <PageTitle title="Outfits de la Comunidad" />
        <p style={{ color: "var(--text-gray)" }}>
          Explora los últimos looks subidos por los usuarios.
        </p>
      </div>

      {/* RESULTADOS */}
      {loading ? (
        <div
          style={{
            textAlign: "center",
            padding: "50px",
            color: "var(--secondary)",
          }}
        >
          <h3>
            <i className="fas fa-spinner fa-spin"></i> Cargando el feed...
          </h3>
        </div>
      ) : filteredItems.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "50px",
            color: "#b2bec3",
            background: "#f9f9f9",
            borderRadius: 12,
          }}
        >
          {searchTerm ? (
            <p>
              No hay resultados para "<strong>{searchTerm}</strong>".
            </p>
          ) : (
            <p>Aún no hay outfits públicos. ¡Sé el primero!</p>
          )}
        </div>
      ) : (
        <div className="grid">
          {filteredItems.map((outfit) => (
            <div
              key={`feed-outfit-${outfit.id}`}
              style={{ cursor: "pointer", transition: "transform 0.2s" }}
              onClick={() => navigate(`/outfit/${outfit.id}`)}
            >
              <ProductCard product={outfit as any} userName={outfit.userName} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OutfitsFeed;

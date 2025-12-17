import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { GarmentService } from "../services/garmentService";
import { UserService } from "../services/userService";
import type { Garment } from "../models/garment/garment.model";
import type { UserContextDTO } from "../models/user/user.model";
import type { Type } from "../models/type/type.model";
import { TypeService } from "../services/typeService";

const OutfitDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [item, setItem] = useState<Garment>();
  const [seller, setSeller] = useState<UserContextDTO>();
  const [loading, setLoading] = useState<boolean>(true);
  const [types, setTypes] = useState<Type[]>([]);

  // Estado para controlar el "colorinchi" al pasar el ratón
  const [isHoveringExchange, setIsHoveringExchange] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      // Si no hay ID, no hacemos nada
      if (!id) return;
      
      try {
        const itemId = parseInt(id);

        // 1. Cargar la prenda
        const fetchedItem = await GarmentService.getOneById(itemId);
        setItem(fetchedItem);

        // 2. Cargar el vendedor (usando fetchedItem, la variable local)
        if (fetchedItem) {
          const fetchedSeller = await UserService.getOneById(fetchedItem.userId);
          setSeller(fetchedSeller);
        
          // 3. Cargar los tipos (usando fetchedItem, no el estado item)
          if (fetchedItem.types && fetchedItem.types.length > 0) {
             const fetchedTypes = await Promise.all(
               fetchedItem.types.map((element) => TypeService.getOneById(element))
             );
             setTypes(fetchedTypes);
          }
        }

      } catch (error) {
        console.error("Error cargando datos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // OJO AQUÍ: Quitamos 'item' de las dependencias. Solo depende del 'id'.
  }, [id]);

  if (loading)
    return (
      <div style={{ padding: "50px", textAlign: "center" }}>Cargando...</div>
    );

  if (!item) {
    return (
      <div
        className="detail-container fade-in"
        style={{ textAlign: "center", padding: "50px" }}
      >
        <i
          className="fas fa-exclamation-triangle"
          style={{ fontSize: "30px", color: "var(--accent)" }}
        ></i>
        <h2>Artículo no encontrado</h2>
        <button
          className="btn-primary"
          onClick={() => navigate("/")}
          style={{ marginTop: "20px" }}
        >
          Volver
        </button>
      </div>
    );
  }

  const hasPrice = item.price !== null && item.price > 0;
  const displayPrice = hasPrice
    ? `${item.price!.toFixed(2)} €`
    : "Solo Intercambio";
  const isPurchasable = hasPrice && item.available;
  const hasParentOutfit = item.outfitId && item.outfitId > 0;

  return (
    <div id="view-detail" className="fade-in">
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

      <div className="detail-container">
        <div
          className="detail-gallery"
          style={{
            backgroundImage: `url("http://127.0.0.1:8080${
              Array.isArray(item.imageUrls) ? item.imageUrls[0] : item.imageUrls
            }")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundColor: "#f1f2f6",
            display: "block",
          }}
        ></div>

        <div className="detail-info">
          {/* Sección del Vendedor */}
          {seller && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "15px",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background: seller?.avatar
                    ? `url(${seller.avatar})`
                    : "#0984e3",
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              />
              <div style={{ fontWeight: 700, fontSize: "14px" }}>
                {seller.username || "Usuario"}
              </div>
            </div>
          )}

          <h1 style={{ fontSize: "24px", margin: "10px 0 5px" }}>
            {item.name}
          </h1>

          {hasParentOutfit && (
            <div
              onClick={() => navigate(`/outfit/${item.outfitId}`)}
              style={{
                display: "inline-block",
                marginTop: "5px",
                padding: "5px 10px",
                backgroundColor: "#ffeaa7",
                color: "#d35400",
                borderRadius: "15px",
                fontSize: "12px",
                fontWeight: "bold",
                cursor: "pointer",
                transition: "0.2s",
              }}
            >
              <i className="fas fa-tshirt"></i> Ver Outfit Completo
            </div>
          )}

          <div
            style={{
              fontSize: "28px",
              fontWeight: 800,
              color: "var(--primary)",
              margin: "20px 0",
            }}
          >
            {displayPrice}
          </div>

          {/* GRUPO DE BOTONES */}
          <div
            className="btn-action-group"
            style={{ display: "flex", gap: "10px", marginBottom: "20px" }}
          >
            <button
              className="btn-full btn-outline"
              style={{
                flex: 1,
                transition: "all 0.3s ease",
                backgroundColor: isHoveringExchange ? "#6c5ce7" : "transparent",
                color: isHoveringExchange ? "white" : "#6c5ce7",
                borderColor: "#6c5ce7",
              }}
              onMouseEnter={() => setIsHoveringExchange(true)}
              onMouseLeave={() => setIsHoveringExchange(false)}
              onClick={() => console.log("Solicitar Intercambio")}
            >
              <i
                className={`fas fa-sync-alt ${
                  isHoveringExchange ? "fa-spin" : ""
                }`}
              ></i>{" "}
              Intercambiar
            </button>

            {isPurchasable && (
              <button
                className="btn-full btn-primary"
                style={{ flex: 1 }}
                onClick={() => console.log("Comprar")}
              >
                Comprar
              </button>
            )}
          </div>

          {types.length > 0 && (
            <div style={{ paddingTop: "15px", borderTop: "1px solid #f0f0f0" }}>
              <p style={{ fontSize: "0.85rem", color: "#aaa", marginBottom: "8px" }}>
                Etiquetas:
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {types.map((type, index) => (
                  <span
                    key={index}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      border: "1px solid #6c5ce7", 
                      color: "#6c5ce7",
                      backgroundColor: "rgba(108, 92, 231, 0.05)",
                      padding: "6px 14px",
                      borderRadius: "20px",
                      fontSize: "0.85rem",
                      fontWeight: "500",
                    }}
                  >
                    <i className="fas fa-tag" style={{ fontSize: "0.7rem" }}></i>
                    {type.type}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OutfitDetail;
import React from "react";
import { Link } from "react-router-dom";
import type { Garment } from "../../models/garment/garment.model";

type CardEntity = Partial<Garment> & {
  id?: number | string;
  image?: string;
  imageUrls?: string[];
  garmentIds?: number[];
  types?: number[];
  name?: string;
  size?: string;
  price?: number | null;
  available?: boolean;
};

interface ProductCardProps {
  product: CardEntity;
  hideFavorite?: boolean;
  typesMap?: Record<number, string>;
  userName?: string;
  fromPage?: string;
}

const resolveImageUrl = (product: CardEntity): string | null => {
  const raw = product?.imageUrls?.[0] ?? product?.image ?? null;
  if (!raw) return null;
  if (raw.startsWith("data:") || raw.startsWith("http")) return raw;
  return `http://localhost:8080${raw}`;
};

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  typesMap,
  userName = "Usuario",
  fromPage,
}) => {
  const img = resolveImageUrl(product);

  // Un outfit se detecta porque trae garmentIds
  const isOutfit = Array.isArray((product as any).garmentIds);

  // Solo mostramos precio/"intercambio" en prendas (no en outfits del feed)
  const hasPrice = typeof product.price === "number" && product.price > 0;
  const displayPrice = hasPrice
    ? `${product.price!.toFixed(2)} € / Intercambio`
    : "Intercambio";

  const path = product?.id
    ? isOutfit
      ? `/outfit/${product.id}`
      : `/item/${product.id}`
    : "/";

  return (
    <Link
      to={path}
      state={fromPage ? { from: fromPage } : undefined}
      className="card"
      style={{ position: "relative", textDecoration: "none", color: "inherit" }}
    >
      <div
        className="card-img"
        style={{
          backgroundImage: img
            ? `url("${img}")`
            : 'url("/images/default_placeholder.png")',
          backgroundPosition: "center",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundColor: img ? "transparent" : "#f0f0f0",
        }}
      />

      <div className="card-body">
        {/* --- OUTFIT CARD (Feed /outfits) --- */}
        {isOutfit ? (
          <>
            <div className="outfit-card-user">{userName}</div>
            <div className="outfit-card-title">{product?.name ?? ""}</div>
          </>
        ) : (
          /* --- GARMENT CARD (Armario / items) --- */
          <>
            <div
              style={{
                fontSize: "0.85rem",
                fontWeight: "600",
                color: "#333",
                marginBottom: "4px",
              }}
            >
              {userName}
            </div>

            <div className="card-price" style={{ color: "var(--primary)" }}>
              {displayPrice}
            </div>

            <div
              style={{
                fontSize: "0.8rem",
                color: "#666",
                display: "flex",
                flexWrap: "wrap",
                gap: "4px",
              }}
            >
              {product.types?.map((id) => (
                <span
                  key={id}
                  style={{
                    backgroundColor: "#f0f0f0",
                    padding: "2px 6px",
                    borderRadius: "4px",
                  }}
                >
                  {typesMap ? typesMap[id] : "..."}
                </span>
              ))}
            </div>

            <div className="card-meta">
              <span>{product?.name ?? ""}</span>
              <span>{product?.size ?? ""}</span>
            </div>
          </>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;

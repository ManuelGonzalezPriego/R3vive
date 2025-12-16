import React from "react";
import { Link } from "react-router-dom";
import type { Garment } from "../../models/garment/garment.model";

type CardEntity = Partial<Garment> & {
  // compat con outfits / objetos guardados en localStorage
  id?: number | string;
  image?: string;
  imageUrls?: string[];
  garmentIds?: number[];
  tags?: any[];
  name?: string;
  size?: string;
  price?: number | null;
  available?: boolean;
};

interface ProductCardProps {
  product: CardEntity;
  hideFavorite?: boolean; // se mantiene por compatibilidad, pero aquí NO se usa
}

const resolveImageUrl = (product: CardEntity): string | null => {
  const raw = product?.imageUrls?.[0] ?? product?.image ?? null;
  if (!raw) return null;

  if (raw.startsWith("data:") || raw.startsWith("http")) return raw;
  return `http://127.0.0.1:8080${raw}`;
};

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const img = resolveImageUrl(product);

  const hasPrice = typeof product.price === "number" && product.price > 0;
  const displayPrice = hasPrice
    ? `${product.price!.toFixed(2)} €`
    : "Intercambio";

  // 👇 Outfit si viene con tags o garmentIds (tu caso: localStorage userOutfits)
  const isOutfit =
    Array.isArray((product as any).tags) ||
    Array.isArray((product as any).garmentIds);

  // 👇 Prendas -> /item/:id ; Outfits -> Perfil / Mis Outfits, con outfitId seleccionado
  const path = product?.id
    ? isOutfit
      ? `/profile/saved?outfitId=${product.id}`
      : `/item/${product.id}`
    : "/";

  return (
    <Link
      to={path}
      className="card"
      style={{ position: "relative", textDecoration: "none", color: "inherit" }}
    >
      <div
        className="card-img"
        style={
          img
            ? { background: `url("${img}") no-repeat center / cover` }
            : {
                background:
                  'url("/images/default_placeholder.png") center / cover, #f0f0f0',
              }
        }
      />

      <div className="card-body">
        <div className="card-price" style={{ color: "var(--primary)" }}>
          {displayPrice}
        </div>
        <div className="card-meta">
          <span>{product?.name ?? ""}</span>
          <span>{product?.size ?? ""}</span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;

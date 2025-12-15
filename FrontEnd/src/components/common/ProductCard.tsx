import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useFavorites } from "../../context/FavouritesContext";
import type { Garment } from "../../models/garment/garment.model";

interface ProductCardProps {
  product: Garment;
  hideFavorite?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, hideFavorite }) => {
  console.log({ product, hideFavorite });
  console.log(
    product.imageUrls?.[0]
      ? `url(http://127.0.0.1:8080${product.imageUrls[0]}) no-repeat center / cover`
      : 'url("/images/default_placeholder.png") center / cover, #f0f0f0'
  );
  const { toggleFavorite, favorites } = useFavorites();
  const isFav = favorites.some((p) => p.id === product.id);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleFavoriteToggle = (e: React.MouseEvent) => {
    e.stopPropagation();

    toggleFavorite(product.id);

    if (!isFav) {
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 500);
    }
  };

  const displayPrice =
    product.price === null || product.available
      ? "Intercambio"
      : `${product.price?.toFixed(2)} €`;

  const isInspirationCard = product.name === "Inspiración";
  const iconClass = `fas fa-${product.size}`;

  const path = product.id ? `/item/${product.id}` : "/";

  if (isInspirationCard) {
    return (
        <Link
            to={path}
            className="card"
            style={{ position: 'relative', textDecoration: 'none', color: 'inherit' }}
        >

            {!hideFavorite && (
                <div
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleFavoriteToggle(e);
                    }}
                    style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        zIndex: 999,
                        cursor: 'pointer',
                        fontSize: '20px',
                        color: isFav ? '#ff0000' : 'white',
                        filter: 'drop-shadow(0 0 2px rgba(0,0,0,0.5))',
                        transform: isAnimating ? 'scale(1.3)' : 'scale(1)',
                        transition: 'transform 0.1s ease-out',
                        width: '30px',
                        height: '30px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <i
                        className={isFav ? "fas fa-heart" : "far fa-heart"}
                        style={{ color: isFav ? '#ff0000' : 'white' }}
                    ></i>
                </div>
            )}

            <div className="card-img" style={{ background:product.imageUrls?.[0] ? `url("http://127.0.0.1:8080${product.imageUrls[0]}") no-repeat center / cover`: 'url("/images/default_placeholder.png") center / cover, #f0f0f0'}}>
                <i className={iconClass} style={{ color: 'var(--white)' }}></i>
            </div>

            <div className="card-body">
                <div className="card-price" style={{ color: product.available ? 'var(--secondary)' : 'var(--dark)' }}>
                    {displayPrice}
                </div>
                <div className="card-meta">
                    <span>{product.name}</span>
                    <span>{product.size}</span>
                </div>
            </div>
        </Link>
    );
  }

  return (
    <Link
      to={path}
      className="card"
      style={{ position: "relative", textDecoration: "none", color: "inherit" }}
    >
      {!hideFavorite && (
        <div
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleFavoriteToggle(e);
          }}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            zIndex: 999,
            cursor: "pointer",
            fontSize: "20px",
            color: isFav ? "#ff0000" : "white",
            filter: "drop-shadow(0 0 2px rgba(0,0,0,0.5))",
            transform: isAnimating ? "scale(1.3)" : "scale(1)",
            transition: "transform 0.1s ease-out",
            width: "30px",
            height: "30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <i
            className={isFav ? "fas fa-heart" : "far fa-heart"}
            style={{ color: isFav ? "#ff0000" : "white" }}
          ></i>
        </div>
      )}

      <div
        className="card-img"
        style={{
          background: product.imageUrls?.[0]
            ? `url("http://127.0.0.1:8080${product.imageUrls[0]}") no-repeat center / cover`
            : 'url("/images/default_placeholder.png") center / cover, #f0f0f0',
        }}
      >
        <i className={iconClass} style={{ color: "var(--white)" }}></i>
      </div>

      <div className="card-body">
        <div
          className="card-price"
          style={{
            color: product.available ? "var(--secondary)" : "var(--dark)",
          }}
        >
          {displayPrice}
        </div>
        <div className="card-meta">
          <span>{product.name}</span>
          <span>{product.size}</span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;

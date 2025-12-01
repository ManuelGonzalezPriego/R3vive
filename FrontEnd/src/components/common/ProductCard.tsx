// src/components/common/ProductCard.tsx

import React from 'react';
import type { ProductCardData } from '../../types/dataTypes';

interface ProductCardProps {
    product: ProductCardData;
    onClick: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {

    // Función para formatear el precio o mostrar Intercambio
    const displayPrice = product.price === null || product.isExchange
        ? "Intercambio"
        : `${product.price.toFixed(2)} €`;

    const isInspirationCard = product.name === "Inspiración";

    const iconClass = `fas fa-${product.icon}`;

    return (
        <div
            className="card"
            onClick={onClick}
            // Estilos para la tarjeta Inspiración (fondo oscuro)
            style={isInspirationCard ? { background: 'var(--dark)', color: 'var(--white)' } : {}}
        >
            {/* Imagen para esperar base datos */}
            <div className="card-img" style={{ background: isInspirationCard ? 'none' : product.imageColor }}>

                {isInspirationCard ? (
                    // Contenido de la tarjeta Inspiración
                    <div style={{ textAlign: 'center', color: 'var(--white)', opacity: 0.9 }}>
                        <i className={iconClass} style={{ fontSize: '40px', color: 'var(--primary)', marginBottom: '5px' }}></i>
                        <h4 style={{ margin: 0 }}>{product.name}</h4>
                        <p style={{ fontSize: '11px' }}>Ver Outfits</p>
                    </div>
                ) : (
                    // Contenido de la tarjeta de Producto normal
                    <i className={iconClass} style={{ color: 'var(--white)' }}></i>
                )}
            </div>

            {/* Cuerpo de la tarjeta (Oculto para la tarjeta de Inspiración) */}
            {!isInspirationCard && (
                <div className="card-body">
                    <div className="card-price" style={{ color: product.isExchange ? 'var(--secondary)' : 'var(--dark)' }}>
                        {displayPrice}
                    </div>
                    <div className="card-meta">
                        <span>{product.name}</span>
                        <span>{product.size}</span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductCard;
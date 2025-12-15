import React from 'react';
// import { Link } from 'react-router-dom'; // Descomentar si usas link al detalle

interface ProductProps {
    product: {
        id: number;
        image: string;
        name: string;
        price: number;
        tags?: any[]; // Opcional para los outfits creados
        isPlaceholder?: boolean;
    };
    hideFavorite?: boolean;
}

const ProductCard: React.FC<ProductProps> = ({ product, hideFavorite }) => {
    
    // Lógica para mostrar la imagen naranja si es un outfit creado manualmente
    const isCustomOutfit = product.isPlaceholder || product.image === "";

    return (
        <div className="card">
            {/* Si es custom, mostramos el cuadro naranja con los puntos */}
            {isCustomOutfit ? (
                <div 
                    className="card-img" 
                    style={{ 
                        backgroundColor: '#ffaa5e', 
                        position: 'relative', 
                        fontSize: '0' // Quitar iconos de fallback
                    }}
                >
                    {/* Renderizamos mini puntos para que se vea igual que al crearlo */}
                    {product.tags?.map((tag: any, index: number) => (
                        <div
                            key={index}
                            style={{
                                position: 'absolute',
                                left: `${tag.x}%`,
                                top: `${tag.y}%`,
                                width: '10px',
                                height: '10px',
                                background: 'var(--primary)', // Usar variable CSS si es posible, si no #00b894
                                borderRadius: '50%',
                                border: '1px solid white',
                                transform: 'translate(-50%, -50%)'
                            }}
                        />
                    ))}
                </div>
            ) : (
                // Si es un producto normal (mock), mostramos la imagen normal
                <div className="card-img">
                    {product.image ? (
                        <img src={product.image} alt={product.name} style={{width:'100%', height:'100%', objectFit:'cover'}} />
                    ) : (
                        <i className="fas fa-tshirt"></i>
                    )}
                </div>
            )}

            <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span className="card-price">{product.price} €</span>
                    {!hideFavorite && <i className="far fa-heart" style={{ cursor: 'pointer', color: '#b2bec3' }}></i>}
                </div>
                <h4 style={{ fontSize: '14px', margin: '5px 0', color: '#636e72', fontWeight: 500 }}>
                    {product.name}
                </h4>
            </div>
        </div>
    );
};

export default ProductCard;
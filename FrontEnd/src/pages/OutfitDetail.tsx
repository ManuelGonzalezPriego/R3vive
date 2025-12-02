
import React from 'react';
import { useNavigate } from 'react-router-dom';
import aimar from '../assets/aimar.jpg';

const OutfitDetail: React.FC = () => {
    const navigate = useNavigate();

    // Datos simulados (en el futuro tiene que venir del back/API)
    const item = {
        name: "Nike Vintage Hoodie",
        description: "Sudadera original de los 90. Estado impecable.",
        price: "00,00 €",
        seller: "Aimar Barranco",
        rating: 125,
        isExchangeable: true,
        isPurchasable: true,
        imageIcon: "tshirt"
    };

    return (
        <div id="view-detail">
            {/* Botón Volver */}
            <div
                style={{ marginBottom: '15px', cursor: 'pointer', color: 'var(--text-gray)', fontWeight: 600 }}
                onClick={() => navigate(-1)}>
                <i className="fas fa-arrow-left"></i> Volver
            </div>

            <div className="detail-container">
                {/* Columna Izquierda:  añadir una Imagen/placeholder */}
                <div className="detail-gallery" style={{
                    backgroundImage: `url(${aimar})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                }}>
                </div>

                {/* Columna Derecha: Info*/}
                <div className="detail-info">

                    {/* Vendedor y Puntuación */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                        {/* Avatar Placeholder (Círculo Azul) */}
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0984e3' }}></div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '14px' }}>{item.seller}</div>
                            <div style={{ fontSize: '15px', color: '#f1c40f' }}>★☆☆☆☆ ({item.rating})</div>
                        </div>
                    </div>

                    {/* Título y Descripción */}
                    <h1 style={{ fontSize: '24px', margin: '10px 0 5px' }}>{item.name}</h1>
                    <p style={{ color: 'var(--text-gray)', fontSize: '14px' }}>{item.description}</p>

                    {/* Precio */}
                    <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)', margin: '20px 0' }}>{item.price}</div>

                    {/* BOTONES DE ACCIÓN (Intercambiar y Comprar) */}
                    <div className="btn-action-group">
                        {item.isExchangeable && (
                            <button className="btn-full btn-outline" style={{ flex: 1 }} onClick={() => console.log('Solicitar Intercambio')}>
                                <i className="fas fa-sync-alt"></i> Intercambiar
                            </button>
                        )}
                        {item.isPurchasable && (
                            <button className="btn-full btn-primary" style={{ flex: 1 }} onClick={() => console.log('Comprar Artículo')}>
                                Comprar
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OutfitDetail;
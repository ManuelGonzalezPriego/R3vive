import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getItemById } from '../services/dataService';
import aimar from '../assets/aimar.jpg';

const OutfitDetail: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    // Buscar el artículo usando el ID
    const itemId = id ? parseInt(id) : undefined;
    const item = itemId ? getItemById(itemId) : undefined;

    // Datos simulados del vendedor y descripción (No vienen del dataService simplificado)
    const sellerData = {
        name: "Marta_Styles",
        rating: 42,
        description: "Sudadera original de los 90. Estado impecable.",
    };

    // Manejo de error o artículo no encontrado
    if (!item) {
        return (
            <div className="detail-container" style={{ textAlign: 'center', padding: '50px' }}>
                <i className="fas fa-exclamation-triangle" style={{ fontSize: '30px', color: 'var(--accent)' }}></i>
                <h2>Artículo no encontrado</h2>
                <p style={{ marginTop: '10px' }}>El ID {id} no corresponde a ninguna prenda en nuestro catálogo.</p>
                <button className="btn-primary" onClick={() => navigate('/')} style={{ marginTop: '20px', maxWidth: '200px' }}>Volver al inicio</button>
            </div>
        );
    }

    // Formatear los datos obtenidos
    const displayPrice = item.price === null || item.isExchange
        ? "Intercambio"
        : `${item.price.toFixed(2)} €`;

    // Lógica para determinar si se debe mostrar el botón "Comprar"
    const isPurchasable = item.price !== null && !item.isExchange;

    // Renderizar usando los datos reales del item
    return (
        <div id="view-detail">
            {/* Botón Volver */}
            <div
                style={{ marginBottom: '15px', cursor: 'pointer', color: 'var(--text-gray)', fontWeight: 600 }}
                onClick={() => navigate(-1)}
            >
                <i className="fas fa-arrow-left"></i> Volver
            </div>

            <div className="detail-container">
                {/* Columna Izquierda: Imagen del Artículo */}
                <div className="detail-gallery" style={{
                    backgroundImage: `url(${aimar})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    backgroundColor: 'transparent',
                    display: 'block'
                }}>
                </div>

                {/* Columna Derecha: Información */}
                <div className="detail-info">
                    {/* Datos del Vendedor */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                        {/* Avatar Placeholder */}
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#0984e3' }}></div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: '14px' }}>{sellerData.name}</div>
                            <div style={{ fontSize: '12px', color: '#f1c40f' }}>★★★★★ ({sellerData.rating})</div>
                        </div>
                    </div>

                    {/* Título y Descripción */}
                    <h1 style={{ fontSize: '24px', margin: '10px 0 5px' }}>{item.name}</h1>
                    <p style={{ color: 'var(--text-gray)', fontSize: '14px' }}>{sellerData.description}</p>

                    {/* Precio */}
                    <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)', margin: '20px 0' }}>{displayPrice}</div>

                    {/* BOTONES ACCIÓN */}
                    <div className="btn-action-group">

                        {/* El intercambio siempre es posible (Tokens/Prenda) */}
                        <button className="btn-full btn-outline" style={{ flex: 1 }} onClick={() => console.log('Solicitar Intercambio')}>
                            <i className="fas fa-sync-alt"></i> Intercambiar
                        </button>

                        {/* Mostrar Comprar solo si no es exclusivo de Intercambio y tiene precio */}
                        {isPurchasable && (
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
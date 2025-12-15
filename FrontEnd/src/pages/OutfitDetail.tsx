import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { GarmentService } from '../services/garmentService';
import { UserService } from '../services/userService';
import type { Garment } from '../models/garment/garment.model';
import type { UserContextDTO } from '../models/user/user.model';

const OutfitDetail: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [item, setItem] = useState<Garment>();
    const [seller, setSeller] = useState<UserContextDTO>();
    const [loading, setLoading] = useState<boolean>(true);

    // NUEVO: Estado para controlar el "colorinchi" al pasar el ratón
    const [isHoveringExchange, setIsHoveringExchange] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (!id) return;
                const itemId = parseInt(id);

                const fetchedItem = await GarmentService.getOneById(itemId);
                setItem(fetchedItem);

                if (fetchedItem) {
                    const fetchedSeller = await UserService.getOneById(fetchedItem.userId);
                    setSeller(fetchedSeller);
                }
            } catch (error) {
                console.error("Error cargando datos:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>Cargando...</div>;

    if (!item) {
        return (
            <div className="detail-container fade-in" style={{ textAlign: 'center', padding: '50px' }}>
                <i className="fas fa-exclamation-triangle" style={{ fontSize: '30px', color: 'var(--accent)' }}></i>
                <h2>Artículo no encontrado</h2>
                <button className="btn-primary" onClick={() => navigate('/')} style={{ marginTop: '20px' }}>Volver</button>
            </div>
        );
    }

    const hasPrice = item.price !== null && item.price > 0;
    const displayPrice = hasPrice ? `${item.price.toFixed(2)} €` : "Solo Intercambio";
    const isPurchasable = hasPrice && item.available;

    // NUEVO: Comprobamos si la prenda pertenece a un outfit
    // Asumo que tu modelo Garment tiene un campo 'outfitId'
    const hasParentOutfit = item.outfitId && item.outfitId > 0;

    return (
        <div id="view-detail" className="fade-in">
            <div
                style={{ marginBottom: '15px', cursor: 'pointer', color: 'var(--text-gray)', fontWeight: 600 }}
                onClick={() => navigate(-1)}
            >
                <i className="fas fa-arrow-left"></i> Volver
            </div>

            <div className="detail-container">
                <div className="detail-gallery" style={{
                    backgroundImage: `url(http://127.0.0.1:8080${Array.isArray(item.imageUrls) ? item.imageUrls[0] : item.imageUrls})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundColor: '#f1f2f6', // Color de fondo por si falla la imagen
                    display: 'block'
                }}>
                </div>

                <div className="detail-info">
                    {/* Sección del Vendedor */}
                    {seller && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                            <div style={{
                                width: '40px', height: '40px', borderRadius: '50%',
                                background: seller?.avatar ? `url(${seller.avatar})` : '#0984e3',
                                backgroundSize: 'cover', backgroundPosition: 'center'
                            }} />
                            <div style={{ fontWeight: 700, fontSize: '14px' }}>{seller.username || 'Usuario'}</div>
                        </div>
                    )}

                    <h1 style={{ fontSize: '24px', margin: '10px 0 5px' }}>{item.name}</h1>

                    {/* NUEVO: Enlace al Outfit si existe */}
                    {hasParentOutfit && (
                        <div 
                            onClick={() => navigate(`/outfit/${item.outfitId}`)}
                            style={{ 
                                display: 'inline-block',
                                marginTop: '5px',
                                padding: '5px 10px',
                                backgroundColor: '#ffeaa7', // Un amarillo suave
                                color: '#d35400',
                                borderRadius: '15px',
                                fontSize: '12px',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                transition: '0.2s'
                            }}
                        >
                            <i className="fas fa-tshirt"></i> Ver Outfit Completo
                        </div>
                    )}

                    <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)', margin: '20px 0' }}>{displayPrice}</div>

                    <div className="btn-action-group" style={{ display: 'flex', gap: '10px' }}>
                        
                        {/* BOTÓN INTERCAMBIO CON COLORINCHI */}
                        <button 
                            className="btn-full btn-outline" 
                            style={{ 
                                flex: 1,
                                transition: 'all 0.3s ease',
                                backgroundColor: isHoveringExchange ? '#6c5ce7' : 'transparent', 
                                color: isHoveringExchange ? 'white' : '#6c5ce7',
                                borderColor: '#6c5ce7'
                            }} 
                            onMouseEnter={() => setIsHoveringExchange(true)} // Ratón entra
                            onMouseLeave={() => setIsHoveringExchange(false)} // Ratón sale
                            onClick={() => console.log('Solicitar Intercambio')}
                        >
                            <i className={`fas fa-sync-alt ${isHoveringExchange ? 'fa-spin' : ''}`}></i> Intercambiar
                            {/* Truco extra: el icono gira si pasas el ratón */}
                        </button>

                        {isPurchasable && (
                            <button className="btn-full btn-primary" style={{ flex: 1 }} onClick={() => console.log('Comprar')}>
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
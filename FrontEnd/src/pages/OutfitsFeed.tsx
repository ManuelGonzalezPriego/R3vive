import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import ProductCard from '../components/common/ProductCard';

const OutfitsFeed: React.FC = () => {
    const [feedItems, setFeedItems] = useState<any[]>([]);

    useEffect(() => {
        loadFeed();
    }, []);

    const loadFeed = () => {
        const savedOutfits = JSON.parse(localStorage.getItem('userOutfits') || '[]');
        // Mostrar primero los nuevos (reverse)
        setFeedItems(savedOutfits.reverse());
    };

    const handleDelete = (id: number) => {
        if (window.confirm('¿Seguro que quieres eliminar este outfit?')) {
            // Filtrar y eliminar del localStorage
            const savedOutfits = JSON.parse(localStorage.getItem('userOutfits') || '[]');
            const updatedOutfits = savedOutfits.filter((item: any) => item.id !== id);
            localStorage.setItem('userOutfits', JSON.stringify(updatedOutfits));
            
            // Recargar estado
            loadFeed();
        }
    };

    return (
        <div id="view-outfits-feed" className="container">
            <div style={{ marginBottom: '20px' }}>
                <h2>Outfits de la Comunidad</h2>
                <p style={{ color: 'var(--text-gray)' }}>Tus publicaciones recientes.</p>
            </div>

            <NavLink to="/add-new-outfit" style={{ textDecoration: 'none', display: 'block', marginBottom: '30px' }}>
                <button className="btn-primary" style={{ width: '100%', padding: '15px', fontSize: '1.1rem' }}>
                    <i className="fas fa-plus"></i> Subir Nuevo Outfit
                </button>
            </NavLink>

            {feedItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#b2bec3' }}>
                    <p>No has subido outfits aún.</p>
                </div>
            ) : (
                <div className="grid">
                    {feedItems.map((outfit) => (
                        <div key={outfit.id} style={{ position: 'relative' }}>
                            <ProductCard product={outfit} hideFavorite={false} />
                            
                            {/* Botón de Eliminar */}
                            <button
                                onClick={() => handleDelete(outfit.id)}
                                style={{
                                    position: 'absolute',
                                    top: '10px',
                                    right: '10px',
                                    background: '#ff7675',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '30px',
                                    height: '30px',
                                    cursor: 'pointer',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <i className="fas fa-trash-alt" style={{ fontSize: '14px' }}></i>
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OutfitsFeed;
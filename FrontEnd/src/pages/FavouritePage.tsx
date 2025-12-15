import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/common/ProductCard';
import { useFavorites } from '../context/FavouritesContext';

const FavoritesPage: React.FC = () => {
    const navigate = useNavigate();
    const { favorites } = useFavorites();

    return (
        <div id="view-favorites">
            <h2>Mis Favoritos</h2>
            <p style={{ marginBottom: '20px', color: 'var(--text-gray)' }}>
                Artículos que te gustaron de la comunidad.
            </p>

            {favorites.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '50px', background: 'var(--white)', borderRadius: 'var(--radius)', marginTop: '30px' }}>
                    <i className="far fa-heart" style={{ fontSize: '30px', color: 'var(--text-gray)' }}></i>
                    <h3 style={{ marginTop: '10px' }}>No tienes favoritos guardados.</h3>
                    <p style={{ color: 'var(--text-gray)' }}>
                        Explora la página de inicio para encontrar prendas.
                        {/* Funcion ejemplo*/}
                        <span onClick={() => navigate('/')} style={{ cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline' }}>
                            Ir al Inicio
                        </span>
                    </p>
                </div>
            ) : (
                <div className="grid">
                    {favorites.map(product => (
                        <ProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default FavoritesPage;
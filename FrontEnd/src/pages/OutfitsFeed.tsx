import React from 'react';
import ProductCard from '../components/common/ProductCard';
import FilterChip from '../components/ui/FilterChip';
import { mockProducts } from '../services/dataService';

const filters = ["Tendencia", "Recientes", "Intercambio", "Streetwear", "Formal"];

const OutfitsFeed: React.FC = () => {
    const communityOutfits = mockProducts.slice(0, 8);

    return (
        <div id="view-outfits-feed" className="container">
            <h2>Outfits de la Comunidad</h2>
            <p style={{ marginBottom: '20px', color: 'var(--text-gray)' }}>
                Explora las últimas combinaciones subidas por otros usuarios.
            </p>

            <div className="filters-bar" style={{ marginBottom: '30px' }}>
                {filters.map((filter) => (
                    <FilterChip
                        key={filter}
                        label={filter}
                        isActive={filter === 'Tendencia'}
                        onClick={() => console.log(`Filtro seleccionado: ${filter}`)}
                    />
                ))}
            </div>

            <div className="grid">
                {communityOutfits.map((outfit) => (
                    // Uso ProductCard como un elemento de feed visual
                    <ProductCard
                        key={outfit.id}
                        product={outfit}
                        hideFavorite={false}
                    />
                ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '50px', paddingBottom: '50px' }}>
                <button className="btn-secondary">Cargar más Outfits</button>
            </div>
        </div>
    );
};

export default OutfitsFeed;
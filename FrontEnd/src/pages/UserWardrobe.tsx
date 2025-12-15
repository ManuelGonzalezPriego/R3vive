import React from 'react';
import ProductCard from '../components/common/ProductCard';
import { FullWardrobe } from '../services/dataService';
import type { WardrobeItem } from '../types/WardrobeItem';

const UserWardrobe: React.FC = () => {
    return (
        <div id="view-wardrobe" className="fade-in">
            <h2>Mi Armario Completo</h2>
            <p style={{ marginBottom: '20px', color: 'var(--text-gray)' }}>Aquí están todas tus prendas subidas hasta la fecha.</p>

            <div className="grid">
                {FullWardrobe.map((item: WardrobeItem) => (
                    <ProductCard
                        key={item.id}
                        product={item as any}
                        hideFavorite={true}
                    />
                ))}
            </div>
        </div>
    );
};

export default UserWardrobe;

import React from 'react';
import ProductCard from '../components/common/ProductCard';
import { FullWardrobe } from '../services/dataService';

const UserWardrobe: React.FC = () => {
    return (
        <div id="view-wardrobe">
            <h2>Mi Armario Completo</h2>
            <p style={{ marginBottom: '20px', color: 'var(--text-gray)' }}>Aquí están todas tus prendas subidas hasta la fecha.</p>

            {/* El grid utiliza el estilo genérico de 5 columnas en desktop */}
            <div className="grid">
                {FullWardrobe.map(item => (
                    <ProductCard
                        key={item.id}
                        product={item}
                        onClick={() => console.log(`Ver item ${item.id} en detalle`)}
                    />
                ))}
            </div>
        </div>
    );
};

export default UserWardrobe;
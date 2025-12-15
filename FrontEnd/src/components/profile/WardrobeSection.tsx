
import React from 'react';
// ProductCard reutilizada de la página Home
import ProductCard from '../common/ProductCard';
// Tipado dummy para el armario
const mockWardrobeItems = [
    { id: 101, name: "Sombrero", price: 0, size: "L", isExchange: true, icon: "hat-cowboy", imageColor: "#eee" },
    { id: 102, name: "Gafas", price: 15, size: "Única", isExchange: false, icon: "glasses", imageColor: "#eee" },
];

const WardrobeSection: React.FC = () => {
    return (
        <div style={{ background: 'var(--white)', padding: '20px', borderRadius: 'var(--radius)' }}>
            <h3 style={{ marginBottom: '20px' }}>Tu Armario</h3>

            {/* Cuadrícula de items:*/}
            <div
                className="grid"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}
            >
                {mockWardrobeItems.map(item => (
                    // Usamos ProductCard, pero con estilo de tarjeta de armario
                    <ProductCard
                        key={item.id}
                        product={item}
                        onClick={() => console.log(`Ver armario item ${item.id}`)}
                    />
                ))}
            </div>
        </div>
    );
};

export default WardrobeSection;
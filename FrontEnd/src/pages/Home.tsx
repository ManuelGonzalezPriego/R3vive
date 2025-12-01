import React, { useState } from 'react';
import HeroSection from '../components/ui/HeroSection';
import FilterChip from '../components/ui/FilterChip';
import ProductCard from '../components/common/ProductCard';
import type { ProductCardData } from '../types/dataTypes';

// Datos de ejemplo para el Grid de Productos 
const mockProducts: ProductCardData[] = [
    { id: 1, name: "Nike Vintage", price: 0.0, size: "M / 38", isExchange: false, icon: "tshirt", imageColor: "#fab1a0" },
    { id: 2, name: "Adidas Forum", price: null, size: "39", isExchange: true, icon: "shoe-prints", imageColor: "#74b9ff" },
    { id: 3, name: "Gucci Bag", price: 0.0, size: "Unica", isExchange: false, icon: "shopping-bag", imageColor: "#a29bfe" },
    { id: 4, name: "Gorra NY", price: 0.0, size: "L", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    { id: 5, name: "Inspiración", price: null, size: "", isExchange: false, icon: "camera", imageColor: "var(--dark)" }
];

const filters = ["Todo", "Novedades", "Zapatillas", "Vintage", "Accesorios"];

const Home: React.FC = () => {
    const [activeFilter, setActiveFilter] = useState('Todo');

    return (
        <div id="view-home">
            <HeroSection onButtonClick={() => { console.log('HeroSection button clicked'); }} />

            <div className="filters-bar">
                {filters.map((filter) => (
                    <FilterChip
                        key={filter}
                        label={filter}
                        isActive={filter === activeFilter}
                        onClick={() => setActiveFilter(filter)}
                    />
                ))}
            </div>

            <div className="grid">
                {mockProducts.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        onClick={() => console.log(`Ver detalle de ${product.name}`)}
                    />
                ))}
            </div>

            <h2 style={{ textAlign: 'center', margin: '60px 0 20px' }}>Comunidad R3vive</h2>
        </div>
    );
};

export default Home;
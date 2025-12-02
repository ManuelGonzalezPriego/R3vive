import React, { useState } from 'react';
import HeroSection from '../components/ui/HeroSection';
import FilterChip from '../components/ui/FilterChip';
import ProductCard from '../components/common/ProductCard';
import type { ProductCardData } from '../types/dataTypes';
import { useNavigate } from 'react-router-dom';

// Datos de ejemplo para el Grid de Productos 
const mockProducts: ProductCardData[] = [
    { id: 1, name: "Nike Vintage", price: 0.0, size: "M / 38", isExchange: false, icon: "tshirt", imageColor: "#fab1a0" },
    { id: 2, name: "Adidas Forum", price: null, size: "39", isExchange: true, icon: "shoe-prints", imageColor: "#74b9ff" },
    { id: 3, name: "Gucci Bag", price: 0.0, size: "Unica", isExchange: false, icon: "shopping-bag", imageColor: "#a29bfe" },
    { id: 4, name: "Gorra NY", price: 0.0, size: "L", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    { id: 5, name: "Gorra NY", price: 0.0, size: "L", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    { id: 1, name: "Nike Vintage", price: 0.0, size: "M / 38", isExchange: false, icon: "tshirt", imageColor: "#fab1a0" },
    { id: 2, name: "Adidas Forum", price: null, size: "39", isExchange: true, icon: "shoe-prints", imageColor: "#74b9ff" },
    { id: 3, name: "Gucci Bag", price: 0.0, size: "Unica", isExchange: false, icon: "shopping-bag", imageColor: "#a29bfe" },
    { id: 4, name: "Gorra NY", price: 0.0, size: "L", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    { id: 5, name: "Gorra NY", price: 0.0, size: "L", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    { id: 6, name: "Inspiración", price: null, size: "", isExchange: false, icon: "camera", imageColor: "var(--dark)" }
];

const filters = ["Todo", "Novedades", "Zapatillas", "Vintage", "Accesorios"];

const Home: React.FC = () => {
    const navigate = useNavigate();

    const handleCardClick = (id: number) => {
        // Al hacer clic, navega a la ruta /item/ con el ID de la tarjeta
        navigate(`/item/${id}`);
    };

    return (
        <div id="view-home">
            <HeroSection onButtonClick={() => { console.log('HeroSection button clicked'); }} />

            <div className="filters-bar">
                {filters.map((filter) => (
                    <FilterChip key={filter} label={filter} isActive={false} onClick={function (): void {
                        throw new Error('Function not implemented.');
                    }} />
                ))}
            </div>

            <div className="grid">
                {mockProducts.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        onClick={() => handleCardClick(product.id)}
                    />
                ))}
            </div>
        </div>
    );
};

export default Home;
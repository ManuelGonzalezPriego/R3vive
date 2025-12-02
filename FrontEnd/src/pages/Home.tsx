import React, { useState } from 'react';
import HeroSection from '../components/ui/HeroSection';
import FilterChip from '../components/ui/FilterChip';
import ProductCard from '../components/common/ProductCard';
import { useNavigate } from 'react-router-dom';
import { mockProducts } from '../services/dataService';

// Datos de ejemplo para el Grid de Productos 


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
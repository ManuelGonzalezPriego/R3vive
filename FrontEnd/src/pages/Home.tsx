import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HeroSection from '../components/ui/HeroSection';
import FilterChip from '../components/ui/FilterChip';
import ProductCard from '../components/common/ProductCard';
import { mockProducts } from '../services/dataService';

const filters = ["Todo", "Novedades", "Zapatillas", "Vintage", "Accesorios"];

const Home: React.FC = () => {
    const [activeFilter, setActiveFilter] = useState('Todo');
    const navigate = useNavigate();

    // Función de ejemplo
    const handleInspirationClick = () => {
        navigate('/outfits');
    };

    return (
        <div id="view-home">
            <HeroSection onButtonClick={handleInspirationClick} />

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
                    />
                ))}
            </div>
        </div>
    );
};

export default Home;
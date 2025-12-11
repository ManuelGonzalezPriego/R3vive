import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HeroSection from '../components/ui/HeroSection';
import FilterChip from '../components/ui/FilterChip';
import ProductCard from '../components/common/ProductCard';
import type { Garment } from '../models/garment/garment.model';
import { GarmentService } from '../services/garmentService';

const filters = ["Todo", "Novedades", "Zapatillas", "Vintage", "Accesorios"];

const Home: React.FC = () => {
    const [activeFilter, setActiveFilter] = useState('Todo');
    const [products, setProducts] = useState<Garment[]>([]);
    const navigate = useNavigate();
    
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await GarmentService.getAll();
                setProducts(data); // Guardamos los datos en el estado
            } catch (error) {
                console.error("Error cargando productos:", error);
            }
        };

        fetchProducts();
    }, []);

    // Función de ejemplo
    const handleInspirationClick = () => {
        navigate('/outfits');
        console.log()
    }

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
                {products.map((product) => (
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
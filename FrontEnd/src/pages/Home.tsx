import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import HeroSection from "../components/ui/HeroSection";
import FilterChip from "../components/ui/FilterChip";
import ProductCard from "../components/common/ProductCard";
import type { Garment } from "../models/garment/garment.model";
import { GarmentService } from "../services/garmentService";
import WelcomeOverlay from "../components/home/WelcomeOverlay";
import { TypeService } from "../services/typeService";
import type { Type } from "../models/type/type.model";

const Home: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<Type>();
  const [products, setProducts] = useState<Garment[]>([]);
  const [filters, setFilters] = useState<Type[]>([]);
  
  // ✅ 1. Nuevo estado para el diccionario (ID -> Nombre)
  const [typesMap, setTypesMap] = useState<Record<number, string>>({});
  
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await GarmentService.getAll();
        setProducts(data);
      } catch (error) {
        console.error("Error cargando productos:", error);
      }
    };

    const fetchFilters = async () => {
      try {
        const data = await TypeService.getAll();
        setFilters(data);

        // ✅ 2. Convertimos la lista en un Mapa para búsqueda rápida
        const map: Record<number, string> = {};
        data.forEach((t) => {
          if (t.id) map[t.id] = t.type; // Asumiendo que 'type' es el nombre
        });
        setTypesMap(map);

      } catch (error) {
        console.error("Error cargando tipos:", error);
      }
    };

    fetchProducts();
    fetchFilters();
  }, []);

  const handleInspirationClick = () => {
    navigate("/outfits");
  };

  return (
    <div id="view-home">
       {/* ... (Tus estilos y Overlay se mantienen igual) ... */}
      <WelcomeOverlay />

      <div style={{ marginTop: "100vh", backgroundColor: "var(--background)", position: "relative", zIndex: 10, minHeight: "100vh", paddingTop: "80px" }}>
        <HeroSection onButtonClick={handleInspirationClick} />

        <div className="filters-bar">
          {filters.map((filter) => (
            <FilterChip
              key={filter.id}
              label={filter.type}
              isActive={filter === activeFilter}
              onClick={() => setActiveFilter(filter)}
            />
          ))}
        </div>

        <div className="grid">
          {products.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product as any}
              typesMap={typesMap} 
            />
          ))}
        </div>

        <div style={{ height: "50px" }}></div>
      </div>
    </div>
  );
};

export default Home;
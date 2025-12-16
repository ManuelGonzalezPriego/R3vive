import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import HeroSection from "../components/ui/HeroSection";
import FilterChip from "../components/ui/FilterChip";
import ProductCard from "../components/common/ProductCard";
import type { Garment } from "../models/garment/garment.model";
import { GarmentService } from "../services/garmentService";
import WelcomeOverlay from "../components/home/WelcomeOverlay"; // ✅ NUEVO
import { TypeService } from "../services/typeService";
import type { Type } from "../models/type/type.model";

const Home: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<Type>();
  const [products, setProducts] = useState<Garment[]>([]);
  const [filters, setFilters] = useState<Type[]>([]);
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
      } catch (error) {
        console.error("Error cargando tipos:", error);
      }
    };

    fetchProducts();
    fetchFilters();
  }, []);

  // Función de ejemplo
  const handleInspirationClick = () => {
    navigate("/outfits");
    console.log();
  };

  return (
    <div id="view-home">
      {/* CAMBIO 1: Z-INDEX del Navbar a 5000.
               Esto asegura que esté debajo del Overlay (10000) pero
               ENCIMA del contenido (10).
            */}
      <style>{`
                .navbar-desktop, .header-mobile {
                    position: fixed !important;
                    top: 0;
                    left: 0;
                    width: 100%;
                    z-index: 5000 !important; 
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                .filters-bar {
                    position: sticky;
                    top: 70px;
                    z-index: 900;
                    background: var(--background);
                }
            `}</style>

      {/* ✅ Overlay encapsulado en components/home */}
      <WelcomeOverlay />

      <div
        style={{
          marginTop: "100vh",
          backgroundColor: "var(--background)",
          position: "relative",
          /* CAMBIO 2: Bajamos el zIndex del contenido a 10 (antes era 2000) */
          zIndex: 10,
          minHeight: "100vh",
          paddingTop: "80px",
        }}
      >
        <HeroSection onButtonClick={handleInspirationClick} />

        <div className="filters-bar">
          {filters.map((filter:Type) => (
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
            <ProductCard key={product.id} product={product as any} />
          ))}
        </div>

        <div style={{ height: "50px" }}></div>
      </div>
    </div>
  );
};

export default Home;

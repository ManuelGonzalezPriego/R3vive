import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import HeroSection from "../components/ui/HeroSection";
import FilterChip from "../components/ui/FilterChip";
import ProductCard from "../components/common/ProductCard";
import type { Garment } from "../models/garment/garment.model";
import { GarmentService } from "../services/garmentService";
import WelcomeOverlay from "../components/home/WelcomeOverlay";
import { TypeService } from "../services/typeService";
import type { Type } from "../models/type/type.model";

const ITEMS_PER_PAGE = 15;

const Home: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<Type | null>(null);
  const [products, setProducts] = useState<Garment[]>([]);
  const [filters, setFilters] = useState<Type[]>([]);
  const [typesMap, setTypesMap] = useState<Record<number, string>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("q") || "";

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [garmentsData, typesData] = await Promise.all([
          GarmentService.getAll(),
          TypeService.getAll(),
        ]);
        setProducts(garmentsData);
        setFilters(typesData);

        const map: Record<number, string> = {};
        typesData.forEach((t) => {
          if (t.id) map[t.id] = t.type;
        });
        setTypesMap(map);
      } catch (error) {
        console.error("Error cargando datos:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredItems = useMemo(() => {
    return products.filter((item) => {
      if (activeFilter) {
        const itemTags = item.types || [];
        if (!itemTags.includes(activeFilter.id)) return false;
      }
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const name = item.name?.toLowerCase() || "";
        const nameMatch = name.includes(term);
        const tagsMatch = (item.types || []).some((id: number) =>
          typesMap[id]?.toLowerCase().includes(term)
        );
        return nameMatch || tagsMatch;
      }
      return true;
    });
  }, [products, activeFilter, searchTerm, typesMap]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, searchTerm]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredItems, currentPage]);

  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      const gridElement = document.getElementById("product-grid-start");
      if (gridElement) {
        // Offset pequeño para que no se pegue demasiado al borde al subir
        const yOffset = -150;
        const y =
          gridElement.getBoundingClientRect().top +
          window.pageYOffset +
          yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      } else {
        window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
      }
    }
  };

  return (
    <div id="view-home">
      <WelcomeOverlay />

      <div
        style={{
          marginTop: "100vh",
          paddingTop: "0",
          backgroundColor: "var(--background)",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          zIndex: 10,
        }}
      >
        <div style={{ margin: 0, padding: 0 }}>
          <HeroSection onButtonClick={() => navigate("/post")} />
        </div>

        {/* Barra de Filtros (He reasegurado los estilos Sticky aquí) */}
        <div className="filters-bar">
          {filters.map((filter) => (
            <FilterChip
              key={filter.id}
              label={filter.type}
              isActive={filter.id === activeFilter?.id}
              onClick={() =>
                setActiveFilter((prev) =>
                  prev?.id === filter.id ? null : filter
                )
              }
            />
          ))}
        </div>

        <div style={{ flex: 1, padding: "20px" }}>
          {isLoading ? (
            <div style={{ textAlign: "center", padding: "50px" }}>
              Cargando prendas...
            </div>
          ) : filteredItems.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "60px 20px",
                color: "#666",
              }}
            >
              <h3>No encontramos coincidencias 😔</h3>
              <p>Intenta buscar por otro nombre o etiqueta.</p>
            </div>
          ) : (
            <div className="grid-garments">
              {[...paginatedItems].reverse().map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  typesMap={typesMap}
                  fromPage="/"
                />
              ))}
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              padding: "20px 0 80px 0",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "20px",
                background: "#fff",
                padding: "10px 25px",
                borderRadius: "50px",
                boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
                border: "1px solid rgba(0,0,0,0.05)",
              }}
            >
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: currentPage === 1 ? "default" : "pointer",
                  color: currentPage === 1 ? "#ccc" : "var(--primary)",
                  fontSize: "1.2rem",
                  padding: "5px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <i className="fas fa-chevron-left"></i>
              </button>

              <span
                style={{
                  fontWeight: "700",
                  fontSize: "0.95rem",
                  color: "#333",
                  letterSpacing: "0.5px",
                }}
              >
                Página {currentPage} de {totalPages}
              </span>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: currentPage === totalPages ? "default" : "pointer",
                  color: currentPage === totalPages ? "#ccc" : "var(--primary)",
                  fontSize: "1.2rem",
                  padding: "5px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;

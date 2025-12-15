import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HeroSection from '../components/ui/HeroSection';
import FilterChip from '../components/ui/FilterChip';
import ProductCard from '../components/common/ProductCard';
import type { Garment } from '../models/garment/garment.model';
import { GarmentService } from '../services/garmentService';
import logoR3vive from '../assets/home/logo_r3vive.png';
import homeBg from '../assets/home/home_bg.png';

const filters = ["Todo", "Novedades", "Zapatillas", "Vintage", "Accesorios"];

const WelcomeOverlay: React.FC = () => {
    const navigate = useNavigate();
    const [opacity, setOpacity] = useState(1);
    const [scale, setScale] = useState(1);
    const [pointerEvents, setPointerEvents] = useState<'auto' | 'none'>('auto');

    useEffect(() => {
        const handleScroll = () => {
            const scrollY = window.scrollY;
            const windowHeight = window.innerHeight;
            
            const fadePoint = windowHeight * 0.6;
            const newOpacity = Math.max(0, 1 - (scrollY / fadePoint));
            const newScale = 1 + (scrollY * 0.0005);

            setOpacity(newOpacity);
            setScale(newScale);
            setPointerEvents(newOpacity <= 0.1 ? 'none' : 'auto');
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (opacity === 0) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100vh',
            zIndex: 10000, // CAPA MÁS ALTA
            opacity: opacity,
            pointerEvents: pointerEvents,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            paddingBottom: '40px', 
            color: 'white',
            textAlign: 'center',
            overflow: 'hidden',
            transition: 'opacity 0.1s linear'
        }}>
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundImage: `url(${homeBg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'brightness(0.5)',
                transform: `scale(${scale})`,
                zIndex: -1
            }}></div>

            <div className="fade-in" style={{ padding: '20px', maxWidth: '800px', width: '100%' }}>
                <img 
                    src={logoR3vive} 
                    alt="R3vive Logo" 
                    style={{ 
                        maxWidth: '280px',
                        width: '80%', 
                        marginBottom: '0px', 
                        filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.6))'
                    }} 
                />

                <h1 style={{ 
                    fontSize: 'clamp(2rem, 5vw, 3.5rem)', 
                    margin: '5px 0 10px 0', 
                    fontWeight: 800,
                    textShadow: '0 4px 20px rgba(0,0,0,0.6)',
                    lineHeight: 1.1
                }}>
                    Reinventa tu Estilo
                </h1>
                
                <p style={{ 
                    fontSize: 'clamp(1rem, 3vw, 1.25rem)', 
                    marginBottom: '30px', 
                    opacity: 0.95,
                    maxWidth: '600px',
                    margin: '0 auto 25px auto', 
                    lineHeight: '1.6',
                    textShadow: '0 2px 10px rgba(0,0,0,0.8)'
                }}>
                    Moda sostenible, única y circular.
                </p>

                <button 
                    className="btn-primary" 
                    onClick={() => navigate('/login')}
                    style={{ 
                        padding: '15px 45px', 
                        fontSize: '1rem', 
                        borderRadius: '50px',
                        background: 'var(--primary)',
                        border: 'none',
                        color: 'white',
                        cursor: 'pointer',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                        fontWeight: 700,
                        letterSpacing: '1px'
                    }}
                >
                    ÚNETE AHORA
                </button>
            </div>

            <div style={{
                position: 'absolute',
                bottom: '30px',
                animation: 'bounce 2s infinite',
                opacity: 0.8
            }}>
                <i className="fas fa-chevron-down" style={{ fontSize: '24px' }}></i>
            </div>

            <style>{`
                @keyframes bounce {
                    0%, 20%, 50%, 80%, 100% {transform: translateY(0);}
                    40% {transform: translateY(-10px);}
                    60% {transform: translateY(-5px);}
                }
            `}</style>
        </div>
    );
};

const Home: React.FC = () => {
    const [activeFilter, setActiveFilter] = useState('Todo');
    const [products, setProducts] = useState<Garment[]>([]);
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

        fetchProducts();
    }, []);

    const handleInspirationClick = () => {
        navigate('/outfits');
    }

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

            <WelcomeOverlay />

            <div style={{ 
                marginTop: '100vh', 
                backgroundColor: 'var(--background)', 
                position: 'relative', 
                /* CAMBIO 2: Bajamos el zIndex del contenido a 10 (antes era 2000) */
                zIndex: 10, 
                minHeight: '100vh',
                paddingTop: '80px' 
            }}>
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
                            product={product as any}
                        />
                    ))}
                </div>
                
                <div style={{ height: '50px' }}></div>
            </div>
        </div>
    );
};

export default Home;
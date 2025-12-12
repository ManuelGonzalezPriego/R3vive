import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FilterChip from '../components/ui/FilterChip';
import PostCard from '../components/common/PostCard';
import type { Post } from '../models/post/post.model';
import { PostService } from '../services/postService';
import '../styles/PostPage.css';
import '../styles/GlobalStyles.css';

const filters = ["Todo", "Recientes", "Populares", "Mis Posts"];

// Posts de ejemplo (mock data)
const mockPosts: Post[] = [
    {
        id: 1,
        title: "Mi primer outfit sostenible 🌱",
        description: "Combinación perfecta de ropa vintage y moderna. Todo de segunda mano excepto las zapatillas!",
        date: new Date().toISOString(),
        outfitId: 1,
        authorId: "1"
    },
    {
        id: 2,
        title: "Look casual de fin de semana",
        description: "Perfecto para un día relajado. Cómodo y con estilo 😎",
        date: new Date(Date.now() - 86400000).toISOString(), // Ayer
        outfitId: 2,
        authorId: "1"
    },
    {
        id: 3,
        title: "Outfit para reunión importante",
        description: "Elegante pero no demasiado formal. Ideal para una entrevista o reunión de trabajo.",
        date: new Date(Date.now() - 172800000).toISOString(), // Hace 2 días
        outfitId: 3,
        authorId: "2"
    },
    {
        id: 4,
        title: "Street style vibes 🔥",
        description: "Inspirado en la moda urbana. Todas las prendas son intercambios!",
        date: new Date(Date.now() - 259200000).toISOString(), // Hace 3 días
        outfitId: 4,
        authorId: "2"
    },
    {
        id: 5,
        title: "Outfit veraniego perfecto",
        description: "Colores frescos y telas ligeras. Listo para el calor! ☀️",
        date: new Date(Date.now() - 345600000).toISOString(), // Hace 4 días
        outfitId: 5,
        authorId: "3"
    },
    {
        id: 6,
        title: "Estilo vintage años 90",
        description: "Toda mi ropa es de los 90s. El estilo retro nunca pasa de moda!",
        date: new Date(Date.now() - 432000000).toISOString(), // Hace 5 días
        outfitId: 6,
        authorId: "3"
    }
];

const PostPage: React.FC = () => {
    const [activeFilter, setActiveFilter] = useState('Todo');
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    
    useEffect(() => {
        const fetchPosts = async () => {
            try {
                setLoading(true);
                const data = await PostService.getAll();
                // Si no hay posts del backend, usar los mock
                setPosts(data.length > 0 ? data : mockPosts);
            } catch (error) {
                console.error("Error cargando posts:", error);
                // En caso de error, mostrar los posts de ejemplo
                setPosts(mockPosts);
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, []);

    // Filtrar posts según el filtro activo
    const filteredPosts = activeFilter === 'Todo' ? posts : posts;

    return (
        <div id="view-posts">
            <div className="page-header">
                <h2>Posts de la Comunidad</h2>
                <p className="subtitle">Descubre los mejores outfits y combinaciones</p>
            </div>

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

            {loading ? (
                <div className="loading-container">
                    <i className="fas fa-spinner fa-spin" style={{ fontSize: '40px', color: 'var(--primary)' }}></i>
                    <p>Cargando posts...</p>
                </div>
            ) : filteredPosts.length === 0 ? (
                <div className="empty-state">
                    <i className="fas fa-inbox" style={{ fontSize: '50px', color: 'var(--text-gray)' }}></i>
                    <h3>No hay posts disponibles</h3>
                    <p>Sé el primero en compartir tu outfit</p>
                    <button className="btn-primary" onClick={() => navigate('/create-post')}>
                        <i className="fas fa-plus"></i> Crear Post
                    </button>
                </div>
            ) : (
                <div className="posts-grid">
                    {filteredPosts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default PostPage;

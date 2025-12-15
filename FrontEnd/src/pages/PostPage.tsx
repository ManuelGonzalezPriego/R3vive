import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FilterChip from '../components/ui/FilterChip';
import PostCard from '../components/common/PostCard';
import type { Post } from '../models/post/post.model';
import { PostService } from '../services/postService';
import '../styles/PostPage.css';
import '../styles/GlobalStyles.css';

const filters = ["Todo", "Recientes", "Populares", "Mis Posts"];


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
                setPosts(data);
            } catch (error) {
                console.error("Error cargando posts:", error);
                setPosts([]);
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
                    <button className="btn-primary" onClick={() => navigate('/add-new-outfit')}>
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

import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PostCard from '../components/common/PostCard';
import type { Post } from '../models/post/post.model';
import { PostService } from '../services/postService';
import { OutfitService } from '../services/outfitService';
import { UserService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import '../styles/PostPage.css';
import '../styles/GlobalStyles.css';

const filters = ["Todo", "Recientes", "Populares", "Mis Posts"];

interface PostWithImage extends Post {
    imageUrl?: string;
    userName?: string;
    userId?: number;
}

const PostPage: React.FC = () => {
    const { id: currentUserId } = useAuth();
    const [activeFilter, setActiveFilter] = useState('Todo');
    const [showOnlyMyPosts, setShowOnlyMyPosts] = useState(false);
    const [posts, setPosts] = useState<PostWithImage[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    
    useEffect(() => {
        const fetchPostsWithImages = async () => {
            try {
                setLoading(true);
                // 1. Cargar todos los posts
                const postsData = await PostService.getAll();
                
                // 2. Para cada post, cargar el outfit asociado para obtener la imagen
                const postsWithImages = await Promise.all(
                    postsData.map(async (post) => {
                        if (post.outfitId) {
                            try {
                                const outfit = await OutfitService.getOneById(post.outfitId);
                                let userName = 'Usuario';
                                
                                // Cargar el nombre del usuario que subió el outfit
                                if (outfit.userId) {
                                    try {
                                        const user = await UserService.getOneById(outfit.userId);
                                        userName = user.username || 'Usuario';
                                    } catch (error) {
                                        console.error(`Error cargando usuario ${outfit.userId}:`, error);
                                    }
                                }
                                
                                return {
                                    ...post,
                                    imageUrl: outfit.imageUrls?.[0],
                                    userName,
                                    userId: outfit.userId
                                };
                            } catch (error) {
                                console.error(`Error cargando outfit ${post.outfitId}:`, error);
                                return post;
                            }
                        }
                        return post;
                    })
                );
                
                setPosts(postsWithImages);
            } catch (error) {
                console.error("Error cargando posts:", error);
                setPosts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchPostsWithImages();
    }, []);

    // Filtrar posts según el filtro activo y si se muestran solo mis posts
    const filteredPosts = useMemo(() => {
        let result = posts;
        
        // Filtrar por usuario si está activo
        if (showOnlyMyPosts && currentUserId) {
            result = result.filter(post => post.userId === currentUserId);
        }
        
        // Aquí podrías agregar más lógica para otros filtros
        if (activeFilter === 'Recientes') {
            result = [...result].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        } else if (activeFilter === 'Populares') {
            result = [...result].sort((a, b) => (b.likes || 0) - (a.likes || 0));
        }
        
        return result;
    }, [posts, showOnlyMyPosts, currentUserId, activeFilter]);

    return (
        <div id="view-posts">
            <div className="page-header">
                <h2>Posts de la Comunidad</h2>
                <p className="subtitle">Descubre los mejores outfits y combinaciones</p>
                <button 
                    onClick={() => setShowOnlyMyPosts(!showOnlyMyPosts)}
                    style={{
                        marginTop: '15px',
                        padding: '10px 20px',
                        borderRadius: '25px',
                        border: showOnlyMyPosts ? '2px solid var(--primary)' : '2px solid #ddd',
                        backgroundColor: showOnlyMyPosts ? 'var(--primary)' : 'white',
                        color: showOnlyMyPosts ? 'white' : '#666',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    <i className="fas fa-user"></i>
                    {showOnlyMyPosts ? 'Ver Todos' : 'Mis Posts'}
                </button>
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
                        <PostCard 
                            key={post.id}
                            post={post} 
                            imageUrl={post.imageUrl}
                            userName={post.userName}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default PostPage;

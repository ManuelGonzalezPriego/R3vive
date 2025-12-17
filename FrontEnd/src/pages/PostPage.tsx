import React, { useEffect, useState, useMemo, useCallback } from 'react';
import PostCard from '../components/common/PostCard';
import type { Post } from '../models/post/post.model';
import type { Outfit } from '../models/outfit/outfit.model';
import { PostService } from '../services/postService';
import { OutfitService } from '../services/outfitService';
import { UserService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import CreatePost from '../components/post/CreatePost'; 
import '../styles/PostPage.css';
import '../styles/GlobalStyles.css';

// *** IMPORTANTE: CAMBIA ESTO AL PUERTO DE TU BACKEND ***
const API_BASE_URL = 'http://localhost:8080'; 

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
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Función auxiliar para arreglar la URL de la imagen
    const processImageUrl = (url: string | undefined): string | undefined => {
        if (!url) return undefined;
        // Si ya tiene http, es una url completa (ej: cloudinary, firebase)
        if (url.startsWith('http')) return url;
        
        // Si no, es relativa al backend. Nos aseguramos de que no haya doble slash //
        // Si tu backend guarda 'uploads/img.jpg', devolvemos 'http://localhost:8080/uploads/img.jpg'
        const cleanUrl = url.startsWith('/') ? url.substring(1) : url;
        return `${API_BASE_URL}/${cleanUrl}`;
    };

    const fetchPostsWithImages = useCallback(async () => {
        try {
            setLoading(true);
            const [postsData, outfitsData] = await Promise.all([
                PostService.getAll(),
                OutfitService.getAll()
            ]);
            
            const postsWithDetails = await Promise.all(
                postsData.map(async (post) => {
                    const outfit = outfitsData.find((o: Outfit) => o.id === post.outfitId);
                    
                    let rawImageUrl = undefined;
                    let userName = 'Usuario';
                    let userId = undefined;

                    if (outfit) {
                        // 1. Sacamos la URL cruda
                        if (outfit.imageUrls && outfit.imageUrls.length > 0) {
                            rawImageUrl = outfit.imageUrls[0];
                        }
                        userId = outfit.userId;

                        if (outfit.userId) {
                            try {
                                const user = await UserService.getOneById(outfit.userId);
                                userName = user.username || 'Usuario';
                            } catch (error) {
                                console.warn(`Error usuario ${outfit.userId}`);
                            }
                        }
                    }

                    return {
                        ...post,
                        // 2. Procesamos la URL para que sea válida
                        imageUrl: processImageUrl(rawImageUrl), 
                        userName,
                        userId
                    };
                })
            );
            
            setPosts(postsWithDetails);
        } catch (error) {
            console.error("Error cargando posts:", error);
            setPosts([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPostsWithImages();
    }, [fetchPostsWithImages]);

    const handlePostCreated = () => {
        fetchPostsWithImages();
    };

    const filteredPosts = useMemo(() => {
        let result = posts;
        if (showOnlyMyPosts && currentUserId) {
            result = result.filter(post => post.userId === currentUserId);
        }
        if (activeFilter === 'Recientes') {
            result = [...result].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        } else if (activeFilter === 'Populares') {
            result = [...result].sort((a, b) => (b.likes || 0) - (a.likes || 0));
        }
        return result;
    }, [posts, showOnlyMyPosts, currentUserId, activeFilter]);

    return (
        <div id="view-posts">
            {isCreateModalOpen && (
                <div className="modal-overlay" onClick={() => setIsCreateModalOpen(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="close-modal-btn" onClick={() => setIsCreateModalOpen(false)}>&times;</button>
                        <CreatePost 
                            onClose={() => setIsCreateModalOpen(false)} 
                            onPostCreated={handlePostCreated}
                        />
                    </div>
                </div>
            )}

            <div className="page-header">
                <h2>Posts de la Comunidad</h2>
                <div style={{display: 'flex', gap: '10px', marginTop: '15px'}}>
                    <button 
                        onClick={() => setShowOnlyMyPosts(!showOnlyMyPosts)}
                        style={{
                            padding: '10px 20px', borderRadius: '25px',
                            border: showOnlyMyPosts ? '2px solid var(--primary)' : '2px solid #ddd',
                            backgroundColor: showOnlyMyPosts ? 'var(--primary)' : 'white',
                            color: showOnlyMyPosts ? 'white' : '#666',
                            cursor: 'pointer', fontWeight: '600'
                        }}
                    >
                        <i className="fas fa-user"></i> {showOnlyMyPosts ? 'Ver Todos' : 'Mis Posts'}
                    </button>
                    
                    <button 
                        className="btn-primary" 
                        onClick={() => setIsCreateModalOpen(true)}
                        style={{borderRadius: '25px'}}
                    >
                        <i className="fas fa-plus"></i> Crear
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="loading-container"><p>Cargando posts...</p></div>
            ) : filteredPosts.length === 0 ? (
                <div className="empty-state">
                    <h3>No hay posts disponibles</h3>
                    <button className="btn-primary" onClick={() => setIsCreateModalOpen(true)}>Crear Post</button>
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
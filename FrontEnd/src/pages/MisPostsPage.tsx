import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PostCard from '../components/common/PostCard';
import { useAuth } from '../context/AuthContext';
import { PostService } from '../services/postService';
import { OutfitService } from '../services/outfitService';
import { UserService } from '../services/userService';
import type { Post } from '../models/post/post.model';

interface PostWithImage extends Post {
    imageUrl?: string;
    userName?: string;
    userId?: number;
}

const MisPostsPage: React.FC = () => {
    const { id: currentUserId } = useAuth();
    const [posts, setPosts] = useState<PostWithImage[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMyPosts = async () => {
            if (!currentUserId) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                // 1. Cargar todos los posts
                const postsData = await PostService.getAll();
                
                // 2. Para cada post, cargar el outfit y verificar si es del usuario actual
                const postsWithImages = await Promise.all(
                    postsData.map(async (post) => {
                        if (post.outfitId) {
                            try {
                                const outfit = await OutfitService.getOneById(post.outfitId);
                                
                                // Solo procesar si el outfit pertenece al usuario actual
                                if (outfit.userId === currentUserId) {
                                    let userName = 'Usuario';
                                    
                                    try {
                                        const user = await UserService.getOneById(outfit.userId);
                                        userName = user.username || 'Usuario';
                                    } catch (error) {
                                        console.error(`Error cargando usuario ${outfit.userId}:`, error);
                                    }
                                    
                                    return {
                                        ...post,
                                        imageUrl: outfit.imageUrls?.[0],
                                        userName,
                                        userId: outfit.userId
                                    };
                                }
                            } catch (error) {
                                console.error(`Error cargando outfit ${post.outfitId}:`, error);
                            }
                        }
                        return null;
                    })
                );
                
                // Filtrar nulls
                const myPosts = postsWithImages.filter(post => post !== null) as PostWithImage[];
                setPosts(myPosts);
            } catch (error) {
                console.error("Error cargando mis posts:", error);
                setPosts([]);
            } finally {
                setLoading(false);
            }
        };

        fetchMyPosts();
    }, [currentUserId]);

    return (
        <div id="view-profile" className="container fade-in" style={{ marginTop: '20px' }}>
            <div style={{ marginBottom: '20px' }}>
                <h2>Mis Posts</h2>
                <p style={{ color: 'var(--text-gray)', marginTop: '10px' }}>
                    Todos los posts que has compartido en la comunidad
                </p>
            </div>

            {loading ? (
                <div className="loading-container" style={{ textAlign: 'center', padding: '50px' }}>
                    <i className="fas fa-spinner fa-spin" style={{ fontSize: '40px', color: 'var(--primary)' }}></i>
                    <p>Cargando tus posts...</p>
                </div>
            ) : posts.length === 0 ? (
                <div className="empty-state" style={{ 
                    textAlign: 'center', 
                    padding: '60px 20px',
                    background: '#f9f9f9',
                    borderRadius: '12px'
                }}>
                    <i className="fas fa-images" style={{ fontSize: '50px', color: 'var(--text-gray)', marginBottom: '20px' }}></i>
                    <h3>No has publicado ningún post</h3>
                    <p style={{ marginTop: '10px', color: '#666' }}>
                        Comparte tu primer outfit con la comunidad
                    </p>
                    <button 
                        className="btn-primary" 
                        onClick={() => navigate('/add-new-outfit')}
                        style={{ marginTop: '20px' }}
                    >
                        <i className="fas fa-plus"></i> Crear Post
                    </button>
                </div>
            ) : (
                <div className="posts-grid">
                    {posts.map((post) => (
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

export default MisPostsPage;

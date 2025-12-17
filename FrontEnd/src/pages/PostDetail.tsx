import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Post } from '../models/post/post.model';
import type { Outfit } from '../models/outfit/outfit.model';
import { PostService } from '../services/postService';
import { OutfitService } from '../services/outfitService';
import { UserService } from '../services/userService';
import { LikeService } from '../services/likeService';
import { useAuth } from '../context/AuthContext';
import '../styles/PostDetail.css';


const PostDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { id: userId, isAuthenticated } = useAuth();
    const [post, setPost] = useState<Post | null>(null);
    const [outfit, setOutfit] = useState<Outfit | null>(null);
    const [userName, setUserName] = useState('Usuario');
    const [loading, setLoading] = useState(true);
    const [likes, setLikes] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [isLoadingLike, setIsLoadingLike] = useState(false);

    useEffect(() => {
        const fetchPost = async () => {
            if (!id) return;
            
            try {
                setLoading(true);
                const postId = parseInt(id);
                const data = await PostService.getOneById(postId);
                setPost(data);
                
                // Cargar outfit asociado
                if (data.outfitId) {
                    try {
                        const outfitData = await OutfitService.getOneById(data.outfitId);
                        setOutfit(outfitData);
                        
                        // Cargar usuario del outfit
                        if (outfitData.userId) {
                            try {
                                const user = await UserService.getOneById(outfitData.userId);
                                setUserName(user.username || 'Usuario');
                            } catch (error) {
                                console.error('Error cargando usuario:', error);
                            }
                        }
                    } catch (error) {
                        console.error('Error cargando outfit:', error);
                    }
                }
                
                // Cargar likes
                if (isAuthenticated && userId) {
                    try {
                        const userLike = await LikeService.getLikesInPost(userId, postId);
                        setIsLiked(userLike?.liked || false);
                        
                        const totalLikes = await LikeService.getNumberLikes(postId);
                        setLikes(totalLikes);
                    } catch (error) {
                        console.error('Error cargando likes:', error);
                        setLikes(data.likes || 0);
                    }
                } else {
                    setLikes(data.likes || 0);
                }
            } catch (error) {
                console.error("Error cargando post:", error);
                setPost(null);
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
    }, [id, userId, isAuthenticated]);

    const handleLike = async () => {
        if (!isAuthenticated || !userId || !post?.id || isLoadingLike) {
            return;
        }

        setIsLoadingLike(true);

        try {
            await LikeService.create(userId, post.id);
            
            const newIsLiked = !isLiked;
            setIsLiked(newIsLiked);
            setLikes(prevLikes => newIsLiked ? prevLikes + 1 : prevLikes - 1);
        } catch (error) {
            console.error('Error al dar like:', error);
        } finally {
            setIsLoadingLike(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        });
    };

    if (loading) {
        return (
            <div className="loading-container">
                <i className="fas fa-spinner fa-spin" style={{ fontSize: '40px', color: 'var(--primary)' }}></i>
                <p>Cargando post...</p>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="detail-container" style={{ textAlign: 'center', padding: '50px' }}>
                <i className="fas fa-exclamation-triangle" style={{ fontSize: '30px', color: 'var(--accent)' }}></i>
                <h2>Post no encontrado</h2>
                <p style={{ marginTop: '10px' }}>El post que buscas no existe.</p>
                <button className="btn-primary" onClick={() => navigate('/post')} style={{ marginTop: '20px', maxWidth: '200px' }}>
                    Volver a Posts
                </button>
            </div>
        );
    }

    return (
        <div id="view-post-detail">
            <div
                style={{ marginBottom: '15px', cursor: 'pointer', color: 'var(--text-gray)', fontWeight: 600 }}
                onClick={() => navigate('/post')}
            >
                <i className="fas fa-arrow-left"></i> Volver
            </div>

            <div className="post-detail-container">
                {/* Columna Izquierda: Imagen del Outfit */}
                <div className="post-detail-image">
                    {outfit?.imageUrls?.[0] ? (
                        <img 
                            src={outfit.imageUrls[0].startsWith('http') ? outfit.imageUrls[0] : `http://localhost:8080${outfit.imageUrls[0]}`}
                            alt={post.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    ) : (
                        <div className="outfit-preview">
                            <i className="fas fa-tshirt" style={{ fontSize: '60px', color: 'white' }}></i>
                            <p>Vista del Outfit</p>
                        </div>
                    )}
                </div>

                {/* Columna Derecha: Información */}
                <div className="post-detail-info">
                    {/* Autor */}
                    <div className="author-section">
                        <div className="avatar-large">
                            <i className="fas fa-user"></i>
                        </div>
                        <div>
                            <div className="author-name-large">{userName}</div>
                            <div className="author-date">{formatDate(post.date)}</div>
                        </div>
                    </div>

                    {/* Título y Descripción */}
                    <h1 className="post-detail-title">{post.title}</h1>
                    {post.description && (
                        <p className="post-detail-description">{post.description}</p>
                    )}

                    {/* Estadísticas */}
                    <div className="post-stats-bar">
                        <div className="stat-item">
                            <i className="fa-solid fa-heart"></i>
                            <span>{likes} likes</span>
                        </div>
                    </div>

                    {/* Botones de Acción */}
                    <div className="action-buttons">
                        <button 
                            className={`btn-like-large ${isLiked ? 'liked' : ''}`}
                            onClick={handleLike}
                            disabled={!isAuthenticated || isLoadingLike}
                            style={{ opacity: isLoadingLike ? 0.6 : 1 }}
                        >
                            <i className={`fa${isLiked ? 's' : 'r'} fa-heart`}></i>
                            {isLiked ? 'Te gusta' : 'Me gusta'}
                        </button>
                        
                        {post.outfitId && (
                            <button 
                                className="btn-secondary"
                                onClick={() => navigate(`/outfit/${post.outfitId}`)}
                            >
                                <i className="fas fa-tshirt"></i>
                                Ver Outfit Completo
                            </button>
                        )}
                    </div>

                    {/* Información del Outfit */}
                    <div className="outfit-info-section">
                        <h3>Sobre este Outfit</h3>
                        <div className="outfit-details">
                            {outfit && (
                                <>
                                    <div className="detail-item">
                                        <i className="fas fa-tag"></i>
                                        <span>{outfit.name}</span>
                                    </div>
                                    <div className="detail-item">
                                        <i className="fas fa-tshirt"></i>
                                        <span>{outfit.garmentIds?.length || 0} prendas</span>
                                    </div>
                                </>
                            )}
                            {!outfit && (
                                <div className="detail-item">
                                    <i className="fas fa-tag"></i>
                                    <span>Outfit #{post.outfitId}</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PostDetail;

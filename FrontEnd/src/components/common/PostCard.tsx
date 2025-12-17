import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Post } from '../../models/post/post.model';
import { LikeService } from '../../services/likeService';
import { useAuth } from '../../context/AuthContext';

interface PostCardProps {
    post: Post;
    imageUrl?: string;
    userName?: string;
}

const PostCard: React.FC<PostCardProps> = ({ post, imageUrl, userName = 'Usuario' }) => {
    const { id: userId, isAuthenticated } = useAuth();
    const [likes, setLikes] = useState(post.likes || 0);
    const [isLiked, setIsLiked] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Cargar estado inicial de likes
    useEffect(() => {
        const loadLikeStatus = async () => {
            if (!isAuthenticated || !userId || !post.id) return;
            
            try {
                // Verificar si el usuario ya dio like a este post
                const userLike = await LikeService.getLikesInPost(userId, post.id);
                setIsLiked(userLike?.liked || false);
                
                // Obtener número total de likes
                const totalLikes = await LikeService.getNumberLikes(post.id);
                setLikes(totalLikes);
            } catch (error) {
                console.error('Error cargando likes:', error);
            }
        };

        loadLikeStatus();
    }, [post.id, userId, isAuthenticated]);

    const handleLike = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!isAuthenticated || !userId || !post.id || isLoading) {
            console.log('No autenticado o datos faltantes');
            return;
        }

        setIsLoading(true);

        try {
            // Crear o quitar like
            await LikeService.create(userId, post.id);
            
            // Actualizar estado local
            const newIsLiked = !isLiked;
            setIsLiked(newIsLiked);
            setLikes(prevLikes => newIsLiked ? prevLikes + 1 : prevLikes - 1);
        } catch (error) {
            console.error('Error al dar like:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Hoy';
        if (diffDays === 1) return 'Ayer';
        if (diffDays < 7) return `Hace ${diffDays} días`;
        if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)} semanas`;
        return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    };

    const getImageUrl = () => {
        if (imageUrl) {
            return imageUrl.startsWith('http') ? imageUrl : `http://localhost:8080${imageUrl}`;
        }
        return null;
    };

    const finalImageUrl = getImageUrl();

    return (
        <Link 
            to={`/post/${post.id}`} 
            state={{ from: '/posts' }}
            className="post-card"
        >
            <div 
                className="post-image"
                style={{
                    backgroundImage: finalImageUrl ? `url(${finalImageUrl})` : 'none',
                    backgroundColor: finalImageUrl ? 'transparent' : '#dfe6e9',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                }}
            >
            </div>

            <div className="post-content">
                <div className="post-header">
                    <div className="post-author">
                        <div className="avatar-placeholder">
                            <i className="fas fa-user"></i>
                        </div>
                        <div className="author-info">
                            <span className="author-name">{userName}</span>
                            <span className="post-date">{formatDate(post.date)}</span>
                        </div>
                    </div>
                    
                    <button 
                        className={`btn-like ${isLiked ? 'liked' : ''}`}
                        onClick={handleLike}
                        disabled={!isAuthenticated || isLoading}
                        style={{ opacity: isLoading ? 0.6 : 1 }}
                    >
                        <i className={`fa${isLiked ? 's' : 'r'} fa-heart`}></i>
                        <span>{likes}</span>
                    </button>
                </div>

                <h3 className="post-title">{post.title}</h3>
                {post.description && (
                    <p className="post-description">{post.description}</p>
                )}
            </div>
        </Link>
    );
};

export default PostCard;

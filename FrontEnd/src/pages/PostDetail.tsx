import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Post } from '../models/post/post.model';
import { PostService } from '../services/postService';
import '../styles/PostDetail.css';


const PostDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [likes, setLikes] = useState(0);
    const [isLiked, setIsLiked] = useState(false);

    useEffect(() => {
        const fetchPost = async () => {
            if (!id) return;
            
            try {
                setLoading(true);
                const postId = parseInt(id);
                const data = await PostService.getOneById(postId);
                setPost(data);
                setLikes(data.likes || 0);
            } catch (error) {
                console.error("Error cargando post:", error);
                setPost(null);
            } finally {
                setLoading(false);
            }
        };

        fetchPost();
    }, [id]);

    const handleLike = () => {
        if (isLiked) {
            setLikes(likes - 1);
        } else {
            setLikes(likes + 1);
        }
        setIsLiked(!isLiked);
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
                <button className="btn-primary" onClick={() => navigate('/posts')} style={{ marginTop: '20px', maxWidth: '200px' }}>
                    Volver a Posts
                </button>
            </div>
        );
    }

    return (
        <div id="view-post-detail">
            <div
                style={{ marginBottom: '15px', cursor: 'pointer', color: 'var(--text-gray)', fontWeight: 600 }}
                onClick={() => navigate(-1)}
            >
                <i className="fas fa-arrow-left"></i> Volver
            </div>

            <div className="post-detail-container">
                {/* Columna Izquierda: Imagen del Outfit */}
                <div className="post-detail-image">
                    <div className="outfit-preview">
                        <i className="fas fa-tshirt" style={{ fontSize: '60px', color: 'white' }}></i>
                        <p>Vista del Outfit</p>
                    </div>
                </div>

                {/* Columna Derecha: Información */}
                <div className="post-detail-info">
                    {/* Autor */}
                    <div className="author-section">
                        <div className="avatar-large">
                            <i className="fas fa-user"></i>
                        </div>
                        <div>
                            <div className="author-name-large">Usuario</div>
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
                            <i className="fas fa-eye"></i>
                            <span>0 vistas</span>
                        </div>
                        <div className="stat-item">
                            <i className="fas fa-comment"></i>
                            <span>0 comentarios</span>
                        </div>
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
                        >
                            <i className={`fa${isLiked ? 's' : 'r'} fa-heart`}></i>
                            {isLiked ? 'Te gusta' : 'Me gusta'}
                        </button>
                        
                        <button className="btn-secondary">
                            <i className="fas fa-share-alt"></i>
                            Compartir
                        </button>
                    </div>

                    {/* Información del Outfit */}
                    <div className="outfit-info-section">
                        <h3>Sobre este Outfit</h3>
                        <div className="outfit-details">
                            <div className="detail-item">
                                <i className="fas fa-tag"></i>
                                <span>Outfit #{post.outfitId}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sección de Comentarios */}
            <div className="comments-section">
                <h3>Comentarios</h3>
                <div className="empty-comments">
                    <i className="far fa-comments" style={{ fontSize: '40px', color: 'var(--text-gray)' }}></i>
                    <p>Sé el primero en comentar este post</p>
                </div>
            </div>
        </div>
    );
};

export default PostDetail;

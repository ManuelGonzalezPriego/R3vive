import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Post } from '../../models/post/post.model';

interface PostCardProps {
    post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
    const [likes, setLikes] = useState(post.likes || 0);
    const [isLiked, setIsLiked] = useState(false);

    const handleLike = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (isLiked) {
            setLikes(likes - 1);
        } else {
            setLikes(likes + 1);
        }
        setIsLiked(!isLiked);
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

    return (
        <Link to={`/post/${post.id}`} className="post-card">
            <div className="post-image">
                <div className="post-overlay">
                    <div className="post-stats">
                        <span><i className="fas fa-eye"></i> 0</span>
                        <span><i className="fas fa-comment"></i> 0</span>
                    </div>
                </div>
            </div>

            <div className="post-content">
                <div className="post-header">
                    <div className="post-author">
                        <div className="avatar-placeholder">
                            <i className="fas fa-user"></i>
                        </div>
                        <div className="author-info">
                            <span className="author-name">Usuario</span>
                            <span className="post-date">{formatDate(post.date)}</span>
                        </div>
                    </div>
                    
                    <button 
                        className={`btn-like ${isLiked ? 'liked' : ''}`}
                        onClick={handleLike}
                    >
                        <i className={`fa${isLiked ? 's' : 'r'} fa-heart`}></i>
                        <span>{likes}</span>
                    </button>
                </div>

                <h3 className="post-title">{post.title}</h3>
                {post.description && (
                    <p className="post-description">{post.description}</p>
                )}

                <div className="post-tags">
                    <span className="tag">
                        <i className="fas fa-shirt"></i> Outfit
                    </span>
                </div>
            </div>
        </Link>
    );
};

export default PostCard;

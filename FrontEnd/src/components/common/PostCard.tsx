import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import type { Post } from "../../models/post/post.model";
import { LikeService } from "../../services/likeService";
import { useAuth } from "../../context/AuthContext";

import UserSVG from "../../assets/user.svg"; // ajusta si tu ruta es otra

interface PostCardProps {
  post: Post;
  /** URL de imagen del post (si la pasas desde PostPage) */
  imageUrl?: string;
  /** Nombre usuario (si la pasas desde PostPage) */
  userName?: string;
  /** Avatar usuario (si la pasas desde PostPage) */
  userAvatarUrl?: string;
}

const API_BASE = "http://127.0.0.1:8080";

const resolveUrl = (url?: string | null): string | null => {
  if (!url) return null;
  if (url.startsWith("http") || url.startsWith("data:")) return url;
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${API_BASE}${path}`;
};

const PostCard: React.FC<PostCardProps> = ({
  post,
  imageUrl,
  userName = "Usuario",
  userAvatarUrl,
}) => {
  const { id: userId, isAuthenticated } = useAuth();

  const [likes, setLikes] = useState(post.likes || 0);
  const [isLiked, setIsLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // ✅ Imagen final del post:
  // 1) si viene por props (ideal)
  // 2) si tu modelo ya trae imageUrl / imageUrls, lo intenta también
  const finalImageUrl = useMemo(() => {
    const fromProps = resolveUrl(imageUrl);

    // intenta algunos campos comunes SIN romper tipado (as any)
    const p: any = post as any;
    const fromModel =
      p?.imageUrls?.[0] ?? p?.imageUrl ?? p?.photoUrl ?? p?.image ?? null;

    return fromProps ?? resolveUrl(fromModel);
  }, [imageUrl, post]);

  // ✅ Avatar final:
  const finalAvatarUrl = useMemo(() => {
    const fromProps = resolveUrl(userAvatarUrl);

    // intenta algunos campos comunes del post (por si lo tienes)
    const p: any = post as any;
    const fromModel =
      p?.user?.avatar ?? p?.author?.avatar ?? p?.owner?.avatar ?? null;

    return fromProps ?? resolveUrl(fromModel) ?? UserSVG;
  }, [userAvatarUrl, post]);

  // Cargar estado inicial de likes
  useEffect(() => {
    const loadLikeStatus = async () => {
      if (!isAuthenticated || !userId || !post.id) return;

      try {
        const userLike = await LikeService.getLikesInPost(userId, post.id);
        setIsLiked(userLike?.liked || false);

        const totalLikes = await LikeService.getNumberLikes(post.id);
        setLikes(totalLikes);
      } catch (error) {
        console.error("Error cargando likes:", error);
      }
    };

    loadLikeStatus();
  }, [post.id, userId, isAuthenticated]);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated || !userId || !post.id || isLoading) return;

    setIsLoading(true);

    try {
      await LikeService.create(userId, post.id);

      const newIsLiked = !isLiked;
      setIsLiked(newIsLiked);
      setLikes((prevLikes) => (newIsLiked ? prevLikes + 1 : prevLikes - 1));
    } catch (error) {
      console.error("Error al dar like:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Hoy";
    if (diffDays === 1) return "Ayer";
    if (diffDays < 7) return `Hace ${diffDays} días`;
    if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)} semanas`;
    return date.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  };

  return (
    <Link
      to={`/post/${post.id}`}
      state={{ from: "/post" }} // ✅ ruta real en tu app
      className="post-card"
    >
      {/* ✅ Bloque imagen grande */}
      <div className="post-card__media">
        {finalImageUrl ? (
          <img
            src={finalImageUrl}
            alt={post.title ?? "Post"}
            className="post-card__img"
            loading="lazy"
          />
        ) : (
          <div className="post-card__imgFallback" />
        )}
      </div>

      <div className="post-content">
        <div className="post-header">
          <div className="post-author">
            {/* ✅ Avatar real */}
            <img
              src={finalAvatarUrl}
              alt={userName}
              className="post-card__avatar"
            />

            <div className="author-info">
              <span className="author-name">{userName}</span>
              <span className="post-date">{formatDate(post.date)}</span>
            </div>
          </div>

          <button
            className={`btn-like ${isLiked ? "liked" : ""}`}
            onClick={handleLike}
            disabled={!isAuthenticated || isLoading}
            style={{ opacity: isLoading ? 0.6 : 1 }}
          >
            <i className={`fa${isLiked ? "s" : "r"} fa-heart`} />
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

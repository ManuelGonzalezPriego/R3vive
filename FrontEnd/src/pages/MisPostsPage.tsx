import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PostCard from "../components/common/PostCard";
import { useAuth } from "../context/AuthContext";
import { PostService } from "../services/postService";
import { OutfitService } from "../services/outfitService";
import { UserService } from "../services/userService";
import type { Post } from "../models/post/post.model";
import PageTitle from "../components/ui/PageTitle";
import CreatePost from "../components/post/CreatePost";
import "../styles/PostPage.css";
import "../styles/GlobalStyles.css";

interface PostWithImage extends Post {
  imageUrl?: string;
  userName?: string;
  userId?: number;
  userAvatarUrl?: string;
}

const API_BASE = "http://localhost:8080";

const processImageUrl = (url?: string): string | undefined => {
  if (!url) return undefined;
  if (url.startsWith("http") || url.startsWith("data:")) return url;
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${API_BASE}${path}`;
};

const MisPostsPage: React.FC = () => {
  const { id: currentUserId } = useAuth();
  const [posts, setPosts] = useState<PostWithImage[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // ✅ Mantengo 'items' para que items.length cuente bien en el título
  const [items, setItems] = useState<Post[]>([]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchMyPosts = async () => {
    if (!currentUserId) {
      setPosts([]);
      setItems([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // 1) Cargar todos los posts y outfits
      const [postsData, outfitsData] = await Promise.all([
        PostService.getAll(),
        OutfitService.getAll(),
      ]);

      // 2) Mapear outfits por id (solo los del usuario)
      const outfitsById = new Map<number, any>();
      for (const o of outfitsData as any[]) {
        if (Number(o?.userId) === Number(currentUserId)) {
          outfitsById.set(Number(o.id), o);
        }
      }

      // 3) Cargar nombre/avatar del usuario una sola vez
      let userName = "Usuario";
      let userAvatarUrl: string | undefined = undefined;
      try {
        const user = await UserService.getOneById(Number(currentUserId));
        userName = (user as any)?.username || "Usuario";
        userAvatarUrl = processImageUrl((user as any)?.avatar);
      } catch {
        // si falla, seguimos igualmente
      }

      // 4) Filtrar posts cuyo outfit pertenece al usuario
      const myPosts: PostWithImage[] = (postsData as Post[])
        .map((post) => {
          const outfit = post.outfitId
            ? outfitsById.get(Number(post.outfitId))
            : undefined;
          if (!outfit) return null;

          const rawImageUrl: string | undefined = outfit?.imageUrls?.[0];
          return {
            ...post,
            imageUrl: processImageUrl(rawImageUrl),
            userName,
            userId: Number(currentUserId),
            userAvatarUrl,
          };
        })
        .filter(Boolean) as PostWithImage[];

      setPosts(myPosts);
      setItems(myPosts as unknown as Post[]);
    } catch (error) {
      console.error("Error cargando mis posts:", error);
      setPosts([]);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  const handlePostCreated = () => {
    fetchMyPosts();
  };

  return (
    <div
      id="view-profile"
      className="container fade-in"
      style={{ marginTop: "20px" }}
    >
      {isCreateModalOpen && (
        <div
          className="modal-overlay"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-modal-btn"
              onClick={() => setIsCreateModalOpen(false)}
            >
              &times;
            </button>
            <CreatePost
              onClose={() => setIsCreateModalOpen(false)}
              onPostCreated={handlePostCreated}
            />
          </div>
        </div>
      )}

      <div style={{ marginBottom: "20px" }}>
        <div
          style={{
            marginBottom: "15px",
            cursor: "pointer",
            color: "var(--text-gray)",
            fontWeight: 600,
          }}
          onClick={() => navigate(-1)}
        >
          <i className="fas fa-arrow-left"></i> Volver
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <PageTitle title={`Mis Posts (${items.length})`} />
          <button
            className="btn-primary"
            onClick={() => setIsCreateModalOpen(true)}
            style={{ borderRadius: "25px" }}
          >
            <i className="fas fa-plus"></i> Crear Post
          </button>
        </div>

        <p style={{ color: "var(--text-gray)", marginTop: "10px" }}>
          Todos los posts que has compartido en la comunidad
        </p>
      </div>

      {loading ? (
        <div
          className="loading-container"
          style={{ textAlign: "center", padding: "50px" }}
        >
          <i
            className="fas fa-spinner fa-spin"
            style={{ fontSize: "40px", color: "var(--primary)" }}
          ></i>
          <p>Cargando tus posts...</p>
        </div>
      ) : posts.length === 0 ? (
        <div
          className="empty-state"
          style={{
            textAlign: "center",
            padding: "60px 20px",
            background: "#f9f9f9",
            borderRadius: "12px",
          }}
        >
          <i
            className="fas fa-images"
            style={{
              fontSize: "50px",
              color: "var(--text-gray)",
              marginBottom: "20px",
            }}
          ></i>
          <h3>No has publicado ningún post</h3>
          <p style={{ marginTop: "10px", color: "#666" }}>
            Comparte tu primer outfit con la comunidad
          </p>
          <button
            className="btn-primary"
            onClick={() => setIsCreateModalOpen(true)}
            style={{ marginTop: "20px" }}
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
              userAvatarUrl={post.userAvatarUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MisPostsPage;

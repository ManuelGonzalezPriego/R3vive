import React, { useEffect, useState, useMemo, useCallback } from "react";
import PostCard from "../components/common/PostCard";
import type { Post } from "../models/post/post.model";
import type { Outfit } from "../models/outfit/outfit.model";
import { PostService } from "../services/postService";
import { OutfitService } from "../services/outfitService";
import { UserService } from "../services/userService";
import { useAuth } from "../context/AuthContext";
import CreatePost from "../components/post/CreatePost";
import "../styles/PostPage.css";
import "../styles/GlobalStyles.css";
import PageTitle from "../components/ui/PageTitle";

interface PostWithImage extends Post {
  imageUrl?: string;
  userName?: string;
  userId?: number;
  userAvatarUrl?: string; // ✅ AÑADIDO
}

const API_BASE = "http://localhost:8080"; // ✅ fuera del componente para no recrearlo

const processImageUrl = (url?: string): string | undefined => {
  if (!url) return undefined;
  if (url.startsWith("http") || url.startsWith("data:")) return url;
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${API_BASE}${path}`;
};

const PostPage: React.FC = () => {
  const { id: currentUserId } = useAuth();
  const [activeFilter, setActiveFilter] = useState("Todo");
  const [showOnlyMyPosts, setShowOnlyMyPosts] = useState(false);
  const [posts, setPosts] = useState<PostWithImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchPostsWithImages = useCallback(async () => {
    try {
      setLoading(true);

      const [postsData, outfitsData] = await Promise.all([
        PostService.getAll(),
        OutfitService.getAll(),
      ]);

      const postsWithDetails: PostWithImage[] = await Promise.all(
        postsData.map(async (post: Post) => {
          const outfit = outfitsData.find(
            (o: Outfit) => o.id === post.outfitId
          );

          let rawImageUrl: string | undefined = undefined;
          let userName = "Usuario";
          let userId: number | undefined = undefined;
          let userAvatarUrl: string | undefined = undefined;

          if (outfit) {
            rawImageUrl = outfit.imageUrls?.[0];
            userId = outfit.userId;

            if (outfit.userId) {
              try {
                const user = await UserService.getOneById(outfit.userId);
                userName = user?.username || "Usuario";
                // ✅ avatar puede venir como "/uploads/..." o "http..."
                userAvatarUrl = processImageUrl((user as any)?.avatar);
              } catch {
                console.warn(`Error usuario ${outfit.userId}`);
              }
            }
          }

          return {
            ...post,
            imageUrl: processImageUrl(rawImageUrl),
            userName,
            userId,
            userAvatarUrl,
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
      result = result.filter((post) => post.userId === currentUserId);
    }

    if (activeFilter === "Recientes") {
      result = [...result].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    } else if (activeFilter === "Populares") {
      result = [...result].sort((a, b) => (b.likes || 0) - (a.likes || 0));
    }

    return result;
  }, [posts, showOnlyMyPosts, currentUserId, activeFilter]);

  // ✅ “Instagram”: recientes arriba (createdAt si existe, si no por id)
  const feedPosts = useMemo(() => {
    return [...filteredPosts].sort((a: any, b: any) => {
      const ta = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tb = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (tb !== ta) return tb - ta;
      return Number(b?.id ?? 0) - Number(a?.id ?? 0);
    });
  }, [filteredPosts]);

  return (
    <div id="view-posts">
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

      <div className="page-header">
        <PageTitle title="Posts de la Comunidad" />

        <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
          <button
            onClick={() => setShowOnlyMyPosts(!showOnlyMyPosts)}
            style={{
              padding: "10px 20px",
              borderRadius: "25px",
              border: showOnlyMyPosts
                ? "2px solid var(--primary)"
                : "2px solid #ddd",
              backgroundColor: showOnlyMyPosts ? "var(--primary)" : "white",
              color: showOnlyMyPosts ? "white" : "#666",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            <i className="fas fa-user"></i>{" "}
            {showOnlyMyPosts ? "Ver Todos" : "Mis Posts"}
          </button>

          <button
            className="btn-primary"
            onClick={() => setIsCreateModalOpen(true)}
            style={{ borderRadius: "25px" }}
          >
            <i className="fas fa-plus"></i> Crear
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <p>Cargando posts...</p>
        </div>
      ) : feedPosts.length === 0 ? (
        <div className="empty-state">
          <h3>No hay posts disponibles</h3>
          <button
            className="btn-primary"
            onClick={() => setIsCreateModalOpen(true)}
          >
            Crear Post
          </button>
        </div>
      ) : (
        <div className="posts-feed">
          {feedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              imageUrl={post.imageUrl}
              userName={post.userName}
              userAvatarUrl={post.userAvatarUrl} // ✅ ahora sí llega
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PostPage;

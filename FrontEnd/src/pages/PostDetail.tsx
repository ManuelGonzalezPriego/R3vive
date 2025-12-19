import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { Post } from "../models/post/post.model";
import type { Outfit, TagDTO } from "../models/outfit/outfit.model";
import { PostService } from "../services/postService";
import { OutfitService } from "../services/outfitService";
import { UserService } from "../services/userService";
import { LikeService } from "../services/likeService";
import { useAuth } from "../context/AuthContext";
import "../styles/PostDetail.css";
import { GarmentService } from "../services/garmentService";

const PostDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { id: userId, isAuthenticated } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [outfit, setOutfit] = useState<Outfit | null>(null);

  const [authorName, setAuthorName] = useState("Usuario");
  const [authorAvatarUrl, setAuthorAvatarUrl] = useState<string | undefined>(
    undefined
  );

  const [tags, setTags] = useState<TagDTO[]>([]);
  const [outfitGarments, setOutfitGarments] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [isLoadingLike, setIsLoadingLike] = useState(false);

  const API_BASE = "http://localhost:8080";

  const processImageUrl = (url?: string): string | undefined => {
    if (!url) return undefined;
    if (url.startsWith("http") || url.startsWith("data:")) return url;
    const path = url.startsWith("/") ? url : `/${url}`;
    return `${API_BASE}${path}`;
  };

  const resolveGarmentImage = (g: any) => {
    const raw = g?.imageUrls?.[0] ?? g?.imageUrl ?? g?.image ?? null;
    return processImageUrl(raw ?? undefined);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  useEffect(() => {
    const fetchAll = async () => {
      if (!id) return;

      try {
        setLoading(true);

        const postId = Number(id);
        const data = await PostService.getOneById(postId);
        setPost(data);

        // --- OUTFIT + TAGS + PRENDAS ---
        let outfitData: Outfit | null = null;
        let outfitTags: TagDTO[] = [];
        let garmentIds: number[] = [];
        let garments: any[] = [];

        if (data?.outfitId) {
          try {
            outfitData = await OutfitService.getOneById(Number(data.outfitId));
            setOutfit(outfitData);

            // 1) Tags (servidor o localStorage como en OutfitDetailPage)
            const serverTags = Array.isArray((outfitData as any)?.tags)
              ? ((outfitData as any).tags as TagDTO[])
              : [];

            const localTagsMap = JSON.parse(
              localStorage.getItem("outfitTags") || "{}"
            );
            const localTags = Array.isArray(
              localTagsMap?.[String(outfitData.id)]
            )
              ? (localTagsMap[String(outfitData.id)] as TagDTO[])
              : [];

            outfitTags = serverTags.length > 0 ? serverTags : localTags;
            setTags(outfitTags);

            // 2) garmentIds (prioriza garmentIds; si no, deriva de tags)
            const fromGarmentIds = Array.isArray(
              (outfitData as any)?.garmentIds
            )
              ? ((outfitData as any).garmentIds as any[]).map((n) => Number(n))
              : [];

            const fromTags = Array.isArray(outfitTags)
              ? outfitTags
                  .map((t) => Number((t as any).garmentId))
                  .filter(Boolean)
              : [];

            garmentIds = Array.from(
              new Set([...fromGarmentIds, ...fromTags])
            ).filter((n) => Number.isFinite(n));

            // 3) Cargar prendas: merge API + localStorage
            let apiGarments: any[] = [];
            try {
              apiGarments = await GarmentService.getAll();
            } catch {
              apiGarments = [];
            }
            const localWardrobe = JSON.parse(
              localStorage.getItem("userWardrobe") || "[]"
            ) as any[];

            const merged = [...apiGarments, ...localWardrobe];
            const map = new Map<string, any>();
            merged.forEach((g) => map.set(String(g.id), g));
            const wardrobe = Array.from(map.values());

            const idSet = new Set(garmentIds.map(Number));
            garments = wardrobe.filter((g) => idSet.has(Number(g.id)));

            // normaliza urls
            garments = garments.map((g) => ({
              ...g,
              imageUrl: resolveGarmentImage(g),
            }));

            setOutfitGarments(garments);
          } catch (e) {
            setOutfit(null);
            setTags([]);
            setOutfitGarments([]);
          }
        } else {
          setOutfit(null);
          setTags([]);
          setOutfitGarments([]);
        }

        // --- AUTOR (del outfit) ---
        if (outfitData?.userId) {
          try {
            const user = await UserService.getOneById(
              Number(outfitData.userId)
            );
            setAuthorName(user?.username || "Usuario");
            const rawAvatar = (user as any)?.avatar as string | undefined;
            setAuthorAvatarUrl(processImageUrl(rawAvatar));
          } catch {
            setAuthorName("Usuario");
            setAuthorAvatarUrl(undefined);
          }
        } else {
          setAuthorName("Usuario");
          setAuthorAvatarUrl(undefined);
        }

        // --- LIKES ---
        if (isAuthenticated && userId) {
          try {
            const userLike = await LikeService.getLikesInPost(userId, postId);
            setIsLiked(userLike?.liked || false);

            const totalLikes = await LikeService.getNumberLikes(postId);
            setLikes(totalLikes);
          } catch {
            setLikes((data as any).likes || 0);
          }
        } else {
          setLikes((data as any).likes || 0);
        }
      } catch (error) {
        console.error("Error cargando post:", error);
        setPost(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [id, userId, isAuthenticated]);

  const handleLike = async () => {
    if (!isAuthenticated || !userId || !post?.id || isLoadingLike) return;

    setIsLoadingLike(true);
    try {
      await LikeService.create(userId, post.id);

      const newIsLiked = !isLiked;
      setIsLiked(newIsLiked);
      setLikes((prev) => (newIsLiked ? prev + 1 : prev - 1));
    } catch (error) {
      console.error("Error al dar like:", error);
    } finally {
      setIsLoadingLike(false);
    }
  };

  const outfitImg = useMemo(() => {
    const raw = (outfit as any)?.imageUrls?.[0] as string | undefined;
    return processImageUrl(raw);
  }, [outfit]);

  // ✅ Dedup prendas por ID (evita repetidos)
  const uniqueOutfitGarments = useMemo(() => {
    const map = new Map<string, any>();
    (outfitGarments || []).forEach((g) => {
      const key = String(g?.id);
      if (!map.has(key)) map.set(key, g);
    });
    return Array.from(map.values());
  }, [outfitGarments]);

  // ✅ garment map para tooltips de tags
  const garmentById = useMemo(() => {
    const m = new Map<number, any>();
    uniqueOutfitGarments.forEach((g) => m.set(Number(g.id), g));
    return m;
  }, [uniqueOutfitGarments]);

  const toPercent = (v: any) => {
    const n = typeof v === "number" ? v : Number(v);
    if (!Number.isFinite(n)) return 0;
    return n <= 1 ? n * 100 : n; // soporta 0..1 o 0..100
  };

  const garmentsCount = useMemo(() => {
    if (uniqueOutfitGarments.length > 0) return uniqueOutfitGarments.length;

    const ids = Array.isArray((outfit as any)?.garmentIds)
      ? ((outfit as any).garmentIds as any[]).length
      : 0;
    if (ids > 0) return ids;

    const uniq = new Set(
      (tags || []).map((t) => Number((t as any).garmentId)).filter(Boolean)
    );
    return uniq.size;
  }, [uniqueOutfitGarments.length, outfit, tags]);

  if (loading) {
    return (
      <div className="loading-container">
        <i
          className="fas fa-spinner fa-spin"
          style={{ fontSize: "40px", color: "var(--primary)" }}
        ></i>
        <p>Cargando post...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div
        className="detail-container"
        style={{ textAlign: "center", padding: "50px" }}
      >
        <i
          className="fas fa-exclamation-triangle"
          style={{ fontSize: "30px", color: "var(--accent)" }}
        ></i>
        <h2>Post no encontrado</h2>
        <p style={{ marginTop: "10px" }}>El post que buscas no existe.</p>
        <button
          className="btn-primary"
          onClick={() => navigate("/post")}
          style={{ marginTop: "20px", maxWidth: "200px" }}
        >
          Volver a Posts
        </button>
      </div>
    );
  }

  return (
    <div id="view-post-detail">
      <div
        style={{
          marginBottom: "15px",
          cursor: "pointer",
          color: "var(--text-gray)",
          fontWeight: 600,
        }}
        onClick={() => navigate("/post")}
      >
        <i className="fas fa-arrow-left"></i> Volver
      </div>

      <div className="post-detail-container">
        {/* Columna Izquierda: Imagen del Outfit + tags como puntos */}
        <div className="post-detail-image">
          <div className="post-detail-image-wrapper">
            {outfitImg ? (
              <img
                src={outfitImg}
                alt={(post as any).title}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div className="outfit-preview">
                <i
                  className="fas fa-tshirt"
                  style={{ fontSize: "60px", color: "white" }}
                ></i>
                <p>Vista del Outfit</p>
              </div>
            )}

            {tags?.map((t: any, idx: number) => {
              const gid = Number(t.garmentId);
              const g = garmentById.get(gid);
              const label = g?.name || (gid ? `Prenda #${gid}` : "Prenda");
              const left = `${toPercent(t.x)}%`;
              const top = `${toPercent(t.y)}%`;

              return (
                <button
                  key={`${gid}-${idx}`}
                  type="button"
                  className="tag-dot"
                  style={{ left, top }}
                  title={label}
                  aria-label={label}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="tag-dot__tooltip">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Columna Derecha: Información */}
        <div className="post-detail-info">
          {/* Autor */}
          <div className="author-section">
            <div className="avatar-large">
              {authorAvatarUrl ? (
                <img
                  className="avatar-large-img"
                  src={authorAvatarUrl}
                  alt={authorName}
                />
              ) : (
                <i className="fas fa-user"></i>
              )}
            </div>

            <div>
              <div className="author-name-large">{authorName}</div>
              <div className="author-date">
                {formatDate((post as any).date)}
              </div>
            </div>
          </div>

          {/* Título y Descripción */}
          <h1 className="post-detail-title">{(post as any).title}</h1>
          {(post as any).description && (
            <p className="post-detail-description">
              {(post as any).description}
            </p>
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
              className={`btn-like-large ${isLiked ? "liked" : ""}`}
              onClick={handleLike}
              disabled={!isAuthenticated || isLoadingLike}
              style={{ opacity: isLoadingLike ? 0.6 : 1 }}
            >
              <i className={`fa${isLiked ? "s" : "r"} fa-heart`}></i>
              {isLiked ? "Te gusta" : "Me gusta"}
            </button>

            {(post as any).outfitId && (
              <button
                className="btn-secondary"
                onClick={() =>
                  navigate(`/outfit/${(post as any).outfitId}`, {
                    state: { from: `/post/${(post as any).id}` },
                  })
                }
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
              {outfit ? (
                <>
                  <div className="detail-item">
                    <i className="fas fa-tag"></i>
                    <span>
                      {(outfit as any).name ||
                        `Outfit #${(post as any).outfitId}`}
                    </span>
                  </div>

                  <div className="detail-item">
                    <i className="fas fa-tshirt"></i>
                    <span>{garmentsCount} prendas</span>
                  </div>
                </>
              ) : (
                <div className="detail-item">
                  <i className="fas fa-tag"></i>
                  <span>Outfit #{(post as any).outfitId}</span>
                </div>
              )}
            </div>

            {/* ✅ SOLO lista abajo (sin texto repetido arriba) */}
            {uniqueOutfitGarments.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <p>{"  "}</p>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    maxHeight: 220,
                    overflow: "auto",
                  }}
                >
                  {uniqueOutfitGarments.map((g) => (
                    <div
                      key={g.id}
                      style={{ display: "flex", gap: 10, alignItems: "center" }}
                    >
                      {g.imageUrl ? (
                        <img
                          src={g.imageUrl}
                          alt={g.name || "prenda"}
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 10,
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 10,
                            background: "rgba(0,0,0,0.06)",
                          }}
                        />
                      )}

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontWeight: 900,
                            fontSize: 12,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {g.name || `Prenda #${g.id}`}
                        </div>
                        {g.size ? (
                          <div
                            style={{ fontSize: 12, color: "var(--text-gray)" }}
                          >
                            Talla: {g.size}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetail;

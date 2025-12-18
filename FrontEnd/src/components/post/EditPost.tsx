import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PostService } from "../../services/postService";
import { OutfitService } from "../../services/outfitService";
import { useAuth } from "../../context/AuthContext";
import "../styles/PostPage.css";
import { useToast } from "../../context/ToastContext";
import ConfirmModal from "../../components/ui/ConfirmModal";

const EditPost: React.FC = () => {
  const { id } = useParams<{ id: string }>(); // Obtener ID de la URL
  const navigate = useNavigate();
  const { id: currentUserId } = useAuth();
  const { push } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedOutfitId, setSelectedOutfitId] = useState<number | undefined>(
    undefined
  );
  const [originalDate, setOriginalDate] = useState("");
  const [likes, setLikes] = useState(0);

  const [loading, setLoading] = useState(true);
  const [myOutfits, setMyOutfits] = useState<any[]>([]);
  const [error, setError] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (!id) return;
      try {
        setLoading(true);

        // 1. Cargar el Post a editar
        const post = await PostService.getOneById(Number(id));
        setTitle(post.title);
        setDescription(post.description || "");
        setSelectedOutfitId(post.outfitId);
        setOriginalDate(post.date);
        setLikes(post.likes || 0);

        // 2. Cargar Outfits para permitir cambiarlo (opcional)
        const allOutfits = await OutfitService.getAll();
        const userOutfits = allOutfits.filter(
          (o: any) => o.userId === currentUserId
        );
        setMyOutfits(userOutfits);
      } catch (err) {
        console.error("Error cargando datos", err);
        setError("No se pudo cargar el post.");
        push({ type: "error", message: "No se pudo cargar el post." });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, currentUserId]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    try {
      await PostService.update(Number(id), {
        title,
        description,
        outfitId: selectedOutfitId,
        date: originalDate,
        likes: likes,
      });
      push({ type: "success", message: "Post actualizado." });
      navigate("/posts");
    } catch (err) {
      console.error(err);
      setError("Error al actualizar el post.");
      push({ type: "error", message: "Error al actualizar el post." });
    }
  };

  const handleDelete = async () => {
    setShowDeleteConfirm(true); // ✅ sin window.confirm
  };

  const confirmDelete = async () => {
    if (!id) return;

    try {
      setDeleting(true);
      await PostService.DeleteById(Number(id));
      push({ type: "success", message: "Post eliminado." });
      navigate("/posts");
    } catch (err) {
      setError("No se pudo eliminar el post");
      push({ type: "error", message: "No se pudo eliminar el post." });
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (loading) return <div>Cargando...</div>;

  return (
    <div
      className="edit-post-container"
      style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}
    >
      <div
        className="page-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h2>Editar Post</h2>
          <p className="subtitle">Actualiza la información de tu publicación</p>
        </div>
        <button
          onClick={handleDelete}
          style={{
            backgroundColor: "#ff4444",
            color: "white",
            border: "none",
            padding: "8px 15px",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          <i className="fas fa-trash"></i> Eliminar
        </button>
      </div>

      {error && <div style={{ color: "red" }}>{error}</div>}

      <form onSubmit={handleUpdate}>
        {/* Visualizador del Outfit Seleccionado */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ fontWeight: "bold" }}>Outfit Asociado:</label>
          <div
            style={{
              marginTop: "10px",
              display: "flex",
              gap: "10px",
              overflowX: "auto",
            }}
          >
            {myOutfits.map((outfit) => (
              <div
                key={outfit.id}
                onClick={() => setSelectedOutfitId(outfit.id)}
                style={{
                  border:
                    selectedOutfitId === outfit.id
                      ? "3px solid var(--primary)"
                      : "1px solid #eee",
                  borderRadius: "8px",
                  cursor: "pointer",
                  opacity: selectedOutfitId === outfit.id ? 1 : 0.5,
                }}
              >
                <img
                  src={outfit.imageUrls?.[0]}
                  alt="outfit"
                  style={{
                    width: "80px",
                    height: "80px",
                    objectFit: "cover",
                    borderRadius: "5px",
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Título</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-control"
            style={{ width: "100%", padding: "10px", marginBottom: "15px" }}
          />
        </div>

        <div className="form-group">
          <label>Descripción</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="form-control"
            style={{ width: "100%", padding: "10px", marginBottom: "20px" }}
          />
        </div>

        <button
          type="submit"
          className="btn-primary"
          style={{
            padding: "10px 20px",
            backgroundColor: "var(--primary)",
            color: "white",
            border: "none",
            borderRadius: "5px",
          }}
        >
          Guardar Cambios
        </button>
      </form>

      {/* ✅ Confirmación sin alert/confirm del navegador */}
      <ConfirmModal
        open={showDeleteConfirm}
        title="¿Estás seguro de que quieres eliminar este post?"
        description="Esta acción no se puede deshacer."
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        loading={deleting}
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default EditPost;

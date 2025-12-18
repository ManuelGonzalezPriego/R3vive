import React, { useEffect, useState } from "react";
import ProductCard from "../components/common/ProductCard";
import { useAuth } from "../context/AuthContext";
import { GarmentService } from "../services/garmentService";
import AddGarmentToWardrobeForm from "../components/garment/AddGarmentToWardrobeForm";
import "../components/garment/garmentModal.css";
import PageTitle from "../components/ui/PageTitle";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import ConfirmModal from "../components/ui/ConfirmModal";

type AnyGarment = any & { __source?: "local" | "api" };

const UserWardrobe: React.FC = () => {
  const { id } = useAuth();
  const [items, setItems] = useState<AnyGarment[]>([]);
  const navigate = useNavigate();

  const belongsToMe = (g: any, userId: number) => {
    const uid = g?.userId ?? g?.user?.id ?? g?.ownerId ?? g?.user?.userId;

    if (uid == null) return false;
    return Number(uid) === Number(userId);
  };

  const { push } = useToast();
  const [garmentToDelete, setGarmentToDelete] = useState<AnyGarment | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const [showAddGarmentForm, setShowAddGarmentForm] = useState(false);

  const loadWardrobe = async () => {
    if (!id) {
      setItems([]);
      return;
    }

    // 1) LOCALSTORAGE
    const saved = JSON.parse(
      localStorage.getItem("userWardrobe") || "[]"
    ) as any[];

    // Migración: prendas antiguas sin userId -> usuario actual
    let changed = false;
    const normalizedLocal = saved.map((g) => {
      const uid = g?.userId ?? g?.user?.id ?? g?.ownerId;
      if (uid == null) {
        changed = true;
        return { ...g, userId: id };
      }
      return g;
    });

    if (changed) {
      localStorage.setItem("userWardrobe", JSON.stringify(normalizedLocal));
    }

    const localMine: AnyGarment[] = normalizedLocal
      .filter((g) => belongsToMe(g, id))
      .map((g) => ({ ...g, __source: "local" }));

    // 2) BACKEND
    let apiMine: AnyGarment[] = [];
    try {
      const all = await GarmentService.getAll();
      apiMine = (all as any[])
        .filter((g) => belongsToMe(g, id))
        .map((g) => ({ ...g, __source: "api" }));
    } catch {
      // si falla el backend, al menos mostramos local
      apiMine = [];
    }

    // 3) Merge + dedupe (por id)
    const map = new Map<string, AnyGarment>();
    for (const g of [...apiMine, ...localMine]) {
      const key = String(g.id);
      if (!map.has(key)) map.set(key, g);
    }

    setItems(Array.from(map.values()));
  };

  useEffect(() => {
    if (!showAddGarmentForm) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showAddGarmentForm]);

  useEffect(() => {
    loadWardrobe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleDeleteGarment = async (garment: AnyGarment) => {
    if (!id) return;
    setGarmentToDelete(garment); // ✅ abre modal de confirmación (sin alert/confirm)
  };

  const confirmDeleteGarment = async () => {
    if (!id || !garmentToDelete) return;

    const garment = garmentToDelete;
    setDeleting(true);

    // 1) Borrar de localStorage si existe
    const saved = JSON.parse(
      localStorage.getItem("userWardrobe") || "[]"
    ) as any[];
    const updated = saved.filter(
      (g) => !(g.id === garment.id && Number(g.userId) === Number(id))
    );
    localStorage.setItem("userWardrobe", JSON.stringify(updated));

    // 2) Si viene del backend, borrar en backend
    if (garment.__source === "api") {
      try {
        await GarmentService.DeleteById(Number(garment.id));
      } catch (e) {
        push({
          type: "error",
          message:
            "No se pudo borrar en el servidor (¿sesión caducada o prenda asociada a un outfit?).",
        });
      }
    }

    await loadWardrobe();

    setDeleting(false);
    setGarmentToDelete(null);

    push({ type: "success", message: "Prenda eliminada." });
  };

  return (
    <div id="view-wardrobe" className="fade-in">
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
        <PageTitle title={`Mi Armario (${items.length})`} />

        <button
          type="button"
          className="btn-primary"
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            border: "none",
            fontWeight: 700,
            cursor: "pointer",
          }}
          onClick={() => setShowAddGarmentForm((v) => !v)}
        >
          Añade más ropa a tu armario
        </button>
      </div>

      <p style={{ marginBottom: "20px", color: "var(--text-gray)" }}>
        Aquí están todas tus prendas subidas hasta la fecha.
      </p>

      {showAddGarmentForm && (
        <div
          className="garment-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowAddGarmentForm(false);
          }}
        >
          <div className="garment-modal-dialog">
            <div className="garment-modal-scroll">
              <AddGarmentToWardrobeForm
                onClose={() => setShowAddGarmentForm(false)}
                onCreated={() => {
                  setShowAddGarmentForm(false);
                  loadWardrobe();
                }}
              />
            </div>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px", color: "#b2bec3" }}>
          <p>No tienes prendas en tu armario todavía.</p>
        </div>
      ) : (
        <div className="grid">
          {items.map((item: AnyGarment, idx: number) => (
            <div key={item.id || idx} style={{ position: "relative" }}>
              <ProductCard product={item} hideFavorite={true} />

              <button
                type="button"
                aria-label="Eliminar prenda"
                title="Eliminar prenda"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleDeleteGarment(item);
                }}
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  background: "#ff7675",
                  color: "white",
                  border: "none",
                  borderRadius: "50%",
                  width: "30px",
                  height: "30px",
                  cursor: "pointer",
                  boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 5000,
                  pointerEvents: "auto",
                }}
              >
                <i
                  className="fas fa-trash-alt"
                  style={{ fontSize: "14px" }}
                  aria-hidden="true"
                ></i>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ✅ Confirmación sin window.confirm */}
      <ConfirmModal
        open={!!garmentToDelete}
        title="¿Eliminar prenda?"
        description="Esta acción no se puede deshacer."
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        loading={deleting}
        onCancel={() => setGarmentToDelete(null)}
        onConfirm={confirmDeleteGarment}
      />
    </div>
  );
};

export default UserWardrobe;

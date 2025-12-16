import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

// Interfaz para definir la estructura de una etiqueta (prenda)
interface Tag {
  id: number;
  x: number;
  y: number;
  garment: string;
  brand: string;
  size: string;
  price: string;
  condition: string;
}

const UploadOutfitPage: React.FC = () => {
  const { isAuthenticated, id } = useAuth(); // ✅ AÑADIDO id
  const navigate = useNavigate();
  // Idealmente esto debería verificar el rol, pero lo dejamos pasar por ahora
  const isUserAllowed = isAuthenticated || true;

  const [tags, setTags] = useState<Tag[]>([]);
  const [tempTag, setTempTag] = useState<Partial<Tag> | null>(null);

  // Maneja el clic en la imagen para iniciar una nueva etiqueta
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Si ya estamos editando una o hay 10, no hacemos nada
    if (tempTag || tags.length >= 10) return;

    const rect = e.currentTarget.getBoundingClientRect();
    // Calcular porcentajes relativos para que funcione responsive
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    // Valores por defecto al crear
    setTempTag({
      x,
      y,
      garment: "",
      brand: "",
      size: "",
      price: "",
      condition: "Usado",
    });
  };

  // Guarda la etiqueta temporal en la lista definitiva
  const handleSaveTag = () => {
    // Validación simple: prenda, marca, talla y precio obligatorios
    if (
      tempTag &&
      tempTag.garment &&
      tempTag.price &&
      tempTag.brand &&
      tempTag.size
    ) {
      setTags([...tags, { ...tempTag, id: Date.now() } as Tag]);
      setTempTag(null);
    } else {
      alert(
        "Por favor, rellena los campos obligatorios (Prenda, Marca, Talla, Precio)."
      );
    }
  };

  // Nueva función para eliminar una etiqueta específica
  const handleDeleteTag = (idToDelete: number) => {
    setTags(tags.filter((tag) => tag.id !== idToDelete));
  };

  // Maneja la publicación final del outfit
  const handlePublish = () => {
    // ✅ coherente con el filtrado por usuario: si no hay id, no guardamos nada “huérfano”
    if (!id) {
      navigate("/login");
      return;
    }

    const timestamp = Date.now();

    // 1. Crear el objeto del Outfit principal
    const newOutfit = {
      id: timestamp,
      userId: id, // ✅ NUEVO
      name: `Outfit ${tags.length} prendas`,
      // Sumar precios de las prendas
      price: tags.reduce((sum, tag) => sum + (parseFloat(tag.price) || 0), 0),
      image: "", // Aquí iría la URL de la imagen subida en un caso real
      isPlaceholder: true,
      tags: tags,
    };

    // Guardar outfit en localStorage
    const currentOutfits = JSON.parse(
      localStorage.getItem("userOutfits") || "[]"
    );
    localStorage.setItem(
      "userOutfits",
      JSON.stringify([...currentOutfits, newOutfit])
    );

    // 2. Convertir etiquetas en prendas individuales para el armario
    const newGarments = tags.map((tag, index) => ({
      id: timestamp + index,
      userId: id, // ✅ NUEVO
      name: `${tag.garment} ${tag.brand}`,
      price: parseFloat(tag.price),
      image: "",
      isPlaceholder: true,
      size: tag.size,
      brand: tag.brand,
      type: tag.garment,
    }));

    // Guardar prendas en localStorage
    const currentWardrobe = JSON.parse(
      localStorage.getItem("userWardrobe") || "[]"
    );
    localStorage.setItem(
      "userWardrobe",
      JSON.stringify([...newGarments, ...currentWardrobe])
    );

    // Redirigir al feed tras publicar
    navigate("/outfits");
  };

  if (!isUserAllowed) return <div className="container">Cargando...</div>;

  return (
    <div className="container fade-in" style={{ marginTop: "20px" }}>
      <h2>Añade tu Outfit</h2>
      <div className="upload-layout">
        {/* --- ZONA IZQUIERDA: IMAGEN --- */}
        <div className="image-area" onClick={handleImageClick}>
          {/* Puntos guardados */}
          {tags.map((tag) => (
            <div
              key={tag.id}
              className="tag-point"
              style={{ left: `${tag.x}%`, top: `${tag.y}%` }}
            >
              {/* Tooltip simple al pasar el ratón */}
              <span className="tooltip">
                {tag.garment} ({tag.size}) - {tag.price}€
              </span>
            </div>
          ))}
          {/* Punto temporal que se está editando */}
          {tempTag && (
            <div
              className="tag-point active"
              style={{ left: `${tempTag.x}%`, top: `${tempTag.y}%` }}
            />
          )}
        </div>

        {/* --- ZONA DERECHA: FORMULARIO Y LISTA --- */}
        <div className="form-area">
          {tempTag ? (
            /* ESTADO 1: Formulario de edición activo */
            <div className="tag-form-card fade-in">
              <h3>Nueva Prenda</h3>

              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: 500,
                }}
              >
                Prenda*
              </label>
              <input
                type="text"
                className="auth-input"
                placeholder="Ej: Camisa, Falda..."
                autoFocus
                value={tempTag.garment}
                onChange={(e) =>
                  setTempTag({ ...tempTag, garment: e.target.value })
                }
              />

              <div style={{ display: "flex", gap: "10px" }}>
                <div style={{ flex: 1 }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "5px",
                      fontWeight: 500,
                    }}
                  >
                    Marca*
                  </label>
                  <input
                    type="text"
                    className="auth-input"
                    placeholder="Ej: Zara"
                    value={tempTag.brand}
                    onChange={(e) =>
                      setTempTag({ ...tempTag, brand: e.target.value })
                    }
                  />
                </div>
                <div style={{ width: "100px" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "5px",
                      fontWeight: 500,
                    }}
                  >
                    Talla*
                  </label>
                  <input
                    type="text"
                    className="auth-input"
                    placeholder="M/38"
                    value={tempTag.size}
                    onChange={(e) =>
                      setTempTag({ ...tempTag, size: e.target.value })
                    }
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <div style={{ flex: 1 }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "5px",
                      fontWeight: 500,
                    }}
                  >
                    Precio* (€)
                  </label>
                  <input
                    type="number"
                    className="auth-input"
                    placeholder="0.00"
                    value={tempTag.price}
                    onChange={(e) =>
                      setTempTag({ ...tempTag, price: e.target.value })
                    }
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "5px",
                      fontWeight: 500,
                    }}
                  >
                    Estado*
                  </label>
                  <select
                    className="auth-input"
                    aria-label="Estado"
                    value={tempTag.condition}
                    onChange={(e) =>
                      setTempTag({ ...tempTag, condition: e.target.value })
                    }
                  >
                    <option value="Nuevo">Nuevo</option>
                    <option value="Usado">Usado</option>
                    <option value="Muy usado">Muy usado</option>
                  </select>
                </div>
              </div>

              <div className="btn-action-group" style={{ marginTop: "20px" }}>
                <button
                  className="btn-primary"
                  style={{ flex: 1 }}
                  onClick={handleSaveTag}
                >
                  Guardar Prenda
                </button>
                <button
                  className="btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setTempTag(null)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            /* ESTADO 2: Lista de prendas guardadas */
            <div className="fade-in">
              <h3>Prendas Añadidas ({tags.length})</h3>

              {tags.length === 0 ? (
                <p style={{ color: "var(--text-gray)", marginTop: "20px" }}>
                  Haz clic en la imagen para empezar a etiquetar prendas.
                </p>
              ) : (
                <div
                  style={{
                    marginTop: "15px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {tags.map((tag) => (
                    <div
                      key={tag.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "12px",
                        background: "var(--white)",
                        borderRadius: "8px",
                        border: "1px solid var(--border)",
                        boxShadow: "sm",
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div
                          style={{ fontWeight: 600, color: "var(--primary)" }}
                        >
                          {tag.garment}
                        </div>
                        <div
                          style={{
                            fontSize: "0.9rem",
                            color: "var(--text-gray)",
                          }}
                        >
                          {tag.brand} · Talla {tag.size} · {tag.condition}
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, marginRight: "15px" }}>
                        {parseFloat(tag.price).toFixed(2)} €
                      </div>
                      <button
                        onClick={() => handleDeleteTag(tag.id)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#ff7675",
                          cursor: "pointer",
                          padding: "5px",
                        }}
                        title="Eliminar prenda"
                      >
                        <i className="fas -alt"></i>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Mensaje sutil debajo de la lista */}
              {tags.length > 0 && tags.length < 10 && (
                <p
                  style={{
                    textAlign: "center",
                    color: "#b2bec3",
                    fontSize: "0.9rem",
                    margin: "20px 0",
                    fontStyle: "italic",
                  }}
                >
                  <i
                    className="fas fa-hand-pointer"
                    style={{ marginRight: "5px" }}
                  ></i>
                  Pulsa en otro punto para añadir nueva prenda.
                </p>
              )}

              {tags.length > 0 && (
                <button
                  className="btn-primary"
                  style={{ marginTop: "10px", width: "100%", padding: "15px" }}
                  onClick={handlePublish}
                >
                  Publicar Outfit Completo
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadOutfitPage;

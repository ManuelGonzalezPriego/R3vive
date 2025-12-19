import React, { useState } from "react";
import proximamenteImg from "/src/assets/proximamente.png"; // ✅ imagen "próximamente" (Vite)

interface ImageTaggingProps {
  imageUrl: string;
}

type Condition = "nuevo" | "seminuevo" | "usado" | "muy usado";

interface Tag {
  id: number;
  x: number;
  y: number;
  name: string;
  brand: string;
  condition: Condition;
  price: number | null;
  isExchangeable: boolean;
}

const ImageTagging: React.FC<ImageTaggingProps> = ({ imageUrl }) => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [activeTagId, setActiveTagId] = useState<number | null>(null);
  const [nextTagId, setNextTagId] = useState(1);

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

    const newTag: Tag = {
      id: nextTagId,
      x: xPercent,
      y: yPercent,
      name: "",
      brand: "",
      condition: "seminuevo",
      price: null,
      isExchangeable: false,
    };

    setTags([...tags, newTag]);
    setActiveTagId(nextTagId);
    setNextTagId(nextTagId + 1);
  };

  const handleTagChange = (id: number, field: keyof Tag, value: any) => {
    setTags(
      tags.map((tag) => (tag.id === id ? { ...tag, [field]: value } : tag))
    );
  };

  const TagForm: React.FC<{ tag: Tag }> = ({ tag }) => (
    <div
      className="tag-form"
      style={{
        padding: "15px",
        border: "1px solid var(--border-light)",
        borderRadius: "var(--radius)",
        marginTop: "15px",
      }}
    >
      <h4>Prenda #{tag.id}</h4>

      <input
        type="text"
        placeholder="Nombre de la prenda"
        value={tag.name}
        onChange={(e) => handleTagChange(tag.id, "name", e.target.value)}
      />
      <input
        type="text"
        placeholder="Marca"
        value={tag.brand}
        onChange={(e) => handleTagChange(tag.id, "brand", e.target.value)}
      />

      <select
        value={tag.condition}
        onChange={(e) =>
          handleTagChange(tag.id, "condition", e.target.value as Condition)
        }
      >
        <option value="nuevo">Uso: Nuevo</option>
        <option value="seminuevo">Uso: Seminuevo</option>
        <option value="usado">Uso: Usado</option>
        <option value="muy usado">Uso: Muy Usado</option>
      </select>

      {/* Opción VENDER */}
      <label
        style={{ display: "block", marginTop: "10px", fontWeight: "bold" }}
      >
        <input
          type="checkbox"
          checked={tag.price !== null}
          onChange={(e) =>
            handleTagChange(tag.id, "price", e.target.checked ? 0 : null)
          }
        />{" "}
        Vender / Precio
      </label>
      {tag.price !== null && (
        <input
          type="number"
          placeholder="Precio (€)"
          value={tag.price === 0 ? "" : tag.price || ""}
          onChange={(e) =>
            handleTagChange(tag.id, "price", parseFloat(e.target.value) || 0)
          }
        />
      )}

      {/* Opción INTERCAMBIO */}
      <label
        style={{ display: "block", marginTop: "10px", fontWeight: "bold" }}
      >
        <input
          type="checkbox"
          checked={tag.isExchangeable}
          onChange={(e) =>
            handleTagChange(tag.id, "isExchangeable", e.target.checked)
          }
        />{" "}
        Intercambiar
      </label>

      {/* ✅ Despliegue "Próximamente" con animación justo debajo */}
      <div
        style={{
          overflow: "hidden",
          maxHeight: tag.isExchangeable ? 260 : 0,
          opacity: tag.isExchangeable ? 1 : 0,
          transform: tag.isExchangeable ? "translateY(0)" : "translateY(-6px)",
          transition:
            "max-height 320ms ease, opacity 260ms ease, transform 260ms ease",
          marginTop: tag.isExchangeable ? 10 : 0,
        }}
        aria-hidden={!tag.isExchangeable}
      >
        <img
          src={proximamenteImg}
          alt="Funcionalidad de intercambio disponible próximamente"
          style={{
            width: "100%",
            maxWidth: 360,
            borderRadius: 14,
            display: "block",
          }}
        />
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", gap: "30px", flexWrap: "wrap" }}>
      {/* Contenedor de la Imagen */}
      <div
        className="image-tagging-area"
        onClick={handleImageClick}
        style={{
          position: "relative",
          width: "min(100%, 500px)",
          height: "500px",
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          cursor: "crosshair",
          borderRadius: "var(--radius)",
        }}
      >
        {tags.map((tag) => (
          <div
            key={tag.id}
            onClick={(e) => {
              e.stopPropagation();
              setActiveTagId(tag.id);
            }}
            style={{
              position: "absolute",
              left: `${tag.x}%`,
              top: `${tag.y}%`,
              width: "15px",
              height: "15px",
              borderRadius: "50%",
              background: tag.id === activeTagId ? "red" : "var(--primary)",
              border: "2px solid white",
              transform: "translate(-50%, -50%)",
              cursor: "pointer",
            }}
          ></div>
        ))}
      </div>

      {/* Formulario de Tags */}
      <div className="tag-details" style={{ width: "min(100%, 350px)" }}>
        {tags.map(
          (tag) => tag.id === activeTagId && <TagForm key={tag.id} tag={tag} />
        )}

        {tags.length > 0 && activeTagId === null && (
          <p>Haz click en un punto para editarlo.</p>
        )}
        {tags.length === 0 && (
          <p>Haz click en la imagen para añadir tu primera prenda.</p>
        )}

        {tags.length > 0 && (
          <button className="btn-primary" style={{ marginTop: "20px" }}>
            Guardar Outfit y Tags
          </button>
        )}
      </div>
    </div>
  );
};

export default ImageTagging;

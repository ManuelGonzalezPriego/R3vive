import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { OutfitService } from "../services/outfitService";
import { GarmentService } from "../services/garmentService";
import type { Outfit, CreateOutfitDTO } from "../models/outfit/outfit.model";

// --- Tipos para los puntitos ---
type Tag = { id: number; x: number | null; y: number | null; garmentId: number };

// --- Helpers de Imagen ---
const resolveImageUrl = (url?: string): string | null => {
  if (!url) return null;
  if (url.startsWith("http") || url.startsWith("data:")) return url;
  const path = url.startsWith("/") ? url : `/${url}`;
  return encodeURI(`http://localhost:8080${path}`);
};

const resolveOutfitImage = (outfit: Outfit | null) => {
  const raw = outfit?.imageUrls?.[0] ?? null;
  return resolveImageUrl(raw);
};

const resolveGarmentImage = (g: any) => {
  const raw = g?.imageUrls?.[0] ?? g?.image ?? null;
  return resolveImageUrl(raw);
};

// Helper para verificar propiedad
function belongsToMe(g: any, userId: any) {
    return Number(g?.userId ?? g?.user?.id) === Number(userId);
}

const OutfitDetailPage: React.FC = () => {
  const { id: paramId } = useParams();
  const { id: currentUserId } = useAuth();
  const navigate = useNavigate();

  const [outfit, setOutfit] = useState<Outfit | null>(null);
  const [wardrobe, setWardrobe] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados de Edición
  const [isEditing, setIsEditing] = useState(false);
  const [tags, setTags] = useState<Tag[]>([]);
  const [tempTag, setTempTag] = useState<Omit<Tag, "id"> | null>(null);
  const [outfitName, setOutfitName] = useState("");

  const isOwner = useMemo(() => {
    if (!outfit || !currentUserId) return false;
    return Number(outfit.userId) === Number(currentUserId);
  }, [outfit, currentUserId]);

  const wardrobeById = useMemo(() => {
    const map = new Map<number, any>();
    wardrobe.forEach((g) => map.set(Number(g.id), g));
    return map;
  }, [wardrobe]);

  // 1. CARGA DE DATOS
  useEffect(() => {
    const loadData = async () => {
      if (!paramId) return;
      setLoading(true);

      try {
        let allGarments: any[] = [];
        try { 
            const apiGarments = await GarmentService.getAll(); 
            allGarments = [...apiGarments];
        } catch(e) { console.error("Error cargando armario", e); }
        
        const localWardrobe = JSON.parse(localStorage.getItem("userWardrobe") || "[]");
        const mergedWardrobe = [...allGarments, ...localWardrobe];
        
        const mapW = new Map<string, any>();
        mergedWardrobe.forEach(g => mapW.set(String(g.id), g));
        setWardrobe(Array.from(mapW.values()));

        let foundOutfit: Outfit | null = null;
        try {
              foundOutfit = await OutfitService.getOneById(Number(paramId));
        } catch {
              const all = await OutfitService.getAll();
              foundOutfit = all.find(o => Number(o.id) === Number(paramId)) || null;
        }

        if (foundOutfit) {
          setOutfit(foundOutfit);
          setOutfitName(foundOutfit.name || "");
          
          const serverGarmentIds = foundOutfit.garmentIds || [];
          const tagMap = JSON.parse(localStorage.getItem("outfitTags") || "{}");
          const localTags = tagMap[String(foundOutfit.id)] || [];

          const reconstructedTags: Tag[] = serverGarmentIds.map((gId: number) => {
              const savedTag = localTags.find((t: any) => Number(t.garmentId) === Number(gId));
              return {
                  id: savedTag?.id || Date.now() + Math.random(),
                  x: savedTag?.x ?? null,
                  y: savedTag?.y ?? null,
                  garmentId: gId
              };
          });

          setTags(reconstructedTags);
        }

      } catch (error) {
        console.error("Error cargando datos:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [paramId]);

  // --- FUNCIONES VISUALES ---

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditing || !isOwner) return;
    if (tempTag) return; 

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setTempTag({ x, y, garmentId: 0 });
  };

  const saveTempTag = () => {
     if(!tempTag?.garmentId) return alert("Selecciona una prenda.");
     if (tags.some(t => Number(t.garmentId) === Number(tempTag.garmentId))) {
         return alert("Esa prenda ya está puesta.");
     }
     setTags(prev => [...prev, { id: Date.now(), ...tempTag }]);
     setTempTag(null);
  };

  const removeTag = (tagId: number) => {
      setTags(prev => prev.filter(t => t.id !== tagId));
  };

  const handleSaveChanges = async () => {
      if (!outfit) return;
      try {
        const updatePayload: CreateOutfitDTO = { 
            name: outfitName,
            userId: Number(outfit.userId),
            garmentIds: tags.map(t => Number(t.garmentId))
        };

        const updatedOutfit = await OutfitService.update(Number(outfit.id), updatePayload);

        const tagMap = JSON.parse(localStorage.getItem("outfitTags") || "{}");
        tagMap[String(outfit.id)] = tags; 
        localStorage.setItem("outfitTags", JSON.stringify(tagMap));

        setOutfit(updatedOutfit);
        setIsEditing(false);
        setTempTag(null);
        alert("¡Guardado correctamente!");
      } catch (error) {
        console.error("Error al guardar:", error);
        alert("Error al conectar con el servidor.");
      }
  };

  const handleDeleteOutfit = async () => {
    if (!window.confirm("¿Eliminar outfit?")) return;
    try {
        if (outfit?.id) {
            await OutfitService.DeleteById(Number(outfit.id));
            const tagMap = JSON.parse(localStorage.getItem("outfitTags") || "{}");
            delete tagMap[String(outfit.id)];
            localStorage.setItem("outfitTags", JSON.stringify(tagMap));
            navigate("/profile/saved");
        }
    } catch (e) {
        alert("Error al eliminar.");
    }
  };

  // --- RENDER ---
  
  if (loading) return <div className="container" style={{marginTop: 50, textAlign: 'center'}}>Cargando...</div>;
  if (!outfit) return <div className="container" style={{marginTop: 50, textAlign: 'center'}}>No encontrado.</div>;

  const outfitImgUrl = resolveOutfitImage(outfit);

  return (
    <div className="container fade-in" style={{ marginTop: "20px", paddingBottom: 40 }}>
      
      {/* CABECERA: Volver y Botones de Acción */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
         
         {/* --- CAMBIO AQUÍ: Volver estilizado --- */}
         <div 
            onClick={() => navigate(-1)}
            style={{ 
                cursor: "pointer", 
                color: "#666", 
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "1rem"
            }}
         >
            <i className="fas fa-arrow-left"></i> Volver
         </div>
         
         {/* Botones Derecha */}
         {isOwner && !isEditing && (
             <div style={{display:'flex', gap: 10}}>
                 <button className="btn-secondary" onClick={() => setIsEditing(true)}>Editar</button>
                 <button className="btn-secondary" style={{color: 'red', borderColor: 'red'}} onClick={handleDeleteOutfit}>Borrar</button>
             </div>
         )}
         
         {isEditing && (
             <div style={{display:'flex', gap: 10}}>
                 <button className="btn-primary" onClick={handleSaveChanges}>Guardar</button>
                 <button className="btn-secondary" onClick={() => { setIsEditing(false); setTempTag(null); }}>Cancelar</button>
             </div>
         )}
      </div>

      {isEditing ? (
          <input 
            className="auth-input" 
            value={outfitName} 
            onChange={(e) => setOutfitName(e.target.value)} 
            placeholder="Nombre del outfit..."
            style={{fontSize: '1.5rem', fontWeight: 'bold', marginBottom: 20}}
          />
      ) : (
          <h2 style={{ marginBottom: 20 }}>{outfit.name}</h2>
      )}

      {/* --- Resto del Layout (Imagen y Lista) --- */}
      <div className="upload-layout">
        
        {/* IMAGEN */}
        <div 
          className="image-area"
          onClick={handleImageClick}
          style={{
              cursor: isEditing ? "crosshair" : "default",
              position: 'relative',
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              overflow: 'hidden',
              aspectRatio: '3 / 4',
              maxWidth: '400px',
              margin: '0 auto',
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center'
          }}
        >
            {outfitImgUrl ? (
                <img 
                    src={outfitImgUrl} 
                    alt="outfit" 
                    style={{
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover',
                        pointerEvents: 'none'
                    }} 
                />
            ) : (
                <div style={{color: '#999'}}>Sin imagen</div>
            )}

            {tags.map((t) => {
                if (t.x === null || t.y === null) return null;
                const g = wardrobeById.get(Number(t.garmentId));
                return (
                  <div
                    key={t.id}
                    className="tag-point"
                    style={{ left: `${t.x}%`, top: `${t.y}%` }}
                  >
                    <span className="tooltip">{g ? g.name : "..."}</span>
                  </div>
                );
            })}

            {tempTag && (
                <div 
                    className="tag-point active" 
                    style={{ left: `${tempTag.x}%`, top: `${tempTag.y}%` }} 
                />
            )}
        </div>

        {/* LISTA DE PRENDAS */}
        <div className="form-area" style={{ justifyContent: "flex-start" }}>
            {isEditing && tempTag ? (
                <div className="tag-form-card fade-in" style={{width: '100%'}}>
                    <h4>Seleccionar Prenda</h4>
                    <select 
                        className="auth-input"
                        style={{marginTop: 10}}
                        onChange={(e) => setTempTag({...tempTag, garmentId: Number(e.target.value)})}
                        value={tempTag.garmentId || 0}
                    >
                        <option value={0} disabled>Elige...</option>
                        {wardrobe
                           .filter(g => belongsToMe(g, currentUserId)) 
                           .map(g => (
                               <option key={g.id} value={g.id}>{g.name}</option>
                           ))
                        }
                    </select>
                    <div style={{display:'flex', gap: 10, marginTop: 15}}>
                        <button className="btn-primary" style={{flex:1}} onClick={saveTempTag}>OK</button>
                        <button className="btn-secondary" style={{flex:1}} onClick={() => setTempTag(null)}>Cancel</button>
                    </div>
                </div>
            ) : (
                <div className="tag-form-card" style={{ width: "100%", maxWidth: 'none' }}>
                    <h4>Prendas ({tags.length})</h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 10 }}>
                        {tags.map((t) => {
                            const g = wardrobeById.get(Number(t.garmentId));
                            const gImg = g ? resolveGarmentImage(g) : null;
                            
                            return (
                                <div 
                                    key={t.id} 
                                    onClick={() => {
                                        if (!isEditing && g?.id) {
                                            navigate(`/item/${g.id}`);
                                        }
                                    }}
                                    style={{
                                        display: "flex", 
                                        gap: 10, 
                                        padding: 10, 
                                        border: "1px solid #eee", 
                                        borderRadius: 8, 
                                        alignItems: 'center', 
                                        backgroundColor: 'white',
                                        cursor: isEditing ? "default" : "pointer", 
                                        transition: "background 0.2s"
                                    }}
                                    onMouseEnter={(e) => { if(!isEditing) e.currentTarget.style.background = "#f9f9f9" }}
                                    onMouseLeave={(e) => { if(!isEditing) e.currentTarget.style.background = "white" }}
                                >
                                    <div style={{
                                        width: 40, height: 40, borderRadius: 4, 
                                        background: gImg ? `url("${gImg}") center/cover` : "#ddd"
                                    }} />
                                    
                                    <div style={{flex: 1}}>
                                        <div style={{fontWeight: 'bold', fontSize: '0.9rem'}}>
                                            {g?.name || "Cargando..."}
                                        </div>
                                        {(t.x === null && isEditing) && (
                                            <small style={{color:'orange'}}>Falta ubicar en foto</small>
                                        )}
                                    </div>

                                    {isEditing && (
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation(); 
                                                removeTag(t.id);
                                            }} 
                                            style={{border:'none', background:'transparent', color:'red', cursor:'pointer'}}
                                        >
                                            ✖
                                        </button>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default OutfitDetailPage;
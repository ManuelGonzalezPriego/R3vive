import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // Ya no necesitamos useLocation aquí
import { useAuth } from "../context/AuthContext";
import { OutfitService } from "../services/outfitService";
import type { Outfit, TagDTO, CreateOutfitDTO } from "../models/outfit/outfit.model";
import { GarmentService } from "../services/garmentService";

// Helpers de Imagen
const resolveImageUrl = (url?: string): string | null => {
  if (!url) return null;
  if (url.startsWith("http") || url.startsWith("data:")) return url;
  const path = url.startsWith("/") ? url : `/${url}`;
  return encodeURI(`http://localhost:8080${path}`);
};

const resolveOutfitImage = (outfit: Outfit | null) => {
  const raw = outfit?.imageUrls?.[0] ?? null;
  return resolveImageUrl(raw!);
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
  
  const [tags, setTags] = useState<TagDTO[]>([]);
  const [tempTag, setTempTag] = useState<Partial<TagDTO> | null>(null);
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
              console.error("Error fetching specific outfit");
        }

        if (foundOutfit) {
          setOutfit(foundOutfit);
          setOutfitName(foundOutfit.name || "");
          
          const serverTags = foundOutfit.tags || [];
          const localTagsMap = JSON.parse(localStorage.getItem("outfitTags") || "{}");
          const myLocalTags = localTagsMap[String(foundOutfit.id)] || [];

          if (serverTags.length > 0) {
              setTags(serverTags);
          } else if (myLocalTags.length > 0) {
              setTags(myLocalTags);
          } else {
              setTags([]);
          }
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
     const newTag: TagDTO = {
         garmentId: tempTag.garmentId,
         x: tempTag.x!,
         y: tempTag.y!
     };
     setTags(prev => [...prev, newTag]);
     setTempTag(null);
  };

  const removeTag = (garmentId: number) => {
      setTags(prev => prev.filter(t => t.garmentId !== garmentId));
  };

  const handleSaveChanges = async () => {
      if (!outfit) return;
      try {
        const updatePayload: CreateOutfitDTO = { 
            name: outfitName,
            userId: Number(outfit.userId),
            garmentIds: tags.map(t => Number(t.garmentId)),
            tags: tags 
        };
        const updatedOutfit = await OutfitService.update(Number(outfit.id), updatePayload);
        setOutfit(updatedOutfit);
        
        if (updatedOutfit.tags && updatedOutfit.tags.length > 0) {
             setTags(updatedOutfit.tags);
             const localTagsMap = JSON.parse(localStorage.getItem("outfitTags") || "{}");
             delete localTagsMap[String(outfit.id)];
             localStorage.setItem("outfitTags", JSON.stringify(localTagsMap));
        }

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
      
      {/* CABECERA */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
         {/* Botón Volver Sencillo: vuelve atrás en el historial general */}
         <div 
            onClick={() => navigate(-2)}
            style={{ 
                cursor: "pointer", color: "#666", fontWeight: 600,
                display: "flex", alignItems: "center", gap: "8px", fontSize: "1rem"
            }}
         >
            <i className="fas fa-arrow-left"></i> Volver
         </div>
         
         {isOwner && !isEditing && (
             <div style={{display:'flex', gap: 10}}>
                 <button className="btn-secondary" onClick={() => setIsEditing(true)}>Editar</button>
                 <button className="btn-secondary" style={{color: 'red', borderColor: 'red'}} onClick={handleDeleteOutfit}>Borrar</button>
             </div>
         )}
         
         {isEditing && (
             <div style={{display:'flex', gap: 10}}>
                 <button className="btn-primary" onClick={handleSaveChanges}>Guardar</button>
                 <button className="btn-secondary" onClick={() => { 
                     setIsEditing(false); 
                     setTempTag(null);
                     setTags(outfit.tags || tags); 
                     setOutfitName(outfit.name);
                 }}>Cancelar</button>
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

      {/* --- Layout --- */}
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
                    style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }} 
                />
            ) : (
                <div style={{color: '#999'}}>Sin imagen</div>
            )}

            {tags.map((t, idx) => {
                const g = wardrobeById.get(Number(t.garmentId));
                return (
                  <div
                    key={t.id || `temp-${idx}`}
                    className="tag-point"
                    style={{ left: `${t.x}%`, top: `${t.y}%` }}
                  >
                    <span className="tooltip">{g ? g.name : "..."}</span>
                  </div>
                );
            })}

            {tempTag && tempTag.x !== undefined && (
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
                        {tags.map((t, idx) => {
                            const g = wardrobeById.get(Number(t.garmentId));
                            const gImg = g ? resolveGarmentImage(g) : null;
                            
                            return (
                                <div 
                                    key={t.id || `list-${idx}`} 
                                    onClick={() => {
                                        if (!isEditing && g?.id) {
                                            // Pasamos el ID del outfit actual en el state de la navegación
                                            navigate(`/item/${g.id}`, { 
                                                state: { cameFromOutfitId: outfit.id } 
                                            });
                                        }
                                    }} 
                                    style={{
                                        display: "flex", gap: 10, padding: 10, 
                                        border: "1px solid #eee", borderRadius: 8, 
                                        alignItems: 'center', backgroundColor: 'white',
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
                                    </div>
                                    {isEditing && (
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation(); 
                                                removeTag(t.garmentId);
                                            }} 
                                            style={{border:'none', background:'transparent', color:'red', cursor:'pointer'}}
                                        >
                                            <i className="fas fa-trash-alt"></i>
                                        </button>
                                    )}
                                </div>
                            )
                        })}
                        {tags.length === 0 && <div style={{color:'#888', fontStyle:'italic'}}>No hay prendas etiquetadas.</div>}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default OutfitDetailPage;
import React, { useState, useEffect } from 'react';
import { PostService } from '../../services/postService';
import { OutfitService } from '../../services/outfitService';
import { useAuth } from '../../context/AuthContext';
import '../../styles/PostPage.css'; 
import '../../styles/GlobalStyles.css';

// Ajusta esto a la URL de tu backend si las imágenes vienen relativas
const API_BASE_URL = 'http://localhost:8080'; 

interface OutfitSimple {
    id: number;
    name?: string; 
    imageUrls?: string[];
    userId?: number;
}

interface CreatePostProps {
    onClose: () => void;
    onPostCreated: () => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ onClose, onPostCreated }) => {
    const { id: currentUserId } = useAuth();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [selectedOutfitId, setSelectedOutfitId] = useState<number | string>(''); 
    
    const [myOutfits, setMyOutfits] = useState<OutfitSimple[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchUserOutfits = async () => {
            try {
                const allOutfits = await OutfitService.getAll(); 
                const userOutfits = allOutfits.filter((o: any) => o.userId === currentUserId);
                setMyOutfits(userOutfits);
            } catch (err) {
                console.error("Error cargando outfits", err);
                setError("No se pudieron cargar tus outfits.");
            } finally {
                setLoading(false);
            }
        };

        if (currentUserId) fetchUserOutfits();
    }, [currentUserId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !selectedOutfitId) {
            setError('El título y elegir un outfit son obligatorios.');
            return;
        }

        try {
            setSubmitting(true);
            await PostService.create({
                title,
                description,
                date: new Date().toISOString(),
                outfitId: Number(selectedOutfitId),
                likes: 0
            });
            onPostCreated(); 
            onClose();
        } catch (err) {
            console.error(err);
            setError('Error al crear el post.');
        } finally {
            setSubmitting(false);
        }
    };

    const getSelectedOutfitImage = () => {
        const outfit = myOutfits.find(o => o.id === Number(selectedOutfitId));
        if (!outfit || !outfit.imageUrls || outfit.imageUrls.length === 0) return null;
        
        let img = outfit.imageUrls[0];
        if (!img.startsWith('http')) {
            img = `${API_BASE_URL}${img}`; 
        }
        return img;
    };

    return (
        <div className="create-post-form">
            <div className="page-header" style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Nuevo Post</h2>
                <p className="subtitle" style={{ margin: 0 }}>Comparte tu estilo</p>
            </div>

            {error && <div style={{ color: 'red', marginBottom: '15px', padding: '10px', backgroundColor: '#ffe6e6', borderRadius: '5px' }}>{error}</div>}

            {loading ? (
                 <p>Cargando tus outfits...</p>
            ) : (
                <form onSubmit={handleSubmit}>
                    
                    {/* --- DESPLEGABLE DE OUTFITS --- */}
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>1. Selecciona el Outfit</label>
                        
                        {myOutfits.length === 0 ? (
                            <div style={{color: '#666'}}>No tienes outfits creados aún.</div>
                        ) : (
                            <select 
                                className="form-control"
                                value={selectedOutfitId}
                                onChange={(e) => setSelectedOutfitId(e.target.value)}
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ccc', fontSize: '16px' }}
                            >
                                <option value="">-- Selecciona un Outfit de la lista --</option>
                                {myOutfits.map(outfit => (
                                    <option key={outfit.id} value={outfit.id}>
                                        {outfit.name ? outfit.name : `Outfit #${outfit.id}`}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    {/* --- PREVISUALIZACIÓN GRANDE --- */}
                    {selectedOutfitId && (
                        <div style={{ marginBottom: '20px', textAlign: 'center', background: '#f8f9fa', padding: '15px', borderRadius: '12px', border: '1px dashed #ced4da' }}>
                            {getSelectedOutfitImage() ? (
                                <img 
                                    src={getSelectedOutfitImage() || ''} 
                                    alt="Previsualización" 
                                    style={{ 
                                        width: '100%',           // Intenta ocupar el ancho
                                        maxWidth: '400px',       // Pero no te pases de 400px de ancho
                                        maxHeight: '350px',      // AUMENTADO: Antes era 150px
                                        objectFit: 'contain',    // Mantiene la proporción sin recortar
                                        borderRadius: '8px', 
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)' 
                                    }}
                                />
                            ) : (
                                <div style={{padding: '30px', color: '#666'}}>
                                    <i className="fas fa-image" style={{fontSize: '2rem', marginBottom: '10px', display: 'block'}}></i>
                                    Este outfit no tiene imagen
                                </div>
                            )}
                        </div>
                    )}

                    {/* Título y Descripción */}
                    <div className="form-group">
                        <label style={{fontWeight: '600'}}>Título del Post</label>
                        <input 
                            type="text" 
                            value={title} 
                            onChange={(e) => setTitle(e.target.value)} 
                            placeholder="Ej: Mi look para el viernes"
                            className="form-control"
                            style={{ width: '100%', padding: '10px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '5px' }}
                        />
                    </div>

                    <div className="form-group">
                        <label style={{fontWeight: '600'}}>Descripción</label>
                        <textarea 
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)} 
                            placeholder="Cuéntanos más..."
                            className="form-control"
                            rows={3}
                            style={{ width: '100%', padding: '10px', marginBottom: '20px', border: '1px solid #ddd', borderRadius: '5px' }}
                        />
                    </div>

                    <div className="form-actions" style={{display: 'flex', gap: '10px', justifyContent: 'flex-end', borderTop: '1px solid #eee', paddingTop: '15px'}}>
                        <button 
                            type="button" 
                            onClick={onClose} 
                            style={{ padding: '10px 20px', border: '1px solid #ddd', background: 'white', borderRadius: '25px', cursor: 'pointer' }}
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            className="btn-primary" 
                            disabled={submitting || !selectedOutfitId}
                            style={{ opacity: (submitting || !selectedOutfitId) ? 0.7 : 1 }}
                        >
                            {submitting ? 'Publicando...' : 'Publicar'}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default CreatePost;
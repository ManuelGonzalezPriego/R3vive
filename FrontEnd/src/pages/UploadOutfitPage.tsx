import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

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
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const isUserAllowed = isAuthenticated || true; 

    const [tags, setTags] = useState<Tag[]>([]);
    const [tempTag, setTempTag] = useState<Partial<Tag> | null>(null);

    const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (tempTag || tags.length >= 10) return; 

        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        setTempTag({ x, y, garment: '', brand: '', size: '', price: '', condition: 'Usado' });
    };

    const handleSaveTag = () => {
        if (tempTag && tempTag.garment && tempTag.price) {
            setTags([...tags, { ...tempTag, id: Date.now() } as Tag]);
            setTempTag(null);
        }
    };

    const handlePublish = () => {
        const timestamp = Date.now();
        
        // 1. Guardar OUTFIT para el Feed
        const newOutfit = {
            id: timestamp,
            name: `Outfit ${tags.length} prendas`,
            price: tags.reduce((sum, tag) => sum + (parseFloat(tag.price) || 0), 0),
            image: "", 
            isPlaceholder: true,
            tags: tags 
        };
        const currentOutfits = JSON.parse(localStorage.getItem('userOutfits') || '[]');
        localStorage.setItem('userOutfits', JSON.stringify([...currentOutfits, newOutfit]));

        // 2. Guardar PRENDAS individuales en el ARMARIO 
        const newGarments = tags.map((tag, index) => ({
            id: timestamp + index,
            name: `${tag.garment} ${tag.brand}`,
            price: parseFloat(tag.price),
            image: "",
            isPlaceholder: true, 
            size: tag.size,
            brand: tag.brand,
            type: tag.garment
        }));
        const currentWardrobe = JSON.parse(localStorage.getItem('userWardrobe') || '[]');
        localStorage.setItem('userWardrobe', JSON.stringify([...newGarments, ...currentWardrobe]));
        
        navigate('/'); 
    };

    if (!isUserAllowed) return <div className="container">Cargando...</div>;

    return (
        <div className="container" style={{ marginTop: '20px' }}>
            <h2>Añade tu Outfit</h2>
            <div className="upload-layout">
                <div className="image-area" onClick={handleImageClick}>
                    {tags.map((tag) => (
                        <div key={tag.id} className="tag-point" style={{ left: `${tag.x}%`, top: `${tag.y}%` }}>
                            <span className="tooltip">
                                {tag.garment} ({tag.size}) - {tag.price}€
                            </span>
                        </div>
                    ))}
                    {tempTag && (
                        <div className="tag-point active" style={{ left: `${tempTag.x}%`, top: `${tempTag.y}%` }} />
                    )}
                </div>

                <div className="form-area">
                    {tempTag ? (
                        <div className="tag-form-card">
                            <h3>Nueva Prenda</h3>
                            
                            <label style={{display:'block', marginBottom:'5px'}}>Prenda</label>
                            <input type="text" className="auth-input" placeholder="Ej: Camisa, Falda..." autoFocus
                                value={tempTag.garment} onChange={e => setTempTag({...tempTag, garment: e.target.value})} />

                            <div style={{display:'flex', gap:'10px'}}>
                                <div style={{flex:1}}>
                                    <label style={{display:'block', marginBottom:'5px'}}>Marca</label>
                                    <input type="text" className="auth-input" placeholder="Ej: Zara"
                                        value={tempTag.brand} onChange={e => setTempTag({...tempTag, brand: e.target.value})} />
                                </div>
                                <div style={{width:'80px'}}>
                                    <label style={{display:'block', marginBottom:'5px'}}>Talla</label>
                                    <input type="text" className="auth-input" placeholder="M/38"
                                        value={tempTag.size} onChange={e => setTempTag({...tempTag, size: e.target.value})} />
                                </div>
                            </div>

                            <div style={{display:'flex', gap:'10px'}}>
                                <div style={{flex:1}}>
                                    <label style={{display:'block', marginBottom:'5px'}}>Precio (€)</label>
                                    <input type="number" className="auth-input" placeholder="0.00"
                                        value={tempTag.price} onChange={e => setTempTag({...tempTag, price: e.target.value})} />
                                </div>
                                <div style={{flex:1}}>
                                    <label style={{display:'block', marginBottom:'5px'}}>Estado</label>
                                    <select className="auth-input" value={tempTag.condition} onChange={e => setTempTag({...tempTag, condition: e.target.value})}>
                                        <option value="Nuevo">Nuevo</option>
                                        <option value="Usado">Usado</option>
                                        <option value="Muy usado">Muy usado</option>
                                    </select>
                                </div>
                            </div>

                            <div className="btn-action-group">
                                <button className="btn-primary" style={{flex:1}} onClick={handleSaveTag}>Guardar</button>
                                <button className="btn-secondary" style={{flex:1}} onClick={() => setTempTag(null)}>Cancelar</button>
                            </div>
                        </div>
                    ) : (
                        <div className="empty-state-form">
                            <p>Haz clic en la imagen para añadir prendas.</p>
                            {tags.length > 0 && (
                                <button className="btn-primary" style={{marginTop:'20px', width:'100%'}} onClick={handlePublish}>
                                    Publicar Outfit ({tags.length})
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
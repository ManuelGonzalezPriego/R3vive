import React from 'react';
import { useAuth } from '../context/AuthContext';
import ImageTagging from '../components/features/ImageTagging';
import { useNavigate } from 'react-router-dom'; // ⚠️ Importar useNavigate

const MVP_OUTFIT_URL = 'https://picsum.photos/800/800';

const UploadOutfitPage: React.FC = () => {
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate(); // Inicializar useNavigate

    // Vista: NO AUTENTICADO
    if (!isAuthenticated) {
        return (
            <div className="container" style={{ textAlign: 'center', padding: '100px', background: 'var(--white)', borderRadius: 'var(--radius)', marginTop: '30px' }}>
                <h2>Inicia sesión para subir tu primer outfit!</h2>
                <p>Para empezar a compartir tu moda, necesitas iniciar sesión o registrarte.</p>
                <button
                    className="btn-primary"
                    onClick={() => navigate('/login')}
                    style={{ marginTop: '20px', padding: '10px 30px' }}
                >
                    Ir a Login
                </button>
            </div>
        );
    }

    // Vista: AUTENTICADO
    return (
        <div className="upload-outfit-container container">
            <h2>Añade tu Outfit</h2>
            <p style={{ marginBottom: '30px', color: 'var(--text-gray)' }}>
                Sube tu foto, marca los puntos de interés y describe cada prenda. (Usando imagen de admin para MVP)
            </p>

            <ImageTagging imageUrl={MVP_OUTFIT_URL} />
        </div>
    );
};

export default UploadOutfitPage;
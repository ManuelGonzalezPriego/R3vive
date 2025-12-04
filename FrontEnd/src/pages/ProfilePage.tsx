
import Sidebar from '../components/profile/Sidebar';
import ProductCard from '../components/common/ProductCard';
import { getLatestWardrobeItems } from '../services/dataService';

const mockUser = {
    name: "user_0000",
    avatarColor: "#6c5ce7",
};

const WardrobePreview: React.FC = () => {
    const latestItems = getLatestWardrobeItems(5); // Carga solo los últimos 5 ítems

    return (
        <div style={{ background: 'var(--white)', padding: '20px', borderRadius: 'var(--radius)' }}>
            <h3 style={{ marginBottom: '20px' }}>Tu Armario</h3>

            {/* Cuadrícula de items */}
            <div
                className="grid"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}
            >
                {latestItems.map(item => (
                    <ProductCard
                        key={item.id}
                        product={item}
                        onClick={() => console.log(`Ver detalle item ${item.id}`)}
                    />
                ))}
            </div>
        </div>
    );
};

const ProfilePage: React.FC = () => {
    // datos simulados

    return (
        <div id="view-profile">
            <h2 style={{ marginBottom: '20px' }}>Mi Perfil</h2>
            <div className="profile-layout">
                <Sidebar user={mockUser} />

                {/* Columna Derecha: Muestra la PREVISUALIZACIÓN */}
                <WardrobePreview />

            </div>
        </div>
    );
};

export default ProfilePage;
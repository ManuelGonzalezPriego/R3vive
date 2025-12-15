import React from 'react';
import Sidebar from '../components/profile/Sidebar';
import ProductCard from '../components/common/ProductCard';
import { getLatestWardrobeItems } from '../services/dataService';
import type { WardrobeItem } from '../types/WardrobeItem';

const mockUser = {
    name: "Alex_Design",
    avatarColor: "#6c5ce7",
};

const WardrobePreview: React.FC = () => {
    const latestItems: WardrobeItem[] = getLatestWardrobeItems(5);

    return (
        <div style={{ background: 'var(--white)', padding: '20px', borderRadius: 'var(--radius)' }}>
            <h3 style={{ marginBottom: '20px' }}>Tu Armario (Últimos 5)</h3>

            <div
                className="grid"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}
            >
                {latestItems.map(item => (
                    <ProductCard
                        key={item.id}
                        product={item}
                        hideFavorite={true}
                    />
                ))}
            </div>
        </div>
    );
};

const ProfilePage: React.FC = () => {

    return (
        <div id="view-profile">
            <h2 style={{ marginBottom: '20px' }}>Mi Perfil</h2>
            <div className="profile-layout">
                <Sidebar user={mockUser} />
                <WardrobePreview />
            </div>
        </div>
    );
};

export default ProfilePage;
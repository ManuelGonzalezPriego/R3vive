import React, { useEffect, useState } from 'react';
import Sidebar from '../components/profile/Sidebar';
import ProductCard from '../components/common/ProductCard';
import { getLatestWardrobeItems } from '../services/dataService'; 
import { UserService } from '../services/userService';

const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
};

const parseJwt = (token: string) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
};

const WardrobePreview: React.FC = () => {
    const [items, setItems] = useState<any[]>([]);

    useEffect(() => {
        const savedGarments = JSON.parse(localStorage.getItem('userWardrobe') || '[]');
        const mocks = getLatestWardrobeItems(3); 
        
        setItems([...savedGarments.reverse(), ...mocks].slice(0, 6));
    }, []);

    return (
        <div style={{ background: 'var(--white)', padding: '20px', borderRadius: 'var(--radius)' }}>
            <h3 style={{ marginBottom: '20px' }}>Mi Armario</h3>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
                {items.map((item, idx) => (
                    <ProductCard key={item.id || idx} product={item} hideFavorite={true} />
                ))}
            </div>
        </div>
    );
};

const ProfilePage: React.FC = () => {
    const [user, setUser] = useState<{ name: string; avatarColor: string } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const token = getCookie('accessToken');
                if (token) {
                    const payload = parseJwt(token);
                    const rawId = payload?.id || payload?.userId;
                    const userId = Number(rawId);

                    if (!isNaN(userId)) {
                        const userData = await UserService.getOneById(userId);
                        
                        const displayName = (userData as any).username || userData.name || "Usuario";
                        
                        setUser({
                            name: displayName,
                            avatarColor: "#6c5ce7"
                        });
                        return;
                    }
                }
            } catch (error) {
                console.error("Error cargando perfil", error);
            } finally {
                setLoading(false);
            }
            
            setUser({ name: "Usuario", avatarColor: "#6c5ce7" });
            setLoading(false);
        };

        fetchUserData();
    }, []);

    if (loading) return <div className="container" style={{padding:'50px'}}>Cargando perfil...</div>;

    const sidebarUser = user || { name: "Usuario", avatarColor: "#6c5ce7" };

    return (
        <div id="view-profile" className="fade-in">
            <h2 style={{ marginBottom: '20px' }}>Mi Perfil</h2>
            <div className="profile-layout">
                <Sidebar user={sidebarUser} />
                <WardrobePreview />
            </div>
        </div>
    );
};

export default ProfilePage;
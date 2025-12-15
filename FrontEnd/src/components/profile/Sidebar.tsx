import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthService } from '../../services/authService';

interface SidebarProps {
    user: {
        name: string;
        avatarColor: string;
    };
}

const Sidebar: React.FC<SidebarProps> = ({ user }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    const navItems = [
        { name: "Mi Armario", path: "/profile/wardrobe" },
        { name: "Favoritos", path: "/profile/favorites" },
        { name: "Outfits Guardados", path: "/profile/saved" }
    ];

    const handleLogout = async () => {
        await AuthService.logOut();
    };

    return (
        <>
            <div className="sidebar">
                <div
                    style={{
                        width: '80px', height: '80px',
                        background: user.avatarColor,
                        borderRadius: '50%',
                        margin: '0 auto 10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '30px'
                    }}
                >
                    <i className="fas fa-user"></i>
                </div>
                <h3>{user.name}</h3>

                <ul>
                    {navItems.map(item => (
                        <li
                            key={item.name}
                            onClick={() => navigate(item.path)}
                            className={location.pathname === item.path ? 'active' : ''}
                        >
                            {item.name}
                        </li>
                    ))}
                    <li 
                        style={{ color: '#ff7675', cursor: 'pointer' }} 
                        onClick={() => setShowLogoutConfirm(true)}
                    >
                        Cerrar Sesión
                    </li>
                </ul>
            </div>

            {showLogoutConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h4>¿Seguro que quiere cerrar sesión?</h4>
                        <div className="modal-actions">
                            <button 
                                className="btn-confirm" 
                                onClick={handleLogout}
                            >
                                Sí, estoy seguro
                            </button>
                            <button 
                                className="btn-cancel" 
                                onClick={() => setShowLogoutConfirm(false)}
                            >
                                No, quiero seguir
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Sidebar;
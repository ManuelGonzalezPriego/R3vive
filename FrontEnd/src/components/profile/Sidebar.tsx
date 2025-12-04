import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

interface SidebarProps {
    user: {
        name: string;
        avatarColor: string;
    };
}

const Sidebar: React.FC<SidebarProps> = ({ user }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const navItems = [
        { name: "Mi Armario", path: "/profile/wardrobe" },
        { name: "Favoritos", path: "/profile/favorites" },
        { name: "Outfits Guardados", path: "/profile/saved" }
    ];

    return (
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
                <li style={{ color: '#ff7675' }} onClick={() => console.log('Log out')}>
                    Cerrar Sesión
                </li>
            </ul>
        </div>
    );
};

export default Sidebar;
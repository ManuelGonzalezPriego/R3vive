import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const NavMobile: React.FC = () => {
    const location = useLocation();
    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="nav-mobile">
            <NavLink to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>
                <i className="fas fa-home"></i> <span>Inicio</span>
            </NavLink>
            <NavLink to="/outfits" className={`nav-item ${isActive('/outfits') ? 'active' : ''}`}>
                <i className="fas fa-layer-group"></i> <span>Outfits</span>
            </NavLink>
            <div className="nav-add-mobile"><i className="fas fa-plus"></i></div>
            <div className="nav-item"><i className="far fa-comment-alt"></i> <span>Chat</span></div>
            <NavLink to="/profile" className={`nav-item ${isActive('/profile') ? 'active' : ''}`}>
                <i className="far fa-user"></i> <span>Perfil</span>
            </NavLink>
        </div>
    );
};

export default NavMobile;
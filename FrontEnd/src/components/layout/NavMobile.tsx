import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import PlusSVG from '../../assets/plus.svg'; // Asegúrate de que esta ruta sea correcta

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


            <NavLink to="/upload" className="nav-add-mobile">
                {/* ⚠️ Usamos el SVG importado, ajustando el estilo para que sea visible (blanco) */}
                <img
                    src={PlusSVG}
                    alt="Subir Outfit"
                    style={{ width: '100%', height: '100%', filter: 'invert(1)' }}
                />
            </NavLink>

            <NavLink to="/profile/favorites" className={`nav-item ${isActive('/profile/favorites') ? 'active' : ''}`}>
                <i className="far fa-heart"></i> <span>Favoritos</span>
            </NavLink>

            <NavLink to="/profile" end className={`nav-item ${isActive('/profile') ? 'active' : ''}`}>
                <i className="far fa-user"></i> <span>Perfil</span>
            </NavLink>
        </div>
    );
};

export default NavMobile;
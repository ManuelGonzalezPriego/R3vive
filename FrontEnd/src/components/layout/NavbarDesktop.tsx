import React from 'react';
import { NavLink } from 'react-router-dom';
import user from '../../assets/user.svg';

const NavbarDesktop: React.FC = () => {
    return (
        <nav className="navbar-desktop">
        <NavLink to="/" className="logo" style={{ textDecoration: 'none'}}>
            <i className="fas fa-shapes"></i> R3vive
        </NavLink>
            <div className="search-bar">
                <i className="fas fa-search search-icon"></i>
                <input type="text" placeholder="Buscar ropa, marcas..." />
            </div>
            <div className="nav-actions">
                <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><i className="fas fa-home"></i> Inicio</NavLink>
                <NavLink to="/outfits" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><i className="fas fa-layer-group"></i> Outfits</NavLink>
                <NavLink to="/profile/favorites" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><i className="far fa-heart"></i> Favoritos</NavLink>
                <NavLink to="/profile" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <div style={{ width: '35px', height: '35px', background: '#dfe6e9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img src={user} alt="User" style={{ width: '70%', height: '100%', objectFit: 'contain' }} /></div>
                    <span>Perfil</span>
                </NavLink>

                <div className="btn-sell">Vender</div>
            </div>
        </nav>
    );
};

export default NavbarDesktop;
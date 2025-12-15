import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import PlusSVG from "../../assets/plus.svg";
import { useAuth } from "../../context/AuthContext";

const NavMobile: React.FC = () => {
  const location = useLocation();
  const { isAuthenticated, isLoading } = useAuth();
  const isActive = (path: string) => location.pathname === path;

  if (isLoading) return null;

  // ✅ NO logueado: SOLO Home + Login
  if (!isAuthenticated) {
    return (
      <div className="nav-mobile">
        <NavLink to="/" className={`nav-item ${isActive("/") ? "active" : ""}`}>
          <i className="fas fa-home"></i> <span>Inicio</span>
        </NavLink>

        <NavLink
          to="/login"
          className={`nav-item ${isActive("/login") ? "active" : ""}`}
        >
          <i className="fas fa-sign-in-alt"></i> <span>Login</span>
        </NavLink>
      </div>
    );
  }

  // ✅ Logueado: menú completo
  return (
    <div className="nav-mobile">
      <NavLink to="/" className={`nav-item ${isActive("/") ? "active" : ""}`}>
        <i className="fas fa-home"></i> <span>Inicio</span>
      </NavLink>

      <NavLink
        to="/outfits"
        className={`nav-item ${isActive("/outfits") ? "active" : ""}`}
      >
        <i className="fas fa-layer-group"></i> <span>Outfits</span>
      </NavLink>

      <NavLink to="/add-new-outfit" className="nav-add-mobile">
        <img
          src={PlusSVG}
          alt="Subir Outfit"
          style={{ width: "100%", height: "100%", filter: "invert(1)" }}
        />
      </NavLink>

      <NavLink
        to="/profile/favorites"
        className={`nav-item ${isActive("/profile/favorites") ? "active" : ""}`}
      >
        <i className="far fa-heart"></i> <span>Favoritos</span>
      </NavLink>

      <NavLink
        to="/profile"
        end
        className={`nav-item ${isActive("/profile") ? "active" : ""}`}
      >
        <i className="far fa-user"></i> <span>Perfil</span>
      </NavLink>
    </div>
  );
};

export default NavMobile;

import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import PlusSVG from "../../assets/plus.svg";
import UserSVG from "../../assets/user.svg";
import { useAuth } from "../../context/AuthContext";

const NavMobile: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const { isAuthenticated, isLoading, user, username } = useAuth();

  const rawAvatar = (user as any)?.avatar as string | undefined;
  const avatarSrc =
    isAuthenticated && rawAvatar
      ? rawAvatar.startsWith("http")
        ? rawAvatar
        : `http://127.0.0.1:8080${rawAvatar}`
      : UserSVG;

  const displayName = isAuthenticated
    ? user?.username ?? username ?? "Perfil"
    : "Perfil";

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

      {/* ✅ Favoritos eliminado */}

      <NavLink
        to="/profile"
        end
        className={`nav-item ${isActive("/profile") ? "active" : ""}`}
      >
        {/* ✅ Solo cambiamos el contenido del botón de perfil */}
        {!isLoading && isAuthenticated ? (
          <>
            <img
              src={avatarSrc}
              alt="Avatar"
              style={{
                width: "22px",
                height: "22px",
                borderRadius: "50%",
                objectFit: "cover",
                marginBottom: "2px",
              }}
            />
            <span>{displayName}</span>
          </>
        ) : (
          <>
            <i className="far fa-user"></i> <span>Perfil</span>
          </>
        )}
      </NavLink>
    </div>
  );
};

export default NavMobile;

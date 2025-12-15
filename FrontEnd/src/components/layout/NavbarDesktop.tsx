import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import user from "../../assets/user.svg";
import { useAuth } from "../../context/AuthContext";
import type { Dispatch, SetStateAction } from "react";

interface NavbarDesktopProps {
  setSearchTerm: Dispatch<SetStateAction<string>>;
}

const NavbarDesktop: React.FC<NavbarDesktopProps> = ({ setSearchTerm }) => {
  const [localSearchTerm, setLocalSearchTerm] = useState("");
  const { isAuthenticated, user: authUser, isLoading } = useAuth();

  const isAdmin = isAuthenticated && authUser?.role?.role === "ADMIN";

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchTerm(e.target.value);
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      setSearchTerm(localSearchTerm);
    }
  };

  const authLink = isAuthenticated ? "/profile" : "/login";
  const authText = isAuthenticated ? "Perfil" : "Login";
  const authIcon = isAuthenticated ? "far fa-user" : "fas fa-sign-in-alt";

  return (
    <nav className="navbar-desktop">
      <NavLink
        to="/"
        className="logo"
        style={{ textDecoration: "none", color: "var(--primary)" }}
      >
        <i className="fas fa-shapes"></i> R3vive
      </NavLink>

      <div className="search-bar">
        <i className="fas fa-search search-icon"></i>
        <input
          type="text"
          placeholder="Buscar ropa, marcas..."
          value={localSearchTerm}
          onChange={handleInputChange}
          onKeyDown={handleSearch}
        />
      </div>

      <div className="nav-actions">
        <NavLink
          to="/"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          end
        >
          <i className="fas fa-home"></i> Inicio
        </NavLink>

        {/* ✅ Si NO está logueado, NO mostramos nada más (solo Home + Login) */}
        {!isLoading && isAuthenticated && (
          <>
            <NavLink
              to="/outfits"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <i className="fas fa-layer-group"></i> Outfits
            </NavLink>

            {isAdmin && (
              <NavLink
                to="/admin/users"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <i className="fas fa-users"></i> Usuarios
              </NavLink>
            )}

            <NavLink
              to="/profile/favorites"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <i className="far fa-heart"></i> Favoritos
            </NavLink>

            <button className="btn-sell">Vender</button>
          </>
        )}

        {/* ✅ Este link existe siempre, pero cuando estás logueado ya NO es login: es Perfil */}
        {!isLoading && (
          <NavLink
            to={authLink}
            end
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <div
              style={{
                width: "35px",
                height: "35px",
                background: "#dfe6e9",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isAuthenticated ? (
                <img
                  src={user}
                  alt="User"
                  style={{ width: "70%", height: "100%", objectFit: "contain" }}
                />
              ) : (
                <i className={authIcon} style={{ fontSize: "18px" }}></i>
              )}
            </div>
            <span>{authText}</span>
          </NavLink>
        )}
      </div>
    </nav>
  );
};

export default NavbarDesktop;

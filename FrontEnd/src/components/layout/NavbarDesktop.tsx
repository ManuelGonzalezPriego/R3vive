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
  const { isAuthenticated, user: authUser, username, isLoading } = useAuth(); // ✅ añadimos username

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

  // ✅ si hay sesión: nombre de usuario en vez de "Perfil"
  const authText = isAuthenticated
    ? authUser?.username ?? username ?? "Perfil"
    : "Login";
  const authIcon = isAuthenticated ? "far fa-user" : "fas fa-sign-in-alt";

  // ✅ avatar real si existe; soporta url absoluta o ruta del backend
  const rawAvatar = (authUser as any)?.avatar as string | undefined;
  const avatarSrc =
    isAuthenticated && rawAvatar
      ? rawAvatar.startsWith("http")
        ? rawAvatar
        : `http://127.0.0.1:8080${rawAvatar}`
      : user;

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

        {/* Si NO está logueado, NO mostramos nada más (solo Home + Login) */}
        {!isLoading && isAuthenticated && (
          <>
            <NavLink
              // el botón de Outfits del header ahora abre la pantalla de creación
              to="/add-new-outfit"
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

            {/* ✅ Favoritos eliminado */}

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
                overflow: "hidden", // ✅ para que el avatar recorte bien
              }}
            >
              {isAuthenticated ? (
                <img
                  src={avatarSrc}
                  alt="User"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }} // ✅ avatar real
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

import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useSearchParams, useLocation } from "react-router-dom"; // <--- Agregado useLocation
import user from "../../assets/user.svg";
import { useAuth } from "../../context/AuthContext";

const NavbarDesktop: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation(); // <--- Hook para saber la ruta actual
  const { isAuthenticated, user: authUser, username, isLoading } = useAuth();

  const [localSearchTerm, setLocalSearchTerm] = useState(searchParams.get("q") || "");
  const isAdmin = isAuthenticated && authUser?.role?.role === "ADMIN";

  // --- LÓGICA DE BÚSQUEDA REACTIVA ---
  useEffect(() => {
    const currentUrlParam = searchParams.get("q") || "";
    
    if (localSearchTerm === currentUrlParam) return;

    const delayDebounceFn = setTimeout(() => {
      // Determinamos en qué página estamos para mantener la búsqueda ahí
      const isOutfitsPage = location.pathname.startsWith("/outfits");
      const basePath = isOutfitsPage ? "/outfits" : "/"; 

      if (localSearchTerm.trim() === "") {
        navigate(basePath, { replace: true });
      } else {
        navigate(`${basePath}?q=${localSearchTerm}`, { replace: true });
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [localSearchTerm, navigate, searchParams, location.pathname]); // <--- Añadido location.pathname

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchTerm(e.target.value);
  };

  // ... (RESTO DEL CÓDIGO IGUAL: Auth links, render del return, etc)
  // Solo asegúrate de copiar el resto del componente authLink, rawAvatar y el return como lo tenías.
  
  const authLink = isAuthenticated ? "/profile" : "/login";
  const authText = isAuthenticated
    ? authUser?.username ?? username ?? "Perfil"
    : "Login";
    
  const rawAvatar = (authUser as any)?.avatar as string | undefined;
  const avatarSrc = isAuthenticated && rawAvatar
      ? rawAvatar.startsWith("http") ? rawAvatar : `http://127.0.0.1:8080${rawAvatar}`
      : user;

  return (
    <nav className="navbar-desktop">
      <NavLink
        to="/"
        className="logo"
        style={{ textDecoration: "none", color: "var(--primary)" }}
        onClick={() => setLocalSearchTerm("")}
      >
        <i className="fas fa-shapes"></i> R3vive
      </NavLink>

      <div className="search-bar">
        <i className="fas fa-search search-icon"></i>
        <input
          type="text"
          placeholder={location.pathname.includes("outfits") ? "Buscar en outfits..." : "Buscar ropa, marcas..."} 
          value={localSearchTerm}
          onChange={handleInputChange}
        />
      </div>

      <div className="nav-actions">
        <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} end onClick={() => setLocalSearchTerm("")}>
          <i className="fas fa-home"></i> Inicio
        </NavLink>

        {!isLoading && isAuthenticated && (
          <>
            <NavLink to="/outfits" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <i className="fas fa-layer-group"></i> Outfits
            </NavLink>
            <NavLink to="/post" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <i className="fas fa-images"></i> Posts
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin/users" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                <i className="fas fa-users"></i> Usuarios
              </NavLink>
            )}
          </>
        )}

        {!isLoading && (
          <NavLink
            to={authLink}
            end
            className={({ isActive }) => `nav-link nav-auth ${isAuthenticated ? "nav-auth--profile" : "nav-auth--login"} ${isActive ? "active" : ""}`}
          >
            {isAuthenticated ? (
              <>
                <div className="nav-auth-avatar">
                  <img src={avatarSrc} alt="User" className="nav-auth-avatar-img" />
                </div>
                <span className="nav-auth-name">{authText}</span>
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt"></i><span>Login</span>
              </>
            )}
          </NavLink>
        )}
      </div>
    </nav>
  );
};

export default NavbarDesktop;
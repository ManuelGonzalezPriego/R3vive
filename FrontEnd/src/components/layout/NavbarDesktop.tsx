import React, { useState, useEffect } from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import user from "../../assets/user.svg"; // Asegúrate de que esta ruta sea correcta
import { useAuth } from "../../context/AuthContext";

const NavbarDesktop: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, user: authUser, username, isLoading } = useAuth();

  // Inicializamos con lo que haya en la URL para no perder la búsqueda al recargar
  const [localSearchTerm, setLocalSearchTerm] = useState(searchParams.get("q") || "");

  const isAdmin = isAuthenticated && authUser?.role?.role === "ADMIN";

  // --- LÓGICA DE BÚSQUEDA REACTIVA (DEBOUNCE) ---
  useEffect(() => {
    const currentUrlParam = searchParams.get("q") || "";
    
    // Si el estado local coincide con la URL, no hacemos nada
    if (localSearchTerm === currentUrlParam) return;

    // Esperamos 300ms después de que dejes de escribir
    const delayDebounceFn = setTimeout(() => {
      if (localSearchTerm.trim() === "") {
        // Si borras todo, limpiamos la URL
        navigate("/", { replace: true });
      } else {
        // Actualizamos la URL con la búsqueda
        navigate(`/?q=${localSearchTerm}`, { replace: true });
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [localSearchTerm, navigate, searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchTerm(e.target.value);
  };

  // --- DATOS DE USUARIO ---
  const authLink = isAuthenticated ? "/profile" : "/login";
  const authText = isAuthenticated
    ? authUser?.username ?? username ?? "Perfil"
    : "Login";
  const authIcon = isAuthenticated ? "far fa-user" : "fas fa-sign-in-alt";

  const rawAvatar = (authUser as any)?.avatar as string | undefined;
  const avatarSrc =
    isAuthenticated && rawAvatar
      ? rawAvatar.startsWith("http")
        ? rawAvatar
        : `http://127.0.0.1:8080${rawAvatar}`
      : user;

  return (
    <nav className="navbar-desktop">
      {/* LOGO */}
      <NavLink
        to="/"
        className="logo"
        style={{ textDecoration: "none", color: "var(--primary)" }}
        onClick={() => setLocalSearchTerm("")} // Resetear búsqueda al ir a inicio
      >
        <i className="fas fa-shapes"></i> R3vive
      </NavLink>

      {/* BARRA DE BÚSQUEDA */}
      <div className="search-bar">
        <i className="fas fa-search search-icon"></i>
        <input
          type="text"
          placeholder="Buscar ropa, marcas, estilos..."
          value={localSearchTerm}
          onChange={handleInputChange}
        />
      </div>

      {/* BOTONES DE NAVEGACIÓN */}
      <div className="nav-actions">
        <NavLink
          to="/"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          end
          onClick={() => setLocalSearchTerm("")}
        >
          <i className="fas fa-home"></i> Inicio
        </NavLink>

        {!isLoading && isAuthenticated && (
          <>
            {/* ENLACE A LA PESTAÑA DE OUTFITS (Separada del Home) */}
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

            <button className="btn-sell">Vender</button>
          </>
        )}

        {/* PERFIL / LOGIN */}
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
                overflow: "hidden",
              }}
            >
              {isAuthenticated ? (
                <img
                  src={avatarSrc}
                  alt="User"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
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
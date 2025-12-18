import React, { useEffect, useMemo, useState } from "react";
import {
  NavLink,
  useNavigate,
  useSearchParams,
  useLocation,
} from "react-router-dom";
import type { Dispatch, SetStateAction } from "react";
import user from "../../assets/user.svg";
import { useAuth } from "../../context/AuthContext";
import icono_percha from "../../assets/home/icono_percha.png";

type NavbarDesktopProps = {
  /** Si lo pasas desde MainLayout, fuerza mostrar/ocultar */
  showSearchBar?: boolean;
  /** Opcional: si quieres sincronizar el término con MainLayout */
  setSearchTerm?: Dispatch<SetStateAction<string>>;
};

const NavbarDesktop: React.FC<NavbarDesktopProps> = ({
  showSearchBar,
  setSearchTerm,
}) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user: authUser, username, isLoading } = useAuth();

  const [localSearchTerm, setLocalSearchTerm] = useState<string>(
    searchParams.get("q") || ""
  );

  const isAdmin = isAuthenticated && authUser?.role?.role === "ADMIN";

  const isProfileRoute = useMemo(() => {
    return (
      location.pathname === "/profile" ||
      location.pathname.startsWith("/profile/")
    );
  }, [location.pathname]);

  // Por defecto: solo mostrar si está logueado y NO está en /profile/**
  const defaultShow = isAuthenticated && !isProfileRoute;
  const shouldShowSearchBar = showSearchBar ?? defaultShow;

  // Sincronizar con MainLayout (opcional)
  useEffect(() => {
    setSearchTerm?.(localSearchTerm);
  }, [localSearchTerm, setSearchTerm]);

  // Si se oculta la searchbar, limpiamos el término (sin navegar)
  useEffect(() => {
    if (!shouldShowSearchBar && localSearchTerm !== "") {
      setLocalSearchTerm("");
      setSearchTerm?.("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldShowSearchBar]);

  // Búsqueda reactiva (solo si se muestra)
  useEffect(() => {
    if (!shouldShowSearchBar) return;

    const currentUrlParam = searchParams.get("q") || "";
    if (localSearchTerm === currentUrlParam) return;

    const delayDebounceFn = window.setTimeout(() => {
      const isOutfitsPage = location.pathname.startsWith("/outfits");
      const basePath = isOutfitsPage ? "/outfits" : "/";

      if (localSearchTerm.trim() === "") {
        navigate(basePath, { replace: true });
      } else {
        navigate(`${basePath}?q=${encodeURIComponent(localSearchTerm)}`, {
          replace: true,
        });
      }
    }, 300);

    return () => window.clearTimeout(delayDebounceFn);
  }, [
    localSearchTerm,
    navigate,
    searchParams,
    location.pathname,
    shouldShowSearchBar,
  ]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearchTerm(e.target.value);
  };

  const authLink = isAuthenticated ? "/profile" : "/login";
  const authText = isAuthenticated
    ? authUser?.username ?? username ?? "Perfil"
    : "Login";

  const rawAvatar = (authUser as any)?.avatar as string | undefined;
  const avatarSrc =
    isAuthenticated && rawAvatar
      ? rawAvatar.startsWith("http")
        ? rawAvatar
        : `http://127.0.0.1:8080${rawAvatar}`
      : user;

  const searchPlaceholder = location.pathname.includes("outfits")
    ? "Buscar..."
    : location.pathname.includes("clothes")
    ? "Buscar..."
    : "Buscar...";

  return (
    <nav className="navbar-desktop">
      <NavLink
        to="/"
        className="logo"
        style={{ textDecoration: "none", color: "var(--primary)" }}
        onClick={() => {
          setLocalSearchTerm("");
          setSearchTerm?.("");
        }}
      >
        <img src={icono_percha} alt="R3vive" className="brand-icon" />
        <span className="brand-text">R3vive</span>
      </NavLink>

      {/* ✅ SearchBar: solo si shouldShowSearchBar */}
      {shouldShowSearchBar && (
        <div className="search-bar">
          <span className="search-icon" aria-hidden="true">
            <i className="fas fa-search" />
          </span>

          <input
            type="text"
            value={localSearchTerm}
            onChange={handleInputChange}
            placeholder={searchPlaceholder}
          />
        </div>
      )}

      <div className="nav-actions">
        <NavLink
          to="/"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          end
          onClick={() => {
            setLocalSearchTerm("");
            setSearchTerm?.("");
          }}
        >
          <i className="fas fa-home" /> Inicio
        </NavLink>

        {!isLoading && isAuthenticated && (
          <>
            <NavLink
              to="/outfits"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <i className="fas fa-layer-group" /> Outfits
            </NavLink>

            <NavLink
              to="/post"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <i className="fas fa-images" /> Posts
            </NavLink>

            {isAdmin && (
              <NavLink
                to="/admin/users"
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <i className="fas fa-users" /> Usuarios
              </NavLink>
            )}
          </>
        )}

        {!isLoading && (
          <NavLink
            to={authLink}
            end
            className={({ isActive }) =>
              `nav-link nav-auth ${
                isAuthenticated ? "nav-auth--profile" : "nav-auth--login"
              } ${isActive ? "active" : ""}`
            }
          >
            {isAuthenticated ? (
              <>
                <div className="nav-auth-avatar">
                  <img
                    src={avatarSrc}
                    alt="User"
                    className="nav-auth-avatar-img"
                  />
                </div>
                <span className="nav-auth-name">{authText}</span>
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt" />
                <span>Login</span>
              </>
            )}
          </NavLink>
        )}
      </div>
    </nav>
  );
};

export default NavbarDesktop;

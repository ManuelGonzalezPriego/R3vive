import type { ReactNode, Dispatch, SetStateAction } from "react";
import { useEffect, useMemo } from "react";
import { NavLink, useLocation } from "react-router-dom";

import NavbarDesktop from "./NavbarDesktop";
import NavMobile from "./NavMobile";

import UserSVG from "../../assets/user.svg";
import { useAuth } from "../../context/AuthContext";

interface MainLayoutProps {
  children: ReactNode;
  setSearchTerm: Dispatch<SetStateAction<string>>;
}

const Footer = () => {
  return (
    <footer className="app-footer">
      <div className="footer-content container">
        <p>
          &copy; {new Date().getFullYear()} R3vive. Todos los derechos
          reservados.
        </p>
        <div className="footer-links">
          <NavLink to="/legal/privacy">Privacidad</NavLink>
          <NavLink to="/legal/terms">Términos</NavLink>
          <NavLink to="/support">Soporte</NavLink>
        </div>
      </div>
    </footer>
  );
};

const MainLayout: React.FC<MainLayoutProps> = ({ children, setSearchTerm }) => {
  const { isAuthenticated, isLoading, user, username } = useAuth();
  const location = useLocation();

  // ✅ /profile y cualquier subruta /profile/**
  const isProfileRoute = useMemo(() => {
    return (
      location.pathname === "/profile" ||
      location.pathname.startsWith("/profile/")
    );
  }, [location.pathname]);

  // ✅ Solo si está logueado y NO está en /profile**
  const showSearchBar = isAuthenticated && !isProfileRoute;

  // ✅ Si se oculta la searchbar, limpiamos el término
  useEffect(() => {
    if (!showSearchBar) setSearchTerm("");
  }, [showSearchBar, setSearchTerm]);

  // ✅ avatar + nombre
  const rawAvatar = (user as any)?.avatar as string | undefined;
  const avatarSrc =
    isAuthenticated && rawAvatar
      ? rawAvatar.startsWith("http")
        ? rawAvatar
        : `http://127.0.0.1:8080${rawAvatar}`
      : UserSVG;

  const displayName = user?.username ?? username ?? "Perfil";

  // Mientras se rehidrata sesión, evita parpadeos
  if (isLoading) {
    return (
      <>
        <div className="header-mobile">
          <h1>R3vive</h1>
        </div>

        <NavbarDesktop setSearchTerm={setSearchTerm} showSearchBar={false} />

        <main className="app-main">
          <div className="container layout-content">{children}</div>
        </main>

        <Footer />
        <NavMobile />
      </>
    );
  }

  return (
    <>
      <div className="header-mobile">
        <h1>R3vive</h1>

        {/* ✅ SOLO si está logueado mostramos acceso a /profile */}
        {isAuthenticated && (
          <NavLink to="/profile" className="header-profile-pill">
            <div className="header-profile-avatar">
              <img
                src={avatarSrc}
                alt="Perfil"
                className="header-profile-avatar-img"
              />
            </div>
            <span className="header-profile-name">{displayName}</span>
          </NavLink>
        )}
      </div>

      <NavbarDesktop
        setSearchTerm={setSearchTerm}
        showSearchBar={showSearchBar}
      />

      <div className="container layout-content">{children}</div>

      <Footer />
      <NavMobile />
    </>
  );
};

export default MainLayout;

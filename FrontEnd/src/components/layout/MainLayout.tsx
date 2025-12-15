import type { ReactNode, Dispatch, SetStateAction } from "react";
import NavbarDesktop from "./NavbarDesktop";
import NavMobile from "./NavMobile";
import { NavLink } from "react-router-dom";
import UserSVG from "../../assets/user.svg";
import { useAuth } from "../../context/AuthContext";

interface MainLayoutProps {
  children: ReactNode;
  setSearchTerm: Dispatch<SetStateAction<string>>;
}

const Footer: React.FC = () => {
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
  const { isAuthenticated, isLoading, user, username } = useAuth(); // ✅ añadimos user/username

  // ✅ avatar + nombre (solo cambia lo del header, no afecta al resto)
  const rawAvatar = (user as any)?.avatar as string | undefined;
  const avatarSrc =
    isAuthenticated && rawAvatar
      ? rawAvatar.startsWith("http")
        ? rawAvatar
        : `http://127.0.0.1:8080${rawAvatar}`
      : UserSVG;

  const displayName = user?.username ?? username ?? "Perfil";

  // Mientras se rehidrata sesión (cookie -> /me), evita parpadeos
  if (isLoading) {
    return (
      <>
        <div className="header-mobile">
          <h1>R3vive</h1>
        </div>

        <NavbarDesktop setSearchTerm={setSearchTerm} />

        <div className="container">{children}</div>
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
          <NavLink
            to="/profile"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              textDecoration: "none",
            }}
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
                padding: "3px",
              }}
            >
              <img
                src={avatarSrc}
                alt="Perfil"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>

            {/* ✅ nombre del usuario en vez de "Perfil" */}
            <span style={{ color: "var(--text)" }}>{displayName}</span>
          </NavLink>
        )}

        {/* (tu bloque comentado de login lo dejo tal cual) */}
        {/* {!isAuthenticated && (
          <NavLink to="/login" style={{ fontSize: "14px" }}>
            Login / Register
          </NavLink>
        )} */}
      </div>

      <NavbarDesktop setSearchTerm={setSearchTerm} />

      <div className="container">{children}</div>
      <Footer />

      <NavMobile />
    </>
  );
};

export default MainLayout;

import type { ReactNode, Dispatch, SetStateAction } from "react";
import NavbarDesktop from "./NavbarDesktop";
import NavMobile from "./NavMobile";
import { NavLink } from "react-router-dom";
import UserSVG from "../../assets/user.svg";
import { useAuth } from "../../context/AuthContext"; // 👈 AÑADIDO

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
  const { isAuthenticated, isLoading } = useAuth(); // 👈 AÑADIDO

  // Mientras se rehidrata sesión (cookie -> /me), evita parpadeos
  if (isLoading) {
    return (
      <>
        <div className="header-mobile">
          <h1>R3vive</h1>
        </div>

        {/* puedes ocultar navbar hasta saber auth, o dejarlo como está si no muestra links */}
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
            style={{ display: "flex", alignItems: "center" }}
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
                src={UserSVG}
                alt="Perfil"
                style={{ width: "70%", height: "100%", objectFit: "contain" }}
              />
            </div>
          </NavLink>
        )}

        {/* ✅ Si NO está logueado y quieres un botón visible a login en móvil, puedes activar esto:
            (Si NO quieres que aparezca aquí, déjalo comentado)
        */}
        {/* {!isAuthenticated && (
          <NavLink to="/login" style={{ fontSize: "14px" }}>
            Login / Register
          </NavLink>
        )} */}
      </div>

      {/* OJO: NavbarDesktop/NavMobile también deberían ocultar links de login/register cuando isAuthenticated=true.
          Aquí lo dejamos, pero lo ideal es pasarles isAuthenticated y que ellos decidan qué links mostrar. */}
      <NavbarDesktop setSearchTerm={setSearchTerm} />

      <div className="container">{children}</div>
      <Footer />

      <NavMobile />
    </>
  );
};

export default MainLayout;

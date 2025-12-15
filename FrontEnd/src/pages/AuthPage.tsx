import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthService } from "../services/authService";

// --- UTILIDADES ---
// (Ya no son necesarias para el login con /auth/me, pero las dejo por si las usas en otro sitio)
const getCookie = (name: string): string | null => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
  return null;
};

const parseJwt = (token: string) => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map(function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("Error al parsear JWT:", e);
    return null;
  }
};

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setUser } = useAuth(); // ✅ aquí va setUser
  const [isLogin, setIsLogin] = useState(true);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [registerUsername, setRegisterUsername] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
  const [registerError, setRegisterError] = useState("");

  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showRegisterPass, setShowRegisterPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const validatePassword = (password: string): string | null => {
    if (password.length < 8)
      return "La contraseña debe tener al menos 8 caracteres.";
    if (!/[A-Z]/.test(password)) return "Debe incluir al menos una mayúscula.";
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(password))
      return "Debe incluir al menos un elemento especial.";
    return null;
  };

  // --- LOGIN UNIFICADO CON /api/v1/auth/me ---
  // Tras login/register, tu cookie/token ya está en el navegador,
  // así que pedimos el usuario "me" y lo guardamos en el contexto.
  const performUserLogin = async () => {
    try {
      const me: any = await AuthService.me(); // ✅ usa tu endpoint /me

      setUser(me); // ✅ guarda UserContextDTO en contexto
      login(me.id, me.username, 0); // mantengo tu firma actual

      navigate("/");
    } catch (err) {
      console.error("Error cargando perfil tras login:", err);
      throw new Error("El token es válido, pero falló la carga del perfil.");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError("");

    if (registerPassword !== registerConfirmPassword) {
      setRegisterError("Las contraseñas no coinciden.");
      return;
    }

    const passwordError = validatePassword(registerPassword);
    if (passwordError) {
      setRegisterError(passwordError);
      return;
    }

    try {
      // register guarda el token (cookie) en AuthService
      await AuthService.register({
        username: registerUsername,
        email: registerEmail,
        password: registerPassword,
        avatar: "",
      } as any);

      await performUserLogin();
    } catch (error) {
      console.error("Error en registro:", error);
      setRegisterError("Error en el registro. Inténtalo de nuevo.");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      // login guarda el token (cookie) en AuthService
      await AuthService.login({
        email: loginEmail,
        password: loginPassword,
      });

      await performUserLogin();
    } catch (error: any) {
      console.error("Error completo en handleLogin:", error);

      if (error?.message && error.message.includes("perfil")) {
        setLoginError(
          "Inicio correcto, pero falló la carga de datos del usuario."
        );
      } else {
        setLoginError("Credenciales incorrectas o error de conexión.");
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-logo-header">
        <i className="fas fa-shapes"></i> R3vive
      </div>

      <div className="auth-form-box">
        {isLogin ? (
          <form onSubmit={handleLogin} className="auth-form">
            <h2>Inicia Sesión</h2>
            <input
              type="email"
              placeholder="Correo electrónico"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
            />
            <div className="password-wrapper">
              <input
                type={showLoginPass ? "text" : "password"}
                placeholder="Contraseña"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
              <i
                className={`fas ${
                  showLoginPass ? "fa-eye-slash" : "fa-eye"
                } password-toggle`}
                onClick={() => setShowLoginPass(!showLoginPass)}
              ></i>
            </div>
            {loginError && <p className="error-message">{loginError}</p>}
            <button type="submit" className="btn-primary">
              Entrar
            </button>

            <p className="auth-switch">
              ¿Nuevo usuario?
              <span
                className="auth-switch-action"
                onClick={() => setIsLogin(false)}
              >
                Regístrate aquí
              </span>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="auth-form">
            <h2>Regístrate como nuevo usuario</h2>
            <input
              type="text"
              placeholder="Nombre de usuario"
              value={registerUsername}
              onChange={(e) => setRegisterUsername(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Correo electrónico"
              value={registerEmail}
              onChange={(e) => setRegisterEmail(e.target.value)}
              required
            />
            <div className="password-wrapper">
              <input
                type={showRegisterPass ? "text" : "password"}
                placeholder="Contraseña (Mayúscula, especial, min 8)"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                required
              />
              <i
                className={`fas ${
                  showRegisterPass ? "fa-eye-slash" : "fa-eye"
                } password-toggle`}
                onClick={() => setShowRegisterPass(!showRegisterPass)}
              ></i>
            </div>
            <div className="password-wrapper">
              <input
                type={showConfirmPass ? "text" : "password"}
                placeholder="Confirmar Contraseña"
                value={registerConfirmPassword}
                onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                required
              />
              <i
                className={`fas ${
                  showConfirmPass ? "fa-eye-slash" : "fa-eye"
                } password-toggle`}
                onClick={() => setShowConfirmPass(!showConfirmPass)}
              ></i>
            </div>
            {registerError && <p className="error-message">{registerError}</p>}
            <button type="submit" className="btn-primary">
              Registrarme
            </button>

            <p className="auth-switch">
              ¿Ya tienes cuenta?
              <span
                className="auth-switch-action"
                onClick={() => setIsLogin(true)}
              >
                Inicia Sesión
              </span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthPage;

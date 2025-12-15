import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthService } from "../services/authService";
import { UserService } from "../services/userService";

// --- UTILIDADES ---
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
  const { login } = useAuth();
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

  // --- LÓGICA DE INICIO DE SESIÓN UNIFICADA ---
  // Importante: en tu backend el email va en `sub` del JWT.
  const performUserLogin = async (tokenOverride?: string) => {
    const token = tokenOverride || getCookie("accessToken");
    if (!token) throw new Error("No hay token.");

    const payload = parseJwt(token);
    if (!payload) throw new Error("Token inválido.");

    // ✅ Email en `sub`
    const email = typeof payload.sub === "string" ? payload.sub : null;

    try {
      if (email && email.includes("@")) {
        const userData: any = await UserService.getOneByEmail(email);

        const userId = Number(userData?.id);
        if (!Number.isFinite(userId)) {
          throw new Error("El backend devolvió un usuario sin id válido.");
        }

        const displayName = userData?.username || "Usuario";

        // ⚠️ Mantengo tu firma actual: login(id, username, tokens:number)
        // No meto el JWT aquí porque tu context lo tiene como number.
        login(userId, displayName, 0);

        navigate("/");
        return;
      }

      // (Opcional) si algún día metes id en el JWT:
      const rawId = payload.id || payload.userId;
      if (rawId) {
        const userId = Number(rawId);
        if (!Number.isFinite(userId)) {
          throw new Error("El id del token no es un número válido.");
        }

        const userData: any = await UserService.getOneById(userId);
        const displayName = userData?.username || "Usuario";
        login(userId, displayName, 0);

        navigate("/");
        return;
      }

      throw new Error("No se pudo identificar al usuario (no email ni id).");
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
      // ✅ En tu backend /register devuelve un token (igual que /login)
      // y en authService.ts debes devolver ese token.
      const token = await AuthService.register({
        username: registerUsername,
        email: registerEmail,
        password: registerPassword,
        avatar: "",
      } as any);

      await performUserLogin(token);
    } catch (error) {
      console.error("Error en registro:", error);
      setRegisterError("Error en el registro. Inténtalo de nuevo.");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      // ✅ authService.login debe DEVOLVER el token (string)
      const token = await AuthService.login({
        email: loginEmail,
        password: loginPassword,
      });

      await performUserLogin(token);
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

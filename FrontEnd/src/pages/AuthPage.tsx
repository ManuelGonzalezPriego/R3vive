import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { AuthService } from "../services/authService";
import icono_percha from "../assets/home/icono_percha.png";

const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setUser } = useAuth();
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

  const performUserLogin = async () => {
    try {
      const me: any = await AuthService.me();

      // ✅ Rellena el user completo (para avatar/role/etc.)
      setUser(me);

      // ✅ Rellena flags básicos (username/id)
      // (si luego haces login async en AuthContext, esto seguirá funcionando)
      await Promise.resolve(login(me.id, me.username, 0));

      navigate("/");
    } catch (err: any) {
      console.error("Error cargando perfil tras login:", err);
      console.error("Error response:", err?.response?.data);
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
      await AuthService.register({
        username: registerUsername,
        email: registerEmail,
        password: registerPassword,
        avatar: "",
      } as any);
      console.log("Registro exitoso, token recibido");

      await performUserLogin();
    } catch (error: any) {
      console.error("Error en registro:", error);
      console.error("Error response:", error?.response?.data);
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Error en el registro. Inténtalo de nuevo.";
      setRegisterError(errorMsg);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      await AuthService.login({
        email: loginEmail,
        password: loginPassword,
      });
      console.log("Login exitoso, token recibido");

      await performUserLogin();
    } catch (error: any) {
      console.error("Error completo en handleLogin:", error);
      console.error("Error response:", error?.response?.data);

      if (error?.message && error.message.includes("perfil")) {
        setLoginError(
          "Inicio correcto, pero falló la carga de datos del usuario."
        );
      } else {
        const errorMsg =
          error?.response?.data?.message ||
          error?.message ||
          "Credenciales incorrectas o error de conexión.";
        setLoginError(errorMsg);
      }
    }
  };

  return (
    <div className="auth-container fade-in">
      <div className="auth-logo-header">
        <img src={icono_percha} alt="R3vive" className="brand-icon" />
        R3vive
      </div>

      <div className="auth-form-box">
        {isLogin ? (
          <form onSubmit={handleLogin} className="auth-form">
            <h2>Inicia Sesión</h2>

            <div style={{ marginBottom: "15px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "500",
                  color: "var(--text)",
                }}
              >
                Correo electrónico
              </label>
              <input
                type="email"
                className="auth-input"
                placeholder="ejemplo@correo.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "500",
                  color: "var(--text)",
                }}
              >
                Contraseña
              </label>
              <div className="password-wrapper">
                <input
                  type={showLoginPass ? "text" : "password"}
                  className="auth-input"
                  placeholder="Tu contraseña"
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
            </div>

            {loginError && <p className="error-message">{loginError}</p>}
            <button
              type="submit"
              className="btn-primary"
              style={{ marginTop: "10px" }}
            >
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

            <div style={{ marginBottom: "15px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "500",
                  color: "var(--text)",
                }}
              >
                Nombre de usuario
              </label>
              <input
                type="text"
                className="auth-input"
                placeholder="Ej: Usuario123"
                value={registerUsername}
                onChange={(e) => setRegisterUsername(e.target.value)}
                required
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "500",
                  color: "var(--text)",
                }}
              >
                Correo electrónico
              </label>
              <input
                type="email"
                className="auth-input"
                placeholder="ejemplo@correo.com"
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                required
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "500",
                  color: "var(--text)",
                }}
              >
                Contraseña
              </label>
              <div className="password-wrapper">
                <input
                  type={showRegisterPass ? "text" : "password"}
                  className="auth-input"
                  placeholder="Mayúscula, especial, min 8"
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
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "500",
                  color: "var(--text)",
                }}
              >
                Confirmar Contraseña
              </label>
              <div className="password-wrapper">
                <input
                  type={showConfirmPass ? "text" : "password"}
                  className="auth-input"
                  placeholder="Repite tu contraseña"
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
            </div>

            {registerError && <p className="error-message">{registerError}</p>}
            <button
              type="submit"
              className="btn-primary"
              style={{ marginTop: "10px" }}
            >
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

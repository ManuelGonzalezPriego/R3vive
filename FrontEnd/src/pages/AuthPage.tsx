import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthService } from '../services/authService';
import { UserService } from '../services/userService';

// --- UTILIDADES ---
const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
};

const parseJwt = (token: string) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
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

    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');

    const [registerUsername, setRegisterUsername] = useState('');
    const [registerEmail, setRegisterEmail] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');
    const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
    const [registerError, setRegisterError] = useState('');

    const [showLoginPass, setShowLoginPass] = useState(false);
    const [showRegisterPass, setShowRegisterPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);

    const validatePassword = (password: string): string | null => {
        if (password.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
        if (!/[A-Z]/.test(password)) return "Debe incluir al menos una mayúscula.";
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(password)) return "Debe incluir al menos un elemento especial.";
        return null;
    };

    // --- LÓGICA DE INICIO DE SESIÓN UNIFICADA Y MEJORADA ---
    // Aceptamos un token opcional para no depender solo de la cookie
    const performUserLogin = async (tokenOverride?: string) => {
        // 1. Priorizamos el token que viene directo del login, si no, buscamos en cookies
        const token = tokenOverride || getCookie('accessToken'); 
        
        console.log("Token detectado para login:", token ? "Sí (Oculto)" : "No encontrado");

        if (token) {
            const payload = parseJwt(token);
            // Asegúrate de revisar cómo viene el ID en tu token (id, userId, sub, etc.)
            const rawId = payload?.id || payload?.userId || payload?.sub; 

            console.log("Payload decodificado:", payload);

            if (rawId) {
                const userIdNumber = Number(rawId); 

                if (!isNaN(userIdNumber)) {
                    try {
                        // Intentamos obtener los datos del usuario
                        const userData = await UserService.getOneById(userIdNumber);
                        
                        const displayName = (userData as any).username || (userData as any).name || "Usuario";
                        
                        // Actualizamos el contexto
                        login(userIdNumber.toString(), displayName, token);
                        
                        console.log("Login exitoso, redirigiendo...");
                        navigate('/'); 
                        return;
                    } catch (err) {
                        console.error("Error obteniendo datos del usuario (UserService):", err);
                        throw new Error("El token es válido, pero falló la carga del perfil.");
                    }
                } else {
                    console.error("El ID del token no es un número válido:", rawId);
                }
            } else {
                console.error("No se encontró ID en el payload del token.");
            }
        }
        throw new Error("No se pudo identificar al usuario (Token inválido o faltante).");
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setRegisterError('');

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
            // Nota: Asumo que register devuelve una respuesta similar al login
            // Si tu backend no loguea automáticamente tras registrar, tendrás que hacer login manual aquí
            const response = await AuthService.register({
                username: registerUsername, 
                email: registerEmail,
                password: registerPassword,
                avatar: "" 
            } as any);

            // Intentamos loguear con el token si la respuesta lo trae, o llamamos al login
            // Ajusta esto según lo que devuelva tu AuthService.register
            const token = (response as any)?.accessToken || (response as any)?.token;
            await performUserLogin(token);

        } catch (error) {
            console.error("Error en registro:", error);
            setRegisterError('Error en el registro. Inténtalo de nuevo.');
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');

        try {
            const response = await AuthService.login({ email: loginEmail, password: loginPassword });
            
            // --- CORRECCIÓN CLAVE ---
            // Extraemos el token directamente de la respuesta del backend
            // Ajusta 'accessToken' o 'token' según lo que devuelva tu API exactamente
            const receivedToken = (response as any).accessToken || (response as any).token || (response as any).data?.accessToken;

            if (!receivedToken) {
                 // Si no viene en el body, quizás es una cookie HttpOnly, esperamos un poco
                 // o intentamos leer la cookie inmediatamente.
                 console.warn("Token no encontrado en respuesta JSON, intentando leer cookies...");
            }

            // Pasamos el token explícitamente a la función
            await performUserLogin(receivedToken);

        } catch (error: any) {
            console.error("Error completo en handleLogin:", error);
            
            // Mensaje de error más específico
            if (error.message && error.message.includes("perfil")) {
                setLoginError('Inicio correcto, pero falló la carga de datos del usuario.');
            } else {
                setLoginError('Credenciales incorrectas o error de conexión.');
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
                                className={`fas ${showLoginPass ? 'fa-eye-slash' : 'fa-eye'} password-toggle`}
                                onClick={() => setShowLoginPass(!showLoginPass)}
                            ></i>
                        </div>
                        {loginError && <p className="error-message">{loginError}</p>}
                        <button type="submit" className="btn-primary">Entrar</button>
                        
                        <p className="auth-switch">
                            ¿Nuevo usuario? 
                            <span className="auth-switch-action" onClick={() => setIsLogin(false)}>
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
                                className={`fas ${showRegisterPass ? 'fa-eye-slash' : 'fa-eye'} password-toggle`}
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
                                className={`fas ${showConfirmPass ? 'fa-eye-slash' : 'fa-eye'} password-toggle`}
                                onClick={() => setShowConfirmPass(!showConfirmPass)}
                            ></i>
                        </div>
                        {registerError && <p className="error-message">{registerError}</p>}
                        <button type="submit" className="btn-primary">Registrarme</button>
                        
                        <p className="auth-switch">
                            ¿Ya tienes cuenta? 
                            <span className="auth-switch-action" onClick={() => setIsLogin(true)}>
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
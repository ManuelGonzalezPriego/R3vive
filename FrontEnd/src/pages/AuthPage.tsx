import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthService } from '../services/authService';
import { UserService } from '../services/userService';

// --- UTILIDADES PARA EL TOKEN ---

// 1. Leer la cookie (Asegúrate que coincida con el nombre en tu cookieService)
const getCookie = (name: string): string | null => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
};

// 2. Decodificar el Payload del JWT
const parseJwt = (token: string) => {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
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

    // --- LÓGICA UNIFICADA DE INICIO DE SESIÓN ---
    const performUserLogin = async () => {
        // 1. Obtenemos el token recién creado
        const token = getCookie('accessToken'); 
        
        if (token) {
            // 2. Leemos el ID del token
            const payload = parseJwt(token);
            const rawId = payload?.id || payload?.userId; // Ajusta según tu JWT

            if (rawId) {
                // CORRECCIÓN DEL ERROR DE LA IMAGEN:
                // UserService.getOneById espera 'number', pero el token suele dar 'string'.
                // Convertimos explícitamente a Number().
                const userIdNumber = Number(rawId); 

                // 3. Llamamos al servicio con el ID numérico
                const userData = await UserService.getOneById(userIdNumber);
                
                // 4. Obtenemos el nombre de usuario para el Sidebar
                // Priorizamos 'username' porque así lo devuelve tu UserDTO
                const displayName = (userData as any).username || userData.name || "Usuario";
                
                // 5. Actualizamos el contexto y redirigimos
                // Si tu función login espera ID como string, lo convertimos aquí de vuelta.
                login(userIdNumber.toString(), displayName, token);
                navigate('/');
                return;
            }
        }
        throw new Error("No se pudo identificar al usuario.");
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
            // CORRECCIÓN BASADA EN SWAGGER:
            // Enviamos 'username' en lugar de 'name'.
            await AuthService.register({
                username: registerUsername, 
                email: registerEmail,
                password: registerPassword,
                avatar: "" 
            } as any);

            // Auto-Login tras registro exitoso
            await performUserLogin();

        } catch (error) {
            console.error(error);
            setRegisterError('Error en el registro. Inténtalo de nuevo.');
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');

        try {
            // Login normal
            await AuthService.login({ email: loginEmail, password: loginPassword });
            
            // Recuperar datos de usuario
            await performUserLogin();

        } catch (error) {
            console.error(error);
            setLoginError('Credenciales incorrectas o error de conexión.');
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
                            ¿Nuevo usuario? <span onClick={() => setIsLogin(false)}>Regístrate aquí</span>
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
                            ¿Ya tienes cuenta? <span onClick={() => setIsLogin(true)}>Inicia Sesión</span>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AuthPage;
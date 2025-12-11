import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AuthService } from '../services/authService';
import { UserService } from '../services/userService';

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
            await AuthService.register({
                username: registerUsername, 
                email: registerEmail,
                password: registerPassword,
            });
            alert('Registro exitoso. ¡Ahora inicia sesión!');
            setIsLogin(true);
            setLoginEmail(registerEmail);
        } catch (error) {
            setRegisterError('Error en el registro. Inténtalo de nuevo.');
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');

        try {
            await AuthService.login({ email: loginEmail, password: loginPassword });
            
            const allUsers = await UserService.getAll();
            const currentUser = allUsers.find(u => u.email === loginEmail);

            if (currentUser) {

                const userIdString = currentUser.id ? currentUser.id.toString() : '0';
                const displayName = currentUser.name || (currentUser as any).username || 'Usuario';
                
                login(userIdString, displayName, 'auth-token-placeholder');
                navigate('/');
            } else {
                login('0', 'Usuario', 'auth-token-placeholder');
                navigate('/');
            }

        } catch (error) {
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
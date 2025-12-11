import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const REGISTER_ENDPOINT = 'URL_DEL_BACKEND/auth/register';
const LOGIN_ENDPOINT = 'URL_DEL_BACKEND/auth/login';

const AuthPage: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [isLogin, setIsLogin] = useState(true);

    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');

    const [registerName, setRegisterName] = useState('');
    const [registerEmail, setRegisterEmail] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');
    const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
    const [registerError, setRegisterError] = useState('');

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
            const response = await fetch(REGISTER_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: registerName,
                    email: registerEmail,
                    password: registerPassword,
                }),
            });

            if (response.ok) {
                alert('Registro exitoso. ¡Ahora inicia sesión!');
                setIsLogin(true);
                setLoginEmail(registerEmail);
            } else {
                const errorData = await response.json();
                setRegisterError(errorData.message || 'Error en el registro. Inténtalo de nuevo.');
            }
        } catch (error) {
            setRegisterError('Error de conexión con el servidor.');
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');

        try {
            const response = await fetch(LOGIN_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: loginEmail,
                    password: loginPassword,
                }),
            });

            if (response.ok) {
                const data = await response.json();
                const dummyTokens = 1;
                login(data.userId || 1, data.username || 'Usuario', data.tokens || dummyTokens);

                navigate('/');
            } else {
                setLoginError('Credenciales incorrectas.');
            }
        } catch (error) {
            setLoginError('Error de conexión.');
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
                        <input
                            type="password"
                            placeholder="Contraseña"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            required
                        />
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
                            placeholder="Nombre y Apellidos"
                            value={registerName}
                            onChange={(e) => setRegisterName(e.target.value)}
                            required
                        />
                        <input
                            type="email"
                            placeholder="Correo electrónico"
                            value={registerEmail}
                            onChange={(e) => setRegisterEmail(e.target.value)}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Contraseña (Mayúscula, especial, min 8)"
                            value={registerPassword}
                            onChange={(e) => setRegisterPassword(e.target.value)}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Confirmar Contraseña"
                            value={registerConfirmPassword}
                            onChange={(e) => setRegisterConfirmPassword(e.target.value)}
                            required
                        />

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
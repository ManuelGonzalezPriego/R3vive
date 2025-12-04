import { useState } from 'react';
import '../styles/Login.css'
import '../styles/GlobalStyles.css';

/* ...existing code... */
export default function Auth() {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Login enviado');
    // Aquí llamarás a tu API de login
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Registro enviado');
    // Aquí llamarás a tu API de registro
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        
        {/* Lado Izquierdo (Banner Visual) */}
        <div className="auth-banner">
          <div className="deco-circle" style={{ width: '250px', height: '250px', top: '-80px', left: '-80px' }}></div>
          <div className="deco-circle" style={{ width: '180px', height: '180px', bottom: '-40px', right: '-40px' }}></div>
          
          <i className="fas fa-recycle logo-icon"></i>
          <h2>R3vive</h2>
          <p>La comunidad donde la moda cobra una segunda vida. Únete al movimiento sostenible.</p>
        </div>

        {/* Lado Derecho (Formularios) */}
        <div className="auth-form-container">
          
          {/* Pestañas Login / Registro */}
          <div className="auth-tabs">
            <div 
              className={`auth-tab ${authMode === 'login' ? 'active' : ''}`}
              onClick={() => setAuthMode('login')}
            >
              Inicia sesión
            </div>
            <div 
              className={`auth-tab ${authMode === 'register' ? 'active' : ''}`}
              onClick={() => setAuthMode('register')}
            >
              Regístrate
            </div>
          </div>

          {/* FORMULARIO LOGIN */}
          {authMode === 'login' && (
            <form className="form-view active" onSubmit={handleLogin}>
              <div className="form-group">
                <label>Nick Name</label>
                <input type="text" className="auth-input" placeholder="ej. R3viver<3" required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" className="auth-input" placeholder="ej. usuario@r3vive.com" required />
              </div>
              <div className="form-group">
                <label>Contraseña</label>
                <input type="password" className="auth-input" placeholder="••••••••" required />
              </div>
              
              <a href="#" className="forgot-pass">¿Olvidaste tu contraseña?</a>
              
              <button type="submit" className="btn-full">Entrar</button>
            </form>
          )}

          {/* FORMULARIO REGISTRO */}
          {authMode === 'register' && (
            <form className="form-view active" onSubmit={handleRegister}>
              <div className="form-group">
                <label>Nick Name</label>
                <input type="text" className="auth-input" placeholder="ej. R3viver<3" required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" className="auth-input" placeholder="ej. usuario@r3vive.com" required />
              </div>
              <div className="form-group">
                <label>Contraseña</label>
                <input type="password" className="auth-input" placeholder="Crea una contraseña segura" required />
              </div>
              <div className="form-group">
                <label>Confirmar Contraseña</label>
                <input type="password" className="auth-input" placeholder="Confirma la contraseña insertada" required />
              </div>
              
              <button type="submit" className="btn-full">Crear Cuenta</button>
              
              <p className="terms-text">
                Al registrarte, aceptas nuestros <a href="#">Términos y Condiciones</a> y confirmas que has leído nuestra <a href="#">Política de Privacidad</a>.
              </p>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
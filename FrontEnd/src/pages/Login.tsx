import { useState } from 'react';
import type { CreateUserDTO } from '../models/user/user.model';
import AuthBanner from '../components/ui/AuthBanner';
import AuthTabs from '../components/ui/AuthTabs';
import LoginForm from '../components/common/LoginForm';
import RegisterForm from '../components/common/RegisterForm';
import '../styles/Login.css';
import '../styles/GlobalStyles.css';

interface LoginFormData {
  email: string;
  password: string;
}

export default function Auth() {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Handler para Login
  const handleLogin = (loginData: LoginFormData) => {
    console.log('Login data:', loginData);
    // Aquí llamarás a tu API de login
    // fetch('/api/login', { method: 'POST', body: JSON.stringify(loginData) })
    alert(`Login con email: ${loginData.email}`);
  };

  // Handler para Registro
  const handleRegister = (registerData: CreateUserDTO) => {
    console.log('Register data:', registerData);
    // Aquí llamarás a tu API de registro
    // fetch('/api/register', { method: 'POST', body: JSON.stringify(registerData) })
    //alert(`Registro exitoso para: ${registerData.name}`);
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <AuthBanner />

        <div className="auth-form-container">
          <AuthTabs activeMode={authMode} onModeChange={setAuthMode} />

          {authMode === 'login' ? (
            <LoginForm onSubmit={handleLogin} />
          ) : (
            <RegisterForm onSubmit={handleRegister} />
          )}
        </div>
      </div>
    </div>
  );
}
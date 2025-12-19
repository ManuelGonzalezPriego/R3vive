import React, { useState } from 'react';

interface LoginFormData {
  email: string;
  password: string;
}

interface LoginFormProps {
  onSubmit: (data: LoginFormData) => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSubmit }) => {
  const [loginData, setLoginData] = useState<LoginFormData>({
    email: '',
    password: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(loginData);
  };

  return (
    <form className="form-view active" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Email</label>
        <input 
          type="email" 
          className="auth-input" 
          placeholder="ej. usuario@r3vive.com" 
          value={loginData.email}
          onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
          required 
        />
      </div>
      <div className="form-group">
        <label>Contraseña</label>
        <input 
          type="password" 
          className="auth-input" 
          placeholder="••••••••" 
          value={loginData.password}
          onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
          required 
        />
      </div>
      
      <a href="#" className="forgot-pass">¿Olvidaste tu contraseña?</a>
      
      <button type="submit" className="btn-full">Entrar</button>
    </form>
  );
};

export default LoginForm;
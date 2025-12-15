import React, { useState } from 'react';
import type { CreateUserDTO } from '../../models/user/user.model';

interface RegisterFormProps {
  onSubmit: (data: CreateUserDTO) => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onSubmit }) => {
  const [registerData, setRegisterData] = useState<CreateUserDTO>({
    name: '',
    email: '',
    password: '',
    avatar: '',
    role: 'user'
  });

  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (registerData.password !== confirmPassword) {
      alert('Las contraseñas no coinciden');
      return;
    }

    onSubmit(registerData);
  };

  return (
    <form className="form-view active" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Nombre de Usuario</label>
        <input 
          type="text" 
          className="auth-input" 
          placeholder="ej. R3viver<3" 
          value={registerData.name}
          onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
          required 
        />
      </div>
      <div className="form-group">
        <label>Email</label>
        <input 
          type="email" 
          className="auth-input" 
          placeholder="ej. usuario@r3vive.com" 
          value={registerData.email}
          onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
          required 
        />
      </div>
      <div className="form-group">
        <label>Contraseña</label>
        <input 
          type="password" 
          className="auth-input" 
          placeholder="Crea una contraseña segura" 
          value={registerData.password}
          onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
          required 
        />
      </div>
      <div className="form-group">
        <label>Confirmar Contraseña</label>
        <input 
          type="password" 
          className="auth-input" 
          placeholder="Confirma la contraseña insertada" 
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required 
        />
      </div>
      
      <button type="submit" className="btn-full">Crear Cuenta</button>
      
      <p className="terms-text">
        Al registrarte, aceptas nuestros <a href="#" onClick={(e) => e.preventDefault()}>Términos y Condiciones</a> y confirmas que has leído nuestra <a href="#" onClick={(e) => e.preventDefault()}>Política de Privacidad</a>.
      </p>
    </form>
  );
};

export default RegisterForm;
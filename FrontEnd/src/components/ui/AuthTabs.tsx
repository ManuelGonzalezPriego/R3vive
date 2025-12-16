import React from 'react';

interface AuthTabsProps {
  activeMode: 'login' | 'register';
  onModeChange: (mode: 'login' | 'register') => void;
}

const AuthTabs: React.FC<AuthTabsProps> = ({ activeMode, onModeChange }) => {
  return (
    <div className="auth-tabs">
      <div 
        className={`auth-tab ${activeMode === 'login' ? 'active' : ''}`}
        onClick={() => onModeChange('login')}
      >
        Inicia sesión
      </div>
      <div 
        className={`auth-tab ${activeMode === 'register' ? 'active' : ''}`}
        onClick={() => onModeChange('register')}
      >
        Regístrate
      </div>
    </div>
  );
};

export default AuthTabs;
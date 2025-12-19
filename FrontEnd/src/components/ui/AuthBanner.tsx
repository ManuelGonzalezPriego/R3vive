import React from 'react';

const AuthBanner: React.FC = () => {
  return (
    <div className="auth-banner">
      <div className="deco-circle" style={{ width: '250px', height: '250px', top: '-80px', left: '-80px' }}></div>
      <div className="deco-circle" style={{ width: '180px', height: '180px', bottom: '-40px', right: '-40px' }}></div>
      
      <i className="fas fa-recycle logo-icon"></i>
      <h2>R3vive</h2>
      <p>La comunidad donde la moda cobra una segunda vida. Únete al movimiento sostenible.</p>
    </div>
  );
};

export default AuthBanner;
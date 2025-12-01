

import type { JSX } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import MainLayout from './components/layout/MainLayout';


import Home from './pages/Home';

const LoginPage = () => <div className="auth-container">Página de Login (WIP)</div>;
const RegisterPage = () => <div className="auth-container">Página de Registro (WIP)</div>;
const Profile = () => <div>Página de Perfil (WIP)</div>;
const OutfitDetail = () => <div>Detalle de Outfit (WIP)</div>;
const OutfitsFeed = () => <div>Feed de Outfits (WIP)</div>;



const AppLayoutRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  return <MainLayout>{children}</MainLayout>;
};


function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/" element={<AppLayoutRoute><Home /></AppLayoutRoute>} />
        <Route path="/outfits" element={<AppLayoutRoute><OutfitsFeed /></AppLayoutRoute>} />
        <Route path="/outfit/:id" element={<AppLayoutRoute><OutfitDetail /></AppLayoutRoute>} />
        <Route path="/profile" element={<AppLayoutRoute><Profile /></AppLayoutRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
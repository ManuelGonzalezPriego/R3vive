import type { JSX } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import Home from './pages/Home';
import OutfitDetail from './pages/OutfitDetail';
import { useAuth } from './context/AuthContext';
import { AuthProvider } from './context/AuthContext';
import { FavoritesProvider } from './context/FavouritesContext';
import ProfilePage from './pages/ProfilePage';
import UserWardrobe from './pages/UserWardrobe';
import FavoritesPage from './pages/FavouritePage';

const LoginPage = () => <div className="auth-container">Página de Login (WIP)</div>;
const RegisterPage = () => <div className="auth-container">Página de Registro (WIP)</div>;
const OutfitsFeed = () => <div>Feed de Outfits (WIP)</div>;
const SavedOutfitsPage = () => <div>Outfits Guardados (WIP)</div>;

const AppLayoutRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  return <MainLayout>{children}</MainLayout>;
};

const ProtectedRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const isMockAuthenticated = true;

  if (!isAuthenticated && !isMockAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <AppLayoutRoute>{children}</AppLayoutRoute>;
};


function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <FavoritesProvider>
          <Routes>

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route path="/" element={<AppLayoutRoute><Home /></AppLayoutRoute>} />
            <Route path="/outfits" element={<AppLayoutRoute><OutfitsFeed /></AppLayoutRoute>} />
            <Route path="/item/:id" element={<AppLayoutRoute><OutfitDetail /></AppLayoutRoute>} />

            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/profile/wardrobe" element={<ProtectedRoute><UserWardrobe /></ProtectedRoute>} />
            <Route path="/profile/favorites" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
            <Route path="/profile/saved" element={<ProtectedRoute><SavedOutfitsPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
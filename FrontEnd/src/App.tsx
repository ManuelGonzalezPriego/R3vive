import React, { useState } from "react";
import type { JSX, ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import Home from "./pages/Home";
import OutfitDetail from "./pages/OutfitDetail";
import { useAuth } from "./context/AuthContext";
import { AuthProvider } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import UploadOutfitPage from "./pages/UploadOutfitPage";
import ProfilePage from "./pages/ProfilePage";
import UserWardrobe from "./pages/UserWardrobe";
import OutfitsFeed from "./pages/OutfitsFeed";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminRoute from "./components/adminRoute/AdminRoute";
import SavedOutfitsPage from "./pages/SavedOutfitsPage";
import OutfitDetailPage from "./pages/OutfitDetailPage";
import PostPage from "./pages/PostPage";
import PostDetail from "./pages/PostDetail";
import MisPostsPage from "./pages/MisPostsPage";

interface AppLayoutRouteProps {
  children: ReactNode;
  setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
  searchTerm: string;
}

const AppLayoutRoute: React.FC<AppLayoutRouteProps> = ({
  children,
  setSearchTerm,
}) => {
  return <MainLayout setSearchTerm={setSearchTerm}>{children}</MainLayout>;
};

// ✅ Solo para rutas como /login: si YA estás logueado, fuera
const PublicOnlyRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null; // o spinner
  if (isAuthenticated) return <Navigate to="/" replace />;

  return children;
};

// ✅ Todo lo que NO sea Home/Login, protegido
const ProtectedRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const setSearchTermDummy = () => {};

  if (isLoading) return null; // o spinner

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppLayoutRoute setSearchTerm={setSearchTermDummy} searchTerm={""}>
      {children}
    </AppLayoutRoute>
  );
};

function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const setSearchTermDummy = () => {};

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* ✅ HOME SIEMPRE accesible */}
          <Route
            path="/"
            element={
              <AppLayoutRoute
                setSearchTerm={setSearchTerm}
                searchTerm={searchTerm}
              >
                <Home />
              </AppLayoutRoute>
            }
          />
          {/* ✅ LOGIN solo si NO estás autenticado */}
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <AppLayoutRoute
                  setSearchTerm={setSearchTermDummy}
                  searchTerm={""}
                >
                  <AuthPage />
                </AppLayoutRoute>
              </PublicOnlyRoute>
            }
          />

          {/* ✅ TODO lo demás, solo logueado */}
          <Route
            path="/outfits"
            element={
              <ProtectedRoute>
                <OutfitsFeed />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-new-outfit"
            element={
              <ProtectedRoute>
                <UploadOutfitPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/item/:id"
            element={
              <ProtectedRoute>
                <OutfitDetail />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile/wardrobe"
            element={
              <ProtectedRoute>
                <UserWardrobe />
              </ProtectedRoute>
            }
          />

          {/* ✅ Favoritos eliminado */}

          <Route
            path="/outfit/:id"
            element={
              <ProtectedRoute>
                <OutfitDetailPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/post"
            element={
              <ProtectedRoute>
                <PostPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/post/:id"
            element={
              <ProtectedRoute>
                <PostDetail />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile/saved"
            element={
              <ProtectedRoute>
                <SavedOutfitsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile/posts"
            element={
              <ProtectedRoute>
                <MisPostsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin ya va protegido, pero además lo dejaste envuelto en AppLayoutRoute */}
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AppLayoutRoute
                  setSearchTerm={setSearchTermDummy}
                  searchTerm={""}
                >
                  <AdminUsersPage />
                </AppLayoutRoute>
              </AdminRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<AuthGateFallback />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

// Componente pequeño para decidir el fallback del "*"
const AuthGateFallback = () => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  return <Navigate to={isAuthenticated ? "/" : "/login"} replace />;
};

export default App;

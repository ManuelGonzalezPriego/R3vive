import React, { useState } from "react";
import type { JSX, ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout";
import Home from "./pages/Home";
import OutfitDetail from "./pages/OutfitDetail";
import { useAuth } from "./context/AuthContext";
import { AuthProvider } from "./context/AuthContext";
import { FavoritesProvider } from "./context/FavouritesContext";
import AuthPage from "./pages/AuthPage";
import UploadOutfitPage from "./pages/UploadOutfitPage";
import ProfilePage from "./pages/ProfilePage";
import UserWardrobe from "./pages/UserWardrobe";
import FavoritesPage from "./pages/FavouritePage";
import OutfitsFeed from "./pages/OutfitsFeed";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminRoute from "./components/adminRoute/AdminRoute";

const SavedOutfitsPage = () => <div>Outfits Guardados (WIP)</div>;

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

const ProtectedRoute: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const isMockAuthenticated = true;
  const setSearchTermDummy = () => {};

  if (!isAuthenticated && !isMockAuthenticated) {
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
        <FavoritesProvider>
          <Routes>
            <Route
              path="/login"
              element={
                <AppLayoutRoute
                  setSearchTerm={setSearchTermDummy}
                  searchTerm={""}
                >
                  <AuthPage />
                </AppLayoutRoute>
              }
            />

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

            <Route
              path="/outfits"
              element={
                <AppLayoutRoute
                  setSearchTerm={setSearchTerm}
                  searchTerm={searchTerm}
                >
                  <OutfitsFeed />
                </AppLayoutRoute>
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

            <Route
              path="/item/:id"
              element={
                <AppLayoutRoute
                  setSearchTerm={setSearchTerm}
                  searchTerm={searchTerm}
                >
                  <OutfitDetail />
                </AppLayoutRoute>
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
            <Route
              path="/profile/favorites"
              element={
                <ProtectedRoute>
                  <FavoritesPage />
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

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </FavoritesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

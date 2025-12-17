import React, { createContext, useEffect, useState, useContext } from "react";
import type { UserState, AuthContextType } from "../types/authTypes";
// Asegúrate de importar el tipo de usuario si lo necesitas para tipado estricto, 
// o usa 'any' si prefieres flexibilidad rápida.
import type { ReactNode } from "react";
import { AuthService } from "../services/authService";
import { deleteCookie, getCookie } from "../services/cookieService";

const initialUserState: UserState = {
  id: null,
  username: null,
  isAuthenticated: false,
  tokens: 0,
  isLoading: true,
  user: null,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [userState, setUserState] = useState<UserState>(initialUserState);

  // ✅ Restaurar sesión al recargar (cookie -> /auth/me)
  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      const token = getCookie("accessToken");
      if (!token) {
        if (!cancelled) setUserState((prev) => ({ ...prev, isLoading: false }));
        return;
      }

      try {
        const me = await AuthService.me();
        if (cancelled) return;

        setUserState((prev) => ({
          ...prev,
          id: me.id,
          username: me.username,
          isAuthenticated: true,
          user: me,
          isLoading: false,
        }));
      } catch {
        deleteCookie("accessToken");
        if (!cancelled) setUserState({ ...initialUserState, isLoading: false });
      }
    };

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  // ✅ al hacer login
  const login = async (id: number, username: string, tokens: number) => {
    // set rápido para que la UI responda al instante
    setUserState((prev) => ({
      ...prev,
      id,
      username,
      isAuthenticated: true,
      tokens,
      isLoading: false,
    }));

    // rellenar user completo (avatar, role...)
    try {
      const me = await AuthService.me();
      setUserState((prev) => ({
        ...prev,
        user: me,
        username: me.username ?? prev.username,
        id: me.id ?? prev.id,
      }));
    } catch {
      // si falla, no rompemos la sesión
    }
  };

  const setUser = (u: any) => {
    setUserState((prev) => ({ ...prev, user: u }));
  };

  // ✅ NUEVA FUNCIÓN: Permite actualizar datos parciales (solo avatar, solo nombre, etc.)
  // sin borrar el resto de datos del usuario y actualizando la vista al instante.
  const updateUser = (data: any) => {
    setUserState((prev) => ({
      ...prev,
      // 1. Si viene un username nuevo, actualizamos el nivel superior
      username: data.username ?? prev.username,
      // 2. Mezclamos el objeto usuario existente con los nuevos datos
      user: prev.user ? { ...prev.user, ...data } : prev.user,
    }));
  };

  const logout = () => {
    deleteCookie("accessToken");
    setUserState({ ...initialUserState, isLoading: false });
  };

  const updateTokens = (newTokens: number) => {
    setUserState((prev) => ({
      ...prev,
      tokens: newTokens,
    }));
  };

  // ✅ AÑADIDO 'updateUser' AL VALUE
  const value = { ...userState, login, logout, updateTokens, setUser, updateUser };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined)
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  return context;
};
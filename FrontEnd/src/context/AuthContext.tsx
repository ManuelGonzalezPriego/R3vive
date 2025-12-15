import React, { createContext, useEffect, useState, useContext } from "react";
import type { UserState, AuthContextType } from "../types/authTypes";
import type { ReactNode } from "react";
import { AuthService } from "../services/authService";
import { deleteCookie, getCookie } from "../services/cookieService";

const initialUserState: UserState = {
  id: null,
  username: null,
  isAuthenticated: false,
  tokens: 0,
  isLoading: true, // 👈 NUEVO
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
        // Token inválido/expirado -> limpiar
        deleteCookie("accessToken");
        if (!cancelled) setUserState({ ...initialUserState, isLoading: false });
      }
    };

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = (id: number, username: string, tokens: number) => {
    setUserState((prev) => ({
      ...prev,
      id,
      username,
      isAuthenticated: true,
      tokens,
      isLoading: false,
    }));
  };

  const setUser = (u: any) => {
    setUserState((prev) => ({ ...prev, user: u }));
  };

  const logout = () => {
    deleteCookie("accessToken"); // 👈 IMPORTANTE
    setUserState({ ...initialUserState, isLoading: false });
  };

  const updateTokens = (newTokens: number) => {
    setUserState((prev) => ({
      ...prev,
      tokens: newTokens,
    }));
  };

  const value = { ...userState, login, logout, updateTokens, setUser };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined)
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  return context;
};

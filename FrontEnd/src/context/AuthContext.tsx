import React, { createContext, useState, useContext } from "react";
import type { UserState, AuthContextType } from "../types/authTypes";
import type { ReactNode } from "react";

const initialUserState: UserState = {
    id: null,
    username: null,
    isAuthenticated: false,
    tokens: 0,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [userState, setUserState] = useState<UserState>(initialUserState);

    const login = (id: number, username: string, tokens: number) => {
        setUserState({
            id,
            username,
            isAuthenticated: true,
            tokens,
        });
    };
    const logout = () => {
        setUserState(initialUserState);
    };

    const updateTokens = (newTokens: number) => {
        setUserState(prev => ({
            ...prev,
            tokens: newTokens,
        }));
    }

    const value = {
        ...userState,
        login,
        logout,
        updateTokens
    };
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
};

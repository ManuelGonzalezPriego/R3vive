export interface UserState {
    id: number | null;
    username: string | null;
    isAuthenticated: boolean;
    tokens: number;
}

export interface AuthContextType extends UserState {
    login: (userId: number, username: string, tokens: number) => void;
    logout: () => void;
    //Esto actualiza tokens por ejemplo despues de un intercambio
    updateTokens: (newTokens: number) => void;
}
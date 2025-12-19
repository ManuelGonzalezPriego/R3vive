import type { UserContextDTO } from "./UserContextDTO";

export interface UserState {
  id: number | null;
  username: string | null;
  isAuthenticated: boolean;
  tokens: number;
  isLoading: boolean;
  user: UserContextDTO | null;
}

export interface AuthContextType extends UserState {
  login: (userId: number, username: string, tokens: number) => void;
  logout: () => void;
  updateTokens: (newTokens: number) => void;
  setUser: (u: UserContextDTO | null) => void;
  
  updateUser: (data: Partial<UserContextDTO>) => void;
}

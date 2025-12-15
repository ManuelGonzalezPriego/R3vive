export interface RoleEntity {
  id: number;
  role: string; // "ADMIN" | "USER"
}

export interface UserContextDTO {
  id: number;
  username: string;
  email: string;
  avatar: string;
  role: RoleEntity;
}

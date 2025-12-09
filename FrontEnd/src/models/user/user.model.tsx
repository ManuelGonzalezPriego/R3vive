import type { Role } from "../role/role.model";

export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  role: Role;
}

export interface User extends CreateUserDTO {
  id: number;
  /* garmentIds: string[]; // Lista de prendas del usuario
  outfitIds: string[]; // Lista de outfits 
  postIds: string[]; // lisa de pos */
}

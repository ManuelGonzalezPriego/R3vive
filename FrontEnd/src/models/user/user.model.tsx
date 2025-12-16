import type { Role } from "../role/role.model";

export interface UserDTO {
  username: string;
  email: string;
  password: string;
  avatar?: string;
  role: Role;
  garments:number[];
  outfits:number[];
}
export interface UserContextDTO {
  id: number;
  username: string;
  avatar?: string;
}

export interface CreateUserDTO {
  username: string;
  email: string;
  password: string;
  avatar?: string;
  roleId: number;
}

export interface User extends UserDTO {
  id: number;
  /* garmentIds: string[]; // Lista de prendas del usuario
  outfitIds: string[]; // Lista de outfits 
  postIds: string[]; // lisa de pos */
}

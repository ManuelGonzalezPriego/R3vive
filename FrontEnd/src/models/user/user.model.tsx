export interface CreateUserDTO {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  roleId: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  roleId: string;
}
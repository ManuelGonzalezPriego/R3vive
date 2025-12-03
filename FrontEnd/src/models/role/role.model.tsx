export interface CreateRoleDTO {
  name: string;
}

export interface Role extends CreateRoleDTO {
  _id: string;
  userIds?: string[];
}


import axios from 'axios';
import type { Role } from '../models/role/role.model';
import { postToken } from './cookieService';

const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1/role', // Ajusta tu puerto
  withCredentials: true
});

postToken(api);

export const RoleService = {
    getAll: async () => {
        const response = await api.get<Role[]>('');
        return response.data;
    },

    getOneById: async (id: number) => {
        const response = await api.get<Role>(`/${id}`);
        return response.data;
    }
};

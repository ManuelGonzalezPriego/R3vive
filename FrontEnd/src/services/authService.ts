import axios from 'axios';
import type { Login } from '../models/auth/auth';
import type { Register } from '../models/auth/auth';

const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1/auth' // Ajusta tu puerto
});

export const AuthService = {
    login: async (login: Login) => {
        const response = await api.post<string>('/login', login);
        return response.data;
    },

    register: async (register: Register) => {
        const response = await api.post<string>('/register', register);
        return response.data;
    }
};

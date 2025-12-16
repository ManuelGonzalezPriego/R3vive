import axios from 'axios';
import { postToken } from './cookieService';
import type { CreateLikeDTO } from '../models/like/like.model';

const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1/like', // Ajusta tu puerto
  withCredentials: true
});

postToken(api);

export const LikeService = {
    getNumberLikes: async (id: number) => {
        const response = await api.get<number>(`/count/${id}`);
        return response.data;
    },

    getLikesInPost: async (idUser: number, idPost:number) => {
        const response = await api.get<CreateLikeDTO>(`/${idUser}/${idPost}`);
        return response.data;
    },

    getLikeUser: async (id: number) => {
        const response = await api.get<CreateLikeDTO[]>(`/user/${id}`);
        return response.data;
    },

    getLikePost: async (id: number) => {
        const response = await api.get<CreateLikeDTO[]>(`/post/${id}`);
        return response.data;
    },

    create: async (idUser: number, idPost:number) => {
        const response = await api.post<CreateLikeDTO>(`/${idUser}/${idPost}`);
        return response.data;
    }, 
};

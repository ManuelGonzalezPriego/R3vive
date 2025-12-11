import axios from 'axios';
import type { CreatePostDTO, Post } from '../models/post/post.model';
import { postToken } from './cookieService';

const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1/post',
  withCredentials: true
});

postToken(api);

export const PostService = {
    getAll: async () => {
        const response = await api.get<Post[]>('');
        return response.data;
    },

    getOneById: async (id: number) => {
        const response = await api.get<Post>(`/${id}`);
        return response.data;
    },

    getOneByTitle: async (title: string) => {
        const response = await api.get<Post>(`/title/${title}`);
        return response.data;
    },

    create: async (data: CreatePostDTO) => {
        const response = await api.post<Post>('', data);
        return response.data;
    },

    update: async (id: number, data: CreatePostDTO) => {
        const response = await api.patch<Post>(`/${id}`, data);
        return response.data;
    },

    DeleteById: async (id: number) => {
        const response = await api.delete(`/${id}`);
        return response.data;
    }   
};

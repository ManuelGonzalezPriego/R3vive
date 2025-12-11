import axios from 'axios';
import { postToken } from './cookieService';
import type { CreateGarmentDTO, Garment } from '../models/garment/garment.model';

const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1/garment',
  withCredentials: true
});

postToken(api);

export const GarmentService = {
    getAll: async () => {
        const response = await api.get<Garment[]>('');
        return response.data;
    },

    getOneById: async (id: number) => {
        const response = await api.get<Garment>(`/${id}`);
        return response.data;
    },

    getOneByName: async (name: string) => {
        const response = await api.get<Garment>(`/name/${name}`);
        return response.data;
    },

    create: async (data: CreateGarmentDTO, files: File[]) => {
        const formData = new FormData();
        formData.append(
            'garment', 
            new Blob([JSON.stringify(data)], { type: 'application/json' })
        );

        if (files && files.length > 0) {
            files.forEach((file) => {
                // El backend espera 'images'
                formData.append('images', file);
            });
        }

        const response = await api.post<Garment>('', formData);
        return response.data;
    },
    
    replace: async (id: number, data: CreateGarmentDTO) => {
        const response = await api.put<Garment>(`/${id}`, data);
        return response.data;
    },
    
    patch: async (id: number, data: Partial<CreateGarmentDTO>) => {
        const response = await api.patch<Garment>(`/${id}`, data);
        return response.data;
    },

    DeleteById: async (id: number) => {
        const response = await api.delete(`/${id}`);
        return response.data;
    }   
};

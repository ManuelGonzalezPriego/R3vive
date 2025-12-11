import axios from 'axios';
import type { CreateOutfitDTO, Outfit } from '../models/outfit/outfit.model';
import { postToken } from './cookieService';

const api = axios.create({
  baseURL: 'http://localhost:8080/api/v1/outfit',
  withCredentials: true
});

postToken(api);

export const OutfitService = {
    // @GetMapping
    // public List<Outfit> getOutfits(){
    //     return outfitService.getAllOutfits();
    // }

    // @GetMapping("/{id}")
    // public Outfit getOutfitById(@PathVariable Long id){
    //     return outfitService.getOutfitById(id);
    // }

    // @GetMapping("/name/{name}")
    // public Outfit getOutfitByName(@PathVariable String name){
    //     return outfitService.getOutfitByName(name);
    // }

    

    // getAll: async () => {
    //     const response = await api.get<Outfit[]>('');
    //     return response.data;
    // },

    // getOneById: async (id: number) => {
    //     const response = await api.get<Outfit>(`/${id}`);
    //     return response.data;
    // },

    // getOneByTitle: async (title: string) => {
    //     const response = await api.get<Outfit>(`/title/${title}`);
    //     return response.data;
    // },

    create: async (data: CreateOutfitDTO, files: File[]) => {
        const formData = new FormData();

        formData.append('outfit', new Blob([JSON.stringify(data)], { type: 'application/json' }));

        if (files && files.length > 0) {
            files.forEach((file) => {
                formData.append('images', file);
            });
        }

        const response = await api.post<Outfit>('', formData);
        return response.data;
    },

    update: async (id: number, data: CreateOutfitDTO) => {
        const response = await api.patch<Outfit>(`/${id}`, data);
        return response.data;
    },

    DeleteById: async (id: number) => {
        const response = await api.delete(`/${id}`);
        return response.data;
    }   
};

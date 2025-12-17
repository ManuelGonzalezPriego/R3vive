import axios from "axios";
import { postToken } from "./cookieService";
import type { CreateOutfitDTO, Outfit } from "../models/outfit/outfit.model";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1/outfit",
  withCredentials: true,
});

postToken(api);

export const OutfitService = {
  getAll: async () => {
    const response = await api.get<Outfit[]>("");
    return response.data;
  },

  getOneById: async (id: number) => {
    const response = await api.get<Outfit>(`/${id}`);
    return response.data;
  },

  getOneByName: async (name: string) => {
    const response = await api.get<Outfit>(`/name/${name}`);
    return response.data;
  },

  create: async (data: CreateOutfitDTO, files: File[]) => {
    const formData = new FormData();

    // Enviamos el objeto JSON como string
    formData.append(
      "outfit",
      new Blob([JSON.stringify(data)], { type: "application/json" })
    );

    if (files && files.length > 0) {
      files.forEach((file) => {
        formData.append("images", file);
      });
    }

    console.log("Enviando outfit:", data);
    const response = await api.post<Outfit>("", formData);
    console.log("Outfit creado:", response.data);
    return response.data;
  },

  update: async (id: number, data: CreateOutfitDTO) => {
    const response = await api.patch<Outfit>(`/${id}`, data);
    return response.data;
  },

  DeleteById: async (id: number) => {
    const response = await api.delete(`/${id}`);
    return response.data;
  },
};
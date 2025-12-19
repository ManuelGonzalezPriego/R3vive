import axios from "axios";
import type { CreateTypeDTO, Type } from "../models/type/type.model";
import { postToken } from "./cookieService";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1/type", // Ajusta tu puerto
  withCredentials: true,
});

postToken(api);

export const TypeService = {
  getAll: async () => {
    const response = await api.get<Type[]>("");
    return response.data;
  },
  getOneById: async (id: number) => {
    const response = await api.get<Type>(`/${id}`);
    return response.data;
  },

  create: async (data: string) => {
    const response = await api.post<Type>("", data, {
      headers: { "Content-Type": "text/plain" },
    });
    return response.data;
  },

  DeleteById: async (id: number) => {
    const response = await api.delete(`/${id}`);
    return response.data;
  },
};

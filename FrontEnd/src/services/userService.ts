import axios from "axios";
import type { CreateUserDTO, User } from "../models/user/user.model";
import { postToken } from "./cookieService";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1/user",
  withCredentials: true,
});

postToken(api);

export const UserService = {
  getAll: async () => {
    const response = await api.get<User[]>("");
    return response.data;
  },

  getOneById: async (id: number) => {
    const response = await api.get(`/id/${id}`);
    return response.data;
  },

  getOneByName: async (name: string) => {
    const response = await api.get(`/name/${name}`);
    return response.data;
  },

  getOneByEmail: async (email: string) => {
    const encodedEmail = encodeURIComponent(email);
    const response = await api.get(`/email/${encodedEmail}`); // ✅ FIX
    return response.data;
  },

  create: async (data: CreateUserDTO) => {
    const response = await api.post<User>("", data);
    return response.data;
  },

  update: async (id: number, data: CreateUserDTO) => {
    const response = await api.patch<User>(`/${id}`, data);
    return response.data;
  },

  DeleteById: async (id: number) => {
    const response = await api.delete(`/${id}`);
    return response.data;
  },
  getAllContext: async () => {
    const response = await api.get("/context");
    return response.data;
  },
};

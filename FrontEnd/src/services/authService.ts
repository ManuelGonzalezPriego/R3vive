import axios from "axios";
import type { Login } from "../models/auth/auth";
import type { Register } from "../models/auth/auth";
import { createCookie, deleteCookie } from "./cookieService";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1/auth", // Ajusta tu puerto
});

interface Token {
  token: string;
}

export const AuthService = {
  login: async (login: Login) => {
    const response = await api.post<Token>("/login", login);
    createCookie(response.data.token);
    return response.data.token;
  },

  register: async (register: Register) => {
    const response = await api.post<Token>("/register", register);
    createCookie(response.data.token);
    return response.data.token;
  },

  logOut: async () => {
    deleteCookie("accessToken");
    window.location.href = "/";
  },
};

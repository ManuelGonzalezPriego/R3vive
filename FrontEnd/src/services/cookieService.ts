import type { AxiosInstance } from "axios";

function getCookie (name: string): string | undefined {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift();
    return undefined;
};

export function postToken(api: AxiosInstance){
    api.interceptors.request.use((config) => {
        // Leemos el token de las cookies
        const token = getCookie('accessToken');

        // Si existe, lo inyectamos en la cabecera Authorization
        if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        }
        
        return config;
    }, 
    (error) => {
        return Promise.reject(error);
    });
}

export function deleteCookie(name: string) {
    // Es IMPORTANTE que el Path coincida con el que usaste al crearla (Path=/)
    document.cookie = `${name}=; Path=/; Max-Age=0`;
}

export function createCookie(name: string) {
    document.cookie = `accessToken=${name}; Path=/; Max-Age=3600`;
}


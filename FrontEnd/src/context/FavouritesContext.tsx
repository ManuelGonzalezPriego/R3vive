import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ProductCardData } from '../types/dataTypes';
import { mockProducts } from '../services/dataService';
import type { ReactNode } from 'react';
// CLAVE para localStorage
const LOCAL_STORAGE_KEY = 'r3viveFavorites';

// Función para obtener el estado inicial desde localStorage
const getInitialFavorites = (): ProductCardData[] => {
    const savedFavorites = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedFavorites) {
        // Devuelve el estado guardado si existe
        return JSON.parse(savedFavorites) as ProductCardData[];
    }
    // Si no hay nada guardado, devuelve un array vacío
    return [];
};

interface FavoritesContextType {
    favorites: ProductCardData[];
    toggleFavorite: (productId: number) => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {

    const [favorites, setFavorites] = useState<ProductCardData[]>(getInitialFavorites);

    useEffect(() => {
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(favorites));
        } catch (error) {
            console.error("Error guardando favoritos en localStorage:", error);
        }
    }, [favorites]);

    const toggleFavorite = (productId: number) => {
        // Encontrar el item original (simula la interacción con la BD)
        const itemToToggle = mockProducts.find(p => p.id === productId);

        if (!itemToToggle) return;

        setFavorites(prevFavorites => {
            const isCurrentlyFavorite = prevFavorites.some(p => p.id === productId);

            if (isCurrentlyFavorite) {
                // Eliminar de favoritos
                return prevFavorites.filter(p => p.id !== productId);
            } else {
                // Añadir a favoritos, asegurando que sea una copia con la propiedad de favorito
                return [...prevFavorites, { ...itemToToggle, isFavorite: true }];
            }
        });
    };

    return (
        <FavoritesContext.Provider value={{ favorites, toggleFavorite }}>
            {children}
        </FavoritesContext.Provider>
    );
};

export const useFavorites = () => {
    const context = useContext(FavoritesContext);
    if (context === undefined) {
        throw new Error('useFavorites debe ser usado dentro de un FavoritesProvider');
    }
    return context;
};
import type { ProductCardData } from '../types/dataTypes';
import type { WardrobeItem } from '../types/WardrobeItem';

export const mockProducts: ProductCardData[] = [
    { id: 1, name: "Nike Vintage", price: 0.0, size: "M / 38", isExchange: false, icon: "tshirt", imageColor: "#fab1a0" },
    { id: 2, name: "Adidas Forum", price: null, size: "39", isExchange: true, icon: "shoe-prints", imageColor: "#74b9ff" },
    { id: 3, name: "Gucci Bag", price: 0.0, size: "Unica", isExchange: false, icon: "shopping-bag", imageColor: "#a29bfe" },
    { id: 4, name: "Gorra NY", price: 0.0, size: "L", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    { id: 5, name: "Gorra NY", price: 0.0, size: "L", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    { id: 6, name: "Nike Vintage", price: 0.0, size: "M / 38", isExchange: false, icon: "tshirt", imageColor: "#fab1a0" },
    { id: 7, name: "Adidas Forum", price: null, size: "39", isExchange: true, icon: "shoe-prints", imageColor: "#74b9ff" },
    { id: 8, name: "Gucci Bag", price: 0.0, size: "Unica", isExchange: false, icon: "shopping-bag", imageColor: "#a29bfe" },
    { id: 9, name: "Gorra NY", price: 0.0, size: "L", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    { id: 10, name: "Gorra NY", price: 0.0, size: "L", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    { id: 11, name: "Inspiración", price: null, size: "", isExchange: false, icon: "camera", imageColor: "var(--dark)" }
];

export const getItemById = (id: number): ProductCardData | undefined => {
    return mockProducts.find(product => product.id === id);
};


// Lista completa de items (simula la BD)
export const FullWardrobe: WardrobeItem[] = [
    { id: 101, name: "Sombrero de paja", price: 0, size: "L", isExchange: true, icon: "hat-cowboy", imageColor: "#e6e9d0" },
    { id: 102, name: "Gafas de sol vintage", price: 15, size: "Única", isExchange: false, icon: "glasses", imageColor: "#b2bec3" },
    { id: 103, name: "Cazadora denim", price: 50, size: "M", isExchange: false, icon: "tshirt", imageColor: "#45aaf2" },
    { id: 104, name: "Bufanda lana", price: 10, size: "Única", isExchange: false, icon: "shopping-bag", imageColor: "#fab1a0" },
    { id: 105, name: "Zapatillas Urban", price: 80, size: "42", isExchange: false, icon: "shoe-prints", imageColor: "#74b9ff" },
    { id: 106, name: "Jersey navideño", price: 20, size: "XL", isExchange: false, icon: "tshirt", imageColor: "#a29bfe" },
    { id: 107, name: "Cinturón de cuero", price: 30, size: "90", isExchange: false, icon: "hat-cowboy", imageColor: "#55efc4" },
    // Más items...
];

// Función para obtener la previsualización (Últimos 5)
export const getLatestWardrobeItems = (count: number = 5): WardrobeItem[] => {
    return FullWardrobe.slice(0, count); // Toma los primeros 5 para la previsualización
};
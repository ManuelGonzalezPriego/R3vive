import type { ProductCardData } from '../types/dataTypes';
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
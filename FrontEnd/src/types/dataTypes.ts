export interface ProductCardData {
    id: number;
    name: string;
    price: number | null; // Precio en euros (null si es intercambio)
    size: string;
    isExchange: boolean; // True si es solo intercambio
    imageColor: string; // De mientras que no hay foto
    icon: string;
    isFavorite?: boolean;
    description?: string;
    brand?: string;
}
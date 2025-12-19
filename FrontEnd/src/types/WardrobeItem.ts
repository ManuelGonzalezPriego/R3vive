import type { Garment } from "../models/garment/garment.model";

export interface WardrobeItem {
    id: number;
    name: string;
    price: number | null;
    size: string;
    isExchange: boolean;
    imageColor: string;
    icon: string;
    product: Garment;
}
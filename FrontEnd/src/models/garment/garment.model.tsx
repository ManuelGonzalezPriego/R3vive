export interface GarmentDTO {
  name: string;
  size: string;
  available:boolean;
  types: number[];
  price: number;
  userId: number;
  imageUrls?: string[];
}

export interface CreateGarmentDTO {
  name: string;
  size: string;
  available:boolean;
  types: number[];
  price: number;
  userId: number;
}

export interface Garment extends GarmentDTO {
  id: number;
}

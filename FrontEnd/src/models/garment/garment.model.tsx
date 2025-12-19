export interface CreateGarmentDTO {
  name: string;
  size: string;
  available: boolean;
  types: number[];
  price: number;
  userId: number;
  outfitId?: number;
  imageUrls?: string[];
}

export interface Garment extends CreateGarmentDTO {
  id: number;
}

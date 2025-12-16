export interface CreateOutfitDTO {
  name: string;
  userId: number;
  garmentIds: number[];
}

export interface Outfit {
  id: number;
  name: string;
  userId: number;
  garmentIds: number[];
  imageUrls: string[];
}

export interface CreateOutfitDTO {
  name: string;
  garmentIds: string[];
  userId: string;
  description?: string;
  image?: string;
}

export interface Outfit extends CreateOutfitDTO {
  _id: string;
}
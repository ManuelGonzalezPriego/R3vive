export interface TagDTO {
  id?: number; 
  garmentId: number;
  x: number;
  y: number;
}

export interface CreateOutfitDTO {
  name: string;
  userId: number;
  garmentIds: number[];
  tags: TagDTO[]; 
}

export interface Outfit extends CreateOutfitDTO {
  id: number;
  imageUrls: string[];
}
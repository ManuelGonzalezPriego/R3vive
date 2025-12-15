import type { Garment } from "../garment/garment.model";
import type { User } from "../user/user.model";

export interface OutfitDTO {
  name: string;
  garments: Garment[];
  user: User;
  imageUrls?: string[];
}

export interface CreateOutfitDTO {
  name: string;
  garmentIds: number[];
  userId: number;
}


export interface Outfit extends OutfitDTO {
  id: number;
}

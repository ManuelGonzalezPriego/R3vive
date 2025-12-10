import type { Garment } from "../garment/garment.model";
import type { User } from "../user/user.model";

export interface CreateOutfitDTO {
  name: string;
  garments: Garment[];
  user: User;
  image?: string;
}

export interface Outfit extends CreateOutfitDTO {
  id: number;
}

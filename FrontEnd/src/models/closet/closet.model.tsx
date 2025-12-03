export interface CreateClosetDTO {
  name?: string;
  userId: string;
  garmentIds: string[];
  outfitIds: string[];
}

export interface Closet extends CreateClosetDTO {
  _id: string;
}
export interface CreateGarmentDTO {
  name: string;
  price: number;
  userId: string;
  typeId: string;
  image?: string;
  tags?: string[];
}

export interface Garment extends CreateGarmentDTO {
  _id: string;
}
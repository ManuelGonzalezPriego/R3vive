export interface CreateGarmentDTO {
  name: string;
  size: string;
  types: number[];
  price: number;
  userId: number;
}

export interface Garment extends CreateGarmentDTO {
  id: number;
}

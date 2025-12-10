export interface CreateGarmentDTO {
  name: string;
  types: number[];
  price: number;
  userId: number;
}

export interface Garment extends CreateGarmentDTO {
  id: number;
}

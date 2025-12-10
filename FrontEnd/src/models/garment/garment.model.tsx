export interface CreateGarmentDTO {
  name: string;
  size: string;
  available:boolean;
  types: number[];
  price: number;
  userId: number;
}

export interface Garment extends CreateGarmentDTO {
  id: number;
}

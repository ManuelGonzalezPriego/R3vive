export interface CreateTypeDTO {
  name: string;
}

export interface Type extends CreateTypeDTO {
  id: number;
  garmentIds?: string[];
}
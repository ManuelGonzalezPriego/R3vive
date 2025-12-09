export interface CreateTypeDTO {
  name: string;
  garmentIds?: string[];
}

export interface Type extends CreateTypeDTO {
  id: number;
}

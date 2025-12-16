export interface CreateTypeDTO {
  type: string;
  garmentIds?: string[];
}

export interface Type extends CreateTypeDTO {
  id: number;
}

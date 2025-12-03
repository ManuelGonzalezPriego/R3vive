export interface CreateTypeDTO {
  name: string;
}

export interface Type extends CreateTypeDTO {
  _id: string;
  garmentIds?: string[];
}
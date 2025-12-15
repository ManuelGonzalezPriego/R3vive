export interface CreatePostDTO {
  title: string;
  description?: string;
  date: string;
  outfitId?: number;
  likes?: number;
}

export interface Post extends CreatePostDTO {
  id: number;
}

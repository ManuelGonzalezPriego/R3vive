export interface CreatePostDTO {
  title: string;
  description?: string;
  date: string;
  outfitId: string;
  authorId: string;
  published: boolean;
}

export interface Post extends CreatePostDTO {
  id: number;
}
export interface CreatePostDTO {
  title: string;
  description: string;
  date: string;
  outfitId: number;
  authorId: string;
}

export interface Post extends CreatePostDTO {
  id: number;
}

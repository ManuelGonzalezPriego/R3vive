export interface CreatePostDTO {
  title: string;
  description?: string;
  date: string;
  outfitId: string;
  authorId: string;
  published: boolean;
}

export interface Post extends CreatePostDTO {
  _id: string;
}
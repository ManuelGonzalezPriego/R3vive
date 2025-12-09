export interface CreateLikeDTO {
  userId: number;
  postId: number;
  liked: boolean;
}

export interface Like extends CreateLikeDTO {
  id: number;
}

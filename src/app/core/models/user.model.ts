export interface UserProfile {
  id: number;
  username: string;
  profileImage?: string | null;
  region?: string | null;
  bio?: string | null;
  recipeCount: number;
}

export interface UpdateProfileRequest {
  region: string | null;
  bio: string | null;
}

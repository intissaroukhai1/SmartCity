export interface CategoryDto {
  id: number;
  nom: string;
  description?: string;
  createdAt: string;
}

export interface CreateCategoryDto {
  nom: string;
  description?: string;
}

export interface UpdateCategoryDto {
  nom: string;
  description?: string;
}
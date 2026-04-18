export interface UserDto {
  id: number;
  nom: string;
  email: string;
  role: 'Citizen' | 'Agent' | 'Admin' | string;
  createdAt: string;
}

export interface CreateUserDto {
  nom: string;
  email: string;
  motDePasse: string;
  role: string;
}

export interface UpdateUserDto {
  nom: string;
  email: string;
  motDePasse?: string;
  role: string;
}
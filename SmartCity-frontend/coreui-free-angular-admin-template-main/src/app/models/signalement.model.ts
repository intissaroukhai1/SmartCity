export interface Signalement {
  id?: number;
  description: string;
  statut: string;
  dateCreation?: string;
  latitude: number;
  longitude: number;
  userId?: number;
  user?: {
    id?: number;
    nom?: string;
    email?: string;
    role?: string;
  };
}
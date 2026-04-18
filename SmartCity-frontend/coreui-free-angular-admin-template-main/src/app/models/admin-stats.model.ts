export interface StatItem {
  nom: string;
  total: number;
}

export interface AdminStats {
  totalSignalements: number;
  parCategorie: StatItem[];
  parZone: StatItem[];
}
export interface User {
  id: number;
  nom: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  token_type: string;
  user: User;
}

export interface Project {
  id: number;
  titre: string;
  slug: string;
  resume: string;
  description?: string;
  url_miniature?: string;
  url_demo?: string;
  url_github?: string;
  technologies: string[];
  mis_en_avant: boolean;
  ordre_affichage: number;
  est_publie: boolean;
  cree_le?: string;
  mis_a_jour_le?: string;
}

export interface Skill {
  id: number;
  nom: string;
  categorie: 'Frontend' | 'Backend' | 'DevOps' | 'Database' | 'Architecture' | string;
  niveau_maitrise: number; // 0-100%
  url_icone?: string;
  ordre_affichage: number;
  est_visible: boolean;
}

export interface Experience {
  id: number;
  titre_poste: string;
  entreprise: string;
  lieu?: string;
  type_contrat: string;
  date_debut: string;
  date_fin?: string | null;
  en_cours: boolean;
  description?: string;
  realisations?: string[];
  technologies?: string[];
  ordre_affichage: number;
}

export interface ContactMessagePayload {
  nom_expediteur: string;
  email_expediteur: string;
  sujet?: string;
  contenu: string;
}

export interface Message {
  id: number;
  nom_expediteur: string;
  email_expediteur: string;
  sujet?: string;
  contenu: string;
  est_lu: boolean;
  lu_le?: string | null;
  cree_le: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}

export interface User {
  id: number;
  nom: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  token_type: 'Bearer';
  user: User;
}

export interface Project {
  id: number;
  titre: string;
  slug: string;
  resume: string;
  description: string | null;
  url_miniature: string | null;
  url_demo: string | null;
  url_github: string | null;
  technologies: string[];
  mis_en_avant: boolean;
  ordre_affichage: number;
  est_publie: boolean;
  cree_le: string | null;
  mis_a_jour_le: string | null;
}

export interface Skill {
  id: number;
  nom: string;
  categorie: string;
  niveau_maitrise: number;
  url_icone: string | null;
  ordre_affichage: number;
  est_visible: boolean;
}

export interface Experience {
  id: number;
  titre_poste: string;
  entreprise: string;
  lieu: string | null;
  type_contrat: string | null;
  date_debut: string;
  date_fin: string | null;
  en_cours: boolean;
  description: string | null;
  realisations: string[];
  technologies: string[];
  ordre_affichage: number;
}

export interface ProjectPayload {
  titre: string;
  slug?: string | null;
  resume: string;
  description?: string | null;
  miniature?: File | null;
  url_demo?: string | null;
  url_github?: string | null;
  technologies?: string[];
  mis_en_avant?: boolean;
  ordre_affichage?: number;
  est_publie?: boolean;
}

export interface SkillPayload {
  nom: string;
  categorie: string;
  niveau_maitrise: number;
  icone?: File | null;
  ordre_affichage?: number;
  est_visible?: boolean;
}

export interface ExperiencePayload {
  titre_poste: string;
  entreprise: string;
  lieu?: string | null;
  type_contrat?: string | null;
  date_debut: string;
  date_fin?: string | null;
  en_cours?: boolean;
  description?: string | null;
  realisations?: string[];
  technologies?: string[];
  ordre_affichage?: number;
}

export interface LoginPayload {
  email: string;
  mot_de_passe: string;
}

export interface ContactMessagePayload {
  nom_expediteur: string;
  email_expediteur: string;
  sujet?: string | null;
  contenu: string;
}

export interface ContactMessageResponse {
  success: boolean;
  message: string;
  id: number;
}

export interface Message {
  id: number;
  nom_expediteur: string;
  email_expediteur: string;
  sujet: string | null;
  contenu: string;
  est_lu: boolean;
  lu_le: string | null;
  cree_le: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}

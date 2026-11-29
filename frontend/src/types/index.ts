export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  token_type: string;
  user: User;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description?: string;
  thumbnail_url?: string;
  demo_url?: string;
  github_url?: string;
  technologies: string[];
  featured: boolean;
  display_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Skill {
  id: number;
  name: string;
  category: 'Frontend' | 'Backend' | 'DevOps' | 'Database' | 'Architecture' | string;
  proficiency: number; // 0-100%
  icon_url?: string;
  display_order: number;
  is_visible: boolean;
}

export interface Experience {
  id: number;
  role_title: string;
  company: string;
  location?: string;
  employment_type: string;
  start_date: string;
  end_date?: string | null;
  is_current: boolean;
  description?: string;
  achievements?: string[];
  technologies?: string[];
  display_order: number;
}

export interface ContactMessagePayload {
  sender_name: string;
  sender_email: string;
  subject?: string;
  content: string;
}

export interface Message {
  id: number;
  sender_name: string;
  sender_email: string;
  subject?: string;
  content: string;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success?: boolean;
}

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { 
  Project, 
  ProjectPayload,
  Skill, 
  SkillPayload,
  Experience, 
  ExperiencePayload,
  ContactMessagePayload, 
  ContactMessageResponse,
  Message,
  AuthResponse,
  LoginPayload,
  User,
} from '../types';

/**
 * Client Axios unifié pour le frontend.
 * Gère le baseURL, l'injection automatique du token Sanctum et la gestion des 401.
 */
const api = axios.create({
  // Laravel mounts routes/api.php at /api; include that suffix in VITE_API_BASE_URL in production.
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

const toFormData = <T extends object>(payload: T): FormData => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined) return;

    if (Array.isArray(value)) {
      value.forEach((item) => formData.append(`${key}[]`, String(item)));
    } else if (typeof File !== 'undefined' && value instanceof File) {
      formData.append(key, value);
    } else {
      formData.append(key, value === null ? '' : String(value));
    }
  });

  return formData;
};

// Intercepteur pour injecter le Bearer token sur les requêtes protégées
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('portfolio_auth_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour intercepter les erreurs d'authentification
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('portfolio_auth_token');
      localStorage.removeItem('portfolio_auth_user');
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// =============================================================================
// API Endpoints - Espace Public
// =============================================================================
export const publicApi = {
  getProjects: async (): Promise<Project[]> => {
    const { data } = await api.get<{ data: Project[] }>('/v1/projects');
    return data.data;
  },

  getProjectBySlug: async (slug: string): Promise<Project> => {
    const { data } = await api.get<{ data: Project }>(`/v1/projects/${slug}`);
    return data.data;
  },

  getSkills: async (): Promise<Skill[]> => {
    const { data } = await api.get<{ data: Skill[] }>('/v1/skills');
    return data.data;
  },

  getExperiences: async (): Promise<Experience[]> => {
    const { data } = await api.get<{ data: Experience[] }>('/v1/experiences');
    return data.data;
  },

  sendContactMessage: async (payload: ContactMessagePayload): Promise<ContactMessageResponse> => {
    const { data } = await api.post<ContactMessageResponse>('/v1/contact', payload);
    return data;
  },
};

// =============================================================================
// API Endpoints - Espace Administration (Sanctum)
// =============================================================================
export const adminApi = {
  login: async (credentials: LoginPayload): Promise<AuthResponse> => {
    const { data } = await api.post<AuthResponse>('/admin/login', credentials);
    return data;
  },

  logout: async (): Promise<void> => {
    await api.post('/admin/logout');
  },

  getMe: async (): Promise<{ user: User }> => {
    const { data } = await api.get<{ user: User }>('/admin/me');
    return data;
  },

  // Projects CRUD
  getProjects: async (): Promise<Project[]> => {
    const { data } = await api.get<{ data: Project[] }>('/admin/projects');
    return data.data;
  },

  createProject: async (payload: ProjectPayload): Promise<Project> => {
    const formData = toFormData(payload);
    const { data } = await api.post<{ data: Project }>('/admin/projects', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  updateProject: async (id: number, payload: ProjectPayload): Promise<Project> => {
    const formData = toFormData(payload);
    formData.append('_method', 'PUT');
    const { data } = await api.post<{ data: Project }>(`/admin/projects/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  deleteProject: async (id: number): Promise<void> => {
    await api.delete(`/admin/projects/${id}`);
  },

  // Skills CRUD
  getSkills: async (): Promise<Skill[]> => {
    const { data } = await api.get<{ data: Skill[] }>('/admin/skills');
    return data.data;
  },

  createSkill: async (payload: SkillPayload): Promise<Skill> => {
    const formData = toFormData(payload);
    const { data } = await api.post<{ data: Skill }>('/admin/skills', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  updateSkill: async (id: number, payload: SkillPayload): Promise<Skill> => {
    const formData = toFormData(payload);
    formData.append('_method', 'PUT');
    const { data } = await api.post<{ data: Skill }>(`/admin/skills/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  deleteSkill: async (id: number): Promise<void> => {
    await api.delete(`/admin/skills/${id}`);
  },

  // Experiences CRUD
  getExperiences: async (): Promise<Experience[]> => {
    const { data } = await api.get<{ data: Experience[] }>('/admin/experiences');
    return data.data;
  },

  createExperience: async (payload: ExperiencePayload): Promise<Experience> => {
    const { data } = await api.post<{ data: Experience }>('/admin/experiences', payload);
    return data.data;
  },

  updateExperience: async (id: number, payload: ExperiencePayload): Promise<Experience> => {
    const { data } = await api.put<{ data: Experience }>(`/admin/experiences/${id}`, payload);
    return data.data;
  },

  deleteExperience: async (id: number): Promise<void> => {
    await api.delete(`/admin/experiences/${id}`);
  },

  // Messages
  getMessages: async (): Promise<Message[]> => {
    const { data } = await api.get<{ data: Message[] }>('/admin/messages');
    return data.data;
  },

  markMessageRead: async (id: number): Promise<Message> => {
    const { data } = await api.patch<{ data: Message }>(`/admin/messages/${id}/read`);
    return data.data;
  },

  deleteMessage: async (id: number): Promise<void> => {
    await api.delete(`/admin/messages/${id}`);
  },
};

export default api;

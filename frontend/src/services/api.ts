import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const apiClient = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

// Attach JWT token from localStorage to every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
apiClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) {
        try {
          const res = await axios.post(`${API_URL}/auth/refresh/`, { refresh });
          localStorage.setItem('access_token', res.data.access);
          error.config.headers.Authorization = `Bearer ${res.data.access}`;
          return apiClient.request(error.config);
        } catch {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/';
        }
      }
    }
    return Promise.reject(error);
  }
);

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_superuser: boolean;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
  role: 'TIER_1' | 'TIER_2' | 'MANAGER';
  role_display: string;
  created_at: string;
}

export interface Message {
  id: string;
  ticket: string;
  sender: 'CUSTOMER' | 'AGENT' | 'SYSTEM';
  content: string;
  created_at: string;
}

export interface AISuggestion {
  id: string;
  ticket: string;
  suggested_reply: string;
  confidence_score: number;
  classification_reason: string;
  sentiment?: string;
  summary?: string;
  created_at: string;
}

export interface TicketListEntry {
  id: string;
  title: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  status_display: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  priority_display: string;
  category: 'BILLING' | 'TECHNICAL' | 'ACCOUNT' | 'GENERAL' | 'UNCLASSIFIED';
  category_display: string;
  customer_name: string;
  customer_email: string;
  assigned_agent: string | null;
  assigned_agent_name: string | null;
  ai_confidence: number | null;
  created_at: string;
}

export interface TicketDetail {
  id: string;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  status_display: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  priority_display: string;
  category: 'BILLING' | 'TECHNICAL' | 'ACCOUNT' | 'GENERAL' | 'UNCLASSIFIED';
  category_display: string;
  customer_name: string;
  customer_email: string;
  assigned_agent: string | null;
  assigned_agent_details: Agent | null;
  messages: Message[];
  ai_suggestion: AISuggestion | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardMetrics {
  total_tickets: number;
  category_distribution: Record<string, number>;
  priority_distribution: Record<string, number>;
  status_distribution: Record<string, number>;
  daily_volume_trends: { date: string; count: number }[];
  agent_workloads: Record<string, number>;
  average_response_time_hours: number;
}

// ─── API Service ──────────────────────────────────────────────────────────────

export const apiService = {
  // Auth
  login: async (username: string, password: string): Promise<{ access: string; refresh: string }> => {
    const res = await apiClient.post('/auth/login/', { username, password });
    return res.data;
  },
  register: async (data: {
    username: string; email: string;
    first_name: string; last_name: string;
    password: string; password2: string;
  }): Promise<AuthUser> => {
    const res = await apiClient.post('/auth/register/', data);
    return res.data;
  },
  getMe: async (): Promise<AuthUser> => {
    const res = await apiClient.get('/auth/me/');
    return res.data;
  },

  // Tickets (agent portal — all tickets)
  getTickets: async (): Promise<TicketListEntry[]> => {
    const res = await apiClient.get<{ results: TicketListEntry[] }>('/tickets/');
    return res.data.results;
  },
  getTicket: async (id: string): Promise<TicketDetail> => {
    const res = await apiClient.get<TicketDetail>(`/tickets/${id}/`);
    return res.data;
  },
  createTicket: async (data: Partial<TicketDetail>): Promise<TicketDetail> => {
    const res = await apiClient.post<TicketDetail>('/tickets/', data);
    return res.data;
  },
  updateTicketStatus: async (id: string, status: string): Promise<TicketDetail> => {
    const res = await apiClient.patch<TicketDetail>(`/tickets/${id}/`, { status });
    return res.data;
  },
  assignTicket: async (id: string, agentId: string | null): Promise<TicketDetail> => {
    const res = await apiClient.patch<TicketDetail>(`/tickets/${id}/`, { assigned_agent: agentId });
    return res.data;
  },

  // Customer — my tickets only
  getMyTickets: async (): Promise<TicketListEntry[]> => {
    const res = await apiClient.get<{ results: TicketListEntry[] }>('/my-tickets/');
    return res.data.results;
  },
  getMyTicket: async (id: string): Promise<TicketDetail> => {
    const res = await apiClient.get<TicketDetail>(`/my-tickets/${id}/`);
    return res.data;
  },
  createMyTicket: async (data: { title: string; description: string }): Promise<TicketDetail> => {
    const res = await apiClient.post<TicketDetail>('/my-tickets/', data);
    return res.data;
  },

  // Messages
  createMessage: async (ticketId: string, sender: 'CUSTOMER' | 'AGENT', content: string): Promise<Message> => {
    const res = await apiClient.post<Message>('/messages/', { ticket: ticketId, sender, content });
    return res.data;
  },

  // AI
  regenerateAISuggestion: async (ticketId: string, tone?: string): Promise<AISuggestion> => {
    const res = await apiClient.post<AISuggestion>(`/tickets/${ticketId}/suggest-reply/`, { tone });
    return res.data;
  },

  // Agents
  getAgents: async (): Promise<Agent[]> => {
    const res = await apiClient.get<{ results: Agent[] }>('/agents/');
    return res.data.results;
  },

  // Analytics
  getAnalytics: async (): Promise<DashboardMetrics> => {
    const res = await apiClient.get<DashboardMetrics>('/analytics/dashboard/');
    return res.data;
  },
};

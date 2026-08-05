import { config } from '../config';
import type {
  AuthResponse,
  Chat,
  CreateChatPayload,
  LoginCredentials,
  Message,
  User,
  UsersResponse,
} from '../types';

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = config.apiBaseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Request failed');
    }

    return response.json();
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async logout(): Promise<void> {
    return this.request<void>('/auth/logout', {
      method: 'POST',
    });
  }

  async getProfile(): Promise<User> {
    return this.request<User>('/auth/profile');
  }

  async getUsers(params: {
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<UsersResponse> {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.page) query.set('page', String(params.page));
    if (params.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return this.request<UsersResponse>(`/users${qs ? `?${qs}` : ''}`);
  }

  async getMyChats(): Promise<Chat[]> {
    return this.request<Chat[]>('/chats/mine');
  }

  async createChat(payload: CreateChatPayload): Promise<Chat> {
    return this.request<Chat>('/chats', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getMessages(chatId: string): Promise<Message[]> {
    return this.request<Message[]>(`/chats/${chatId}/messages`);
  }
}

export const api = new ApiService();

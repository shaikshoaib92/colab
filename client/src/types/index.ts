export interface User {
  id: string;
  firstName: string;
  lastName: string;
  organizationId: string;
  roleId: string;
}

export interface UserListItem {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  profile: string | null;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

export interface UsersResponse {
  data: UserListItem[];
  pagination: PaginationInfo;
}

export interface ChatUser {
  id: string;
  chatId: string;
  userId: string;
  user: UserListItem;
  joinedAt: string;
  leftAt: string | null;
}

export interface Chat {
  id: string;
  type: 'direct' | 'group';
  name: string | null;
  createdBy: string;
  creator?: UserListItem;
  chatUsers: ChatUser[];
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string | null;
  createdAt: string;
  sender?: UserListItem;
}

export interface CreateChatPayload {
  id?: string;
  type: 'direct' | 'group';
  name?: string;
  createdBy: string;
  userIds?: string[];
}

export interface SendMessagePayload {
  chatId: string;
  senderId: string;
  text: string;
}

export interface NotificationPayload {
  chatId: string;
  messageId: string;
  senderId: string;
  senderName: string;
  preview: string;
  createdAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

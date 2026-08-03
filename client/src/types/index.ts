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

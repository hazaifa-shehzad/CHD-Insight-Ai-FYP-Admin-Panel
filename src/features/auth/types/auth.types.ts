export type AdminRole = "super_admin" | "admin";

export interface AuthenticatedAdmin {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  permissions: string[];
  avatarUrl?: string | null;
  lastLoginAt?: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponse {
  user: AuthenticatedAdmin;
  accessToken?: string;
  expiresAt?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface AuthMessageResponse {
  message: string;
}

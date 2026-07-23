export type AdminRole = "SUPER_ADMIN" | "ADMIN" | "SUPPORT_ADMIN";

export interface AdminIdentity {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: AdminRole;
  avatarUrl?: string | null;
}

export interface AdminSession {
  admin: AdminIdentity;
  expiresAt: string;
}

const SESSION_STORAGE_KEY = "chd-insight-admin-session";
const SESSION_CHANGED_EVENT = "chd-admin:session-changed";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function isAdminRole(value: unknown): value is AdminRole {
  return value === "SUPER_ADMIN" || value === "ADMIN" || value === "SUPPORT_ADMIN";
}

function isAdminSession(value: unknown): value is AdminSession {
  if (!value || typeof value !== "object") {
    return false;
  }

  const session = value as Partial<AdminSession>;
  const admin = session.admin as Partial<AdminIdentity> | undefined;

  return Boolean(
    admin &&
      typeof admin.id === "string" &&
      typeof admin.email === "string" &&
      typeof admin.firstName === "string" &&
      typeof admin.lastName === "string" &&
      isAdminRole(admin.role) &&
      typeof session.expiresAt === "string",
  );
}

export function isAdminSessionExpired(session: AdminSession): boolean {
  const expiresAt = Date.parse(session.expiresAt);
  return !Number.isFinite(expiresAt) || expiresAt <= Date.now();
}

export function getAdminSession(): AdminSession | null {
  if (!isBrowser()) {
    return null;
  }

  const serializedSession = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!serializedSession) {
    return null;
  }

  try {
    const session: unknown = JSON.parse(serializedSession);

    if (!isAdminSession(session) || isAdminSessionExpired(session)) {
      clearAdminSession();
      return null;
    }

    return session;
  } catch {
    clearAdminSession();
    return null;
  }
}

export function setAdminSession(session: AdminSession): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new CustomEvent(SESSION_CHANGED_EVENT, { detail: session }));
}

export function clearAdminSession(): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(SESSION_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(SESSION_CHANGED_EVENT, { detail: null }));
}

export function subscribeToAdminSession(
  listener: (session: AdminSession | null) => void,
): () => void {
  if (!isBrowser()) {
    return () => undefined;
  }

  const handleSessionChange = (event: Event): void => {
    if (event instanceof CustomEvent) {
      listener(isAdminSession(event.detail) ? event.detail : null);
      return;
    }

    listener(getAdminSession());
  };

  const handleStorage = (event: StorageEvent): void => {
    if (event.key === SESSION_STORAGE_KEY) {
      listener(getAdminSession());
    }
  };

  window.addEventListener(SESSION_CHANGED_EVENT, handleSessionChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(SESSION_CHANGED_EVENT, handleSessionChange);
    window.removeEventListener("storage", handleStorage);
  };
}

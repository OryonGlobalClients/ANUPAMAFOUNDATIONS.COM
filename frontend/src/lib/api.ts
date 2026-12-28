const DEFAULT_PROD_API_BASE = "https://anupamafoundations-com.onrender.com";

function resolveApiBase(): string {
  const envBase = import.meta.env.VITE_API_BASE_URL?.trim();
  if (envBase) return envBase.replace(/\/+$/, "");

  if (
    import.meta.env.PROD &&
    typeof window !== "undefined" &&
    !["localhost", "127.0.0.1"].includes(window.location.hostname)
  ) {
    return DEFAULT_PROD_API_BASE;
  }

  return "";
}

const API_BASE = resolveApiBase();

const ADMIN_TOKEN_KEY = "anupama_admin_token";
const MEMBER_TOKEN_KEY = "anupama_member_token";

export function setAuthToken(kind: "admin" | "member", token?: string): void {
  if (typeof window === "undefined") return;
  const key = kind === "admin" ? ADMIN_TOKEN_KEY : MEMBER_TOKEN_KEY;
  if (token) {
    window.localStorage.setItem(key, token);
  } else {
    window.localStorage.removeItem(key);
  }
}

export function clearAuthToken(kind: "admin" | "member"): void {
  setAuthToken(kind, undefined);
}

function getAuthTokenForPath(path: string): string | null {
  if (typeof window === "undefined") return null;
  if (path.startsWith("/api/auth/member")) {
    return window.localStorage.getItem(MEMBER_TOKEN_KEY);
  }
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalizedPath}`;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (!headers.has("Authorization")) {
    const token = getAuthTokenForPath(path);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }
  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
  });
}

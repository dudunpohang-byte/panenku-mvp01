/**
 * API Configuration untuk Panenku App
 * 
 * Development: localhost
 * Production: tunnel/public URL
 */

// Untuk akses publik, gunakan URL API yang di-deploy
// Untuk development lokal, gunakan localhost
const DEV_API = import.meta.env.VITE_API_URL || "http://localhost:4000";
const PROD_API = import.meta.env.VITE_API_URL || "http://localhost:4000";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

function getBaseUrl(): string {
  return typeof window !== "undefined" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1"
    ? PROD_API
    : DEV_API;
}

export const API_BASE_URL = getBaseUrl();

function getSupabaseHeaders() {
  return {
    "Content-Type": "application/json",
    apikey: SUPABASE_ANON_KEY || "",
    Authorization: `Bearer ${SUPABASE_ANON_KEY || ""}`,
  };
}

async function fetchFromSupabase<T>(path: string): Promise<T> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Supabase config not available");
  }

  if (path === "/api/health") {
    return { ok: true, source: "supabase-rest", time: new Date().toISOString() } as T;
  }

  if (path.startsWith("/api/products")) {
    const idMatch = path.match(/^\/api\/products\/([^/]+)$/);
    const suffix = idMatch ? `products?id=eq.${idMatch[1]}&select=*` : "products?select=*";
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${suffix}`, {
      headers: getSupabaseHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Supabase Error: ${res.status} ${res.statusText}`);
    }
    const data = await res.json();
    return (idMatch ? data[0] ?? null : data) as T;
  }

  if (path.startsWith("/api/users")) {
    const idMatch = path.match(/^\/api\/users\/([^/]+)$/);
    const suffix = idMatch ? `users?id=eq.${idMatch[1]}&select=*` : "users?select=*";
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${suffix}`, {
      headers: getSupabaseHeaders(),
    });
    if (!res.ok) {
      throw new Error(`Supabase Error: ${res.status} ${res.statusText}`);
    }
    const data = await res.json();
    return (idMatch ? data[0] ?? null : data) as T;
  }

  throw new Error("Unsupported Supabase route");
}

export async function apiGet<T>(path: string): Promise<T> {
  if (path.startsWith("/api/health") || path.startsWith("/api/products") || path.startsWith("/api/users")) {
    try {
      return await fetchFromSupabase<T>(path);
    } catch {
      // Fallback to the existing backend URL if Supabase is unavailable.
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error(`API Error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export async function apiPost<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`API Error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

// Helper untuk fetch dengan auth
export async function apiGetWithAuth<T>(path: string, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE_URL}${path}`, { headers });
  if (!res.ok) {
    throw new Error(`API Error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}
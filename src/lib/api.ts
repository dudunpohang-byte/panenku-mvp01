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

function getBaseUrl(): string {
  return typeof window !== "undefined" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1"
    ? PROD_API
    : DEV_API;
}

export const API_BASE_URL = getBaseUrl();

export async function apiGet<T>(path: string): Promise<T> {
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
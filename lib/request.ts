"use client";

import { apiUrl } from "@/lib/api";

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; status: number; message: string; body: Record<string, unknown> | null };

// Client-side JSON request through apiUrl() (forwards ?simulate=).
export async function request<T>(
  path: string,
  fallback: string,
  init?: { method?: string; body?: unknown },
): Promise<Result<T>> {
  try {
    const res = await fetch(apiUrl(path), {
      method: init?.method ?? "GET",
      cache: "no-store",
      headers: init?.body !== undefined ? { "content-type": "application/json" } : undefined,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const obj = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
      const message = obj && typeof obj.message === "string" ? obj.message : fallback;
      return { ok: false, status: res.status, message, body: obj };
    }
    return { ok: true, data: body as T };
  } catch {
    return { ok: false, status: 0, message: "Can't reach the server. Check your connection and try again.", body: null };
  }
}

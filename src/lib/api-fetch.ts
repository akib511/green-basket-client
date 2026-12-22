"use client";

import { authClient } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let cachedToken: string | null = null;
let cachedExpiry = 0;
let pendingToken: Promise<string | null> | null = null;

function getTokenExpiry(token: string): number {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return typeof payload.exp === "number" ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

function clearAuthToken() {
  cachedToken = null;
  cachedExpiry = 0;
  pendingToken = null;
}

async function getAuthToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  if (cachedToken && cachedExpiry - 60_000 > Date.now()) {
    return cachedToken;
  }

  if (!pendingToken) {
    pendingToken = (async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          clearAuthToken();
          return null;
        }

        cachedToken = data.token;
        cachedExpiry = getTokenExpiry(data.token);
        return cachedToken;
      } catch {
        clearAuthToken();
        return null;
      } finally {
        pendingToken = null;
      }
    })();
  }

  return pendingToken;
}

function isBackendRequest(input: RequestInfo | URL): boolean {
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;

  if (/^https?:\/\//i.test(url)) {
    try {
      return new URL(url).origin === new URL(API_BASE_URL).origin;
    } catch {
      return false;
    }
  }

  return url.startsWith("/api/") && !url.startsWith("/api/auth/");
}

export async function apiFetch(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<Response> {
  if (!isBackendRequest(input)) {
    return fetch(input, init);
  }

  const token = await getAuthToken();
  const headers = new Headers(init.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response = await fetch(input, { ...init, headers });

  if (response.status === 401) {
    const previousToken = token;
    clearAuthToken();
    const freshToken = await getAuthToken();

    if (freshToken && freshToken !== previousToken) {
      headers.set("Authorization", `Bearer ${freshToken}`);
      response = await fetch(input, { ...init, headers });
    }
  }

  const method = (init.method || "GET").toUpperCase();
  const isMutation = method !== "GET" && method !== "HEAD";

  if (isMutation && response.status === 401) {
    showToast.error("Session expired", "Please log in again to continue.", "api-auth-error");
  } else if (isMutation && response.status === 403) {
    showToast.error("Permission denied", "You don't have permission for this action.", "api-auth-error");
  }

  return response;
}

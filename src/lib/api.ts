const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface ManagerContext {
  manager: {
    id: string;
    name: string;
    email: string;
    role: string;
    photoURL: string | null;
  };
  store: {
    id: string;
    name: string;
    status: string;
  };
}

export async function fetchManagerContext(): Promise<ApiResponse<ManagerContext>> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/manager/me`, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Failed to fetch manager context",
        error: data.error,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching manager context",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
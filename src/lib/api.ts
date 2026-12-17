const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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

export interface ManagerDashboardStats {
  products: {
    total: number;
    available: number;
    lowStock: number;
    outOfStock: number;
  };
}

export async function fetchManagerContext(): Promise<
  ApiResponse<ManagerContext>
> {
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

export async function fetchManagerDashboardStats(): Promise<
  ApiResponse<ManagerDashboardStats>
> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/manager/dashboard`,
      {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || "Failed to fetch dashboard statistics",
        error: data.error,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching dashboard statistics",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
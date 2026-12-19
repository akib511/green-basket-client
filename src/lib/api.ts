export const API_BASE_URL =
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

export interface CartItem {
  productId: string;
  productName: string;
  imageUrl: string;
  storeId: string;
  storeName: string;
  managerId: string;
  categoryId: string;
  price: number;
  originalPrice: number;
  unit: string;
  quantity: number;
  addedAt: string;
}

export interface CartData {
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
  totalItems: number;
}

export interface NotificationUnreadCount {
  count: number;
}

// Notify Navbar and other cart components
function notifyCartUpdated(data?: CartData) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("cart-updated", {
        detail: data,
      }),
    );
  }
}

// Shared response handler
async function getResponse<T>(
  response: Response,
  fallbackMessage: string,
): Promise<ApiResponse<T>> {
  try {
    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || fallbackMessage,
        error: data.error,
      };
    }

    return data;
  } catch {
    return {
      success: false,
      message: fallbackMessage,
    };
  }
}

// Manager Context
export async function fetchManagerContext(): Promise<
  ApiResponse<ManagerContext>
> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/manager/me`, {
      credentials: "include",
    });

    return getResponse<ManagerContext>(
      response,
      "Failed to fetch manager context",
    );
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching manager context",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Manager Dashboard Statistics
export async function fetchManagerDashboardStats(): Promise<
  ApiResponse<ManagerDashboardStats>
> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/manager/dashboard`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

    return getResponse<ManagerDashboardStats>(
      response,
      "Failed to fetch dashboard statistics",
    );
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching dashboard statistics",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Get Cart
export async function fetchCart(): Promise<ApiResponse<CartData>> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/cart`, {
      credentials: "include",
      cache: "no-store",
    });

    return getResponse<CartData>(response, "Failed to fetch cart");
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching cart",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Get Unread Notification Count
export async function fetchUnreadNotificationCount(
  role: "customer" | "manager" | "admin" = "customer",
): Promise<ApiResponse<NotificationUnreadCount>> {
  try {
    const base = role === "manager" || role === "admin" ? role : "customer";
    const response = await fetch(
      `${API_BASE_URL}/api/${base}/notifications/unread-count`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

    return getResponse<NotificationUnreadCount>(
      response,
      "Failed to fetch unread notification count",
    );
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching notification count",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Add Product to Cart
export async function addToCart(
  productId: string,
  quantity = 1,
): Promise<ApiResponse<CartData>> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/cart/items`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ productId, quantity }),
    });

    const result = await getResponse<CartData>(
      response,
      "Failed to add product to cart",
    );

    if (result.success) {
      notifyCartUpdated(result.data);
    }

    return result;
  } catch (error) {
    return {
      success: false,
      message: "Network error while adding product to cart",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Update Cart Item Quantity
export async function updateCartItem(
  productId: string,
  quantity: number,
): Promise<ApiResponse<CartData>> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/cart/items/${encodeURIComponent(productId)}`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity }),
      },
    );

    const result = await getResponse<CartData>(
      response,
      "Failed to update cart item",
    );

    if (result.success) {
      notifyCartUpdated(result.data);
    }

    return result;
  } catch (error) {
    return {
      success: false,
      message: "Network error while updating cart",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Remove Product from Cart
export async function removeCartItem(
  productId: string,
): Promise<ApiResponse<CartData>> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/cart/items/${encodeURIComponent(productId)}`,
      {
        method: "DELETE",
        credentials: "include",
      },
    );

    const result = await getResponse<CartData>(
      response,
      "Failed to remove cart item",
    );

    if (result.success) {
      notifyCartUpdated(result.data);
    }

    return result;
  } catch (error) {
    return {
      success: false,
      message: "Network error while removing cart item",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Clear Cart
export async function clearCart(): Promise<ApiResponse<CartData>> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/cart`, {
      method: "DELETE",
      credentials: "include",
    });

    const result = await getResponse<CartData>(
      response,
      "Failed to clear cart",
    );

    if (result.success) {
      notifyCartUpdated(result.data);
    }

    return result;
  } catch (error) {
    return {
      success: false,
      message: "Network error while clearing cart",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
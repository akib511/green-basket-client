import { apiFetch } from "@/lib/api-fetch";
import { authClient } from "@/lib/auth-client";
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  code?: string;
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
    const response = await apiFetch(`${API_BASE_URL}/api/manager/me`, {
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
    const response = await apiFetch(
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
    const response = await apiFetch(`${API_BASE_URL}/api/cart`, {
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
    const response = await apiFetch(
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
    const { data: activeSession } = await authClient.getSession();
    if (!activeSession?.user) {
      return {
        success: false,
        message: "Please log in to add products to your cart.",
        code: "LOGIN_REQUIRED",
      };
    }

    const response = await apiFetch(`${API_BASE_URL}/api/cart/items`, {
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
    const response = await apiFetch(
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
    const response = await apiFetch(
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
    const response = await apiFetch(`${API_BASE_URL}/api/cart`, {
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

// Special Offers Product
export interface SpecialOfferProduct {
  _id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  image?: string;
  price: number;
  discountPrice: number;
  discountPercentage: number;
  categoryName?: string;
  categoryId?: string;
  stock: number;
  status: string;
}

// Fetch Special Offers
export async function fetchSpecialOffers(): Promise<
  ApiResponse<{ products: SpecialOfferProduct[] }>
> {
  try {
    const response = await apiFetch(
      `${API_BASE_URL}/api/shop/special-offers`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

    return getResponse<{ products: SpecialOfferProduct[] }>(
      response,
      "Failed to fetch special offers",
    );
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching special offers",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Popular Product
export interface PopularProduct {
  _id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  image?: string;
  images?: string[];
  price: number;
  discountPrice?: number;
  categoryName?: string;
  categoryId?: string;
  stock: number;
  unit: string;
  status: string;
  totalSold: number;
}

// Fetch Popular Products
export async function fetchPopularProducts(): Promise<
  ApiResponse<{
    products: PopularProduct[];
    totalProducts: number;
  }>
> {
  try {
    const response = await apiFetch(
      `${API_BASE_URL}/api/shop/popular-products`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

    return getResponse<{
      products: PopularProduct[];
      totalProducts: number;
    }>(response, "Failed to fetch popular products");
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching popular products",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Featured Product
export interface FeaturedProduct {
  _id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  image?: string;
  images?: string[];
  price: number;
  discountPrice?: number;
  categoryName?: string;
  categoryId?: string;
  stock: number;
  unit: string;
  status: string;
  isFeatured: boolean;
}

// Fetch Featured Products
export async function fetchFeaturedProducts(): Promise<
  ApiResponse<{
    products: FeaturedProduct[];
    totalProducts: number;
  }>
> {
  try {
    const response = await apiFetch(
      `${API_BASE_URL}/api/shop/featured-products`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

    return getResponse<{
      products: FeaturedProduct[];
      totalProducts: number;
    }>(response, "Failed to fetch featured products");
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching featured products",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Top Customer
export interface TopCustomer {
  _id: string;
  name: string;
  photoURL?: string;
  totalProductsPurchased: number;
}

// Fetch Top 4 Customers
export async function fetchTopCustomers(): Promise<
  ApiResponse<{
    customers: TopCustomer[];
    totalCustomers: number;
  }>
> {
  try {
    const response = await apiFetch(
      `${API_BASE_URL}/api/shop/top-customers`,
      {
        credentials: "include",
        cache: "no-store",
      },
    );

    return getResponse<{
      customers: TopCustomer[];
      totalCustomers: number;
    }>(response, "Failed to fetch top customers");
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching top customers",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Homepage Customer Reviews
export interface HomeReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  customerName: string;
  customerPhoto?: string;
}

// Fetch Latest Customer Reviews
export async function fetchHomeReviews(): Promise<
  ApiResponse<HomeReview[]>
> {
  try {
    const response = await apiFetch(
      `${API_BASE_URL}/api/reviews/home`,
      {
        cache: "no-store",
      },
    );

    return getResponse<HomeReview[]>(
      response,
      "Failed to fetch customer reviews",
    );
  } catch (error) {
    return {
      success: false,
      message: "Network error while fetching customer reviews",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
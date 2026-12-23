"use client";

import { apiFetch } from "@/lib/api-fetch";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";
import {
  fetchManagerDashboardStats,
  type ManagerDashboardStats,
} from "@/lib/api";
import { showToast } from "@/lib/toast";
import {
  Store,
  Package,
  Plus,
  ShoppingBag,
  CheckCircle2,
  CircleAlert,
  Boxes,
  Clock3,
  ArrowUpRight,
  ArrowRight,
  ChartNoAxesCombined,
  RefreshCw,
  MapPin,
  Phone,
  Image as ImageIcon,
  FileText,
  Loader2,
  AlertCircle,
  Wallet,
  TrendingUp,
  Truck,
  CalendarDays,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface StoreInfo {
  id?: string;
  name: string;
  description: string;
  logoURL: string;
  address: string;
  contactNumber: string;
  category: string;
  status: string;
  registrationStatus: string;
  rejectionReason: string;
}

interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  totalSales: number;
  pendingAmount: number;
}

interface ManagerOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  items?: { productName: string; quantity: number }[];
}

interface SalesPoint {
  label: string;
  fullLabel: string;
  value: number;
}

const initialStoreForm = {
  name: "",
  description: "",
  logoURL: "",
  address: "",
  contactNumber: "",
  category: "",
};

const categories = [
  "Fruits & Vegetables",
  "Dairy & Eggs",
  "Meat & Fish",
  "Grocery & Essentials",
  "Snacks & Beverages",
  "Bakery",
  "Other",
];

const metrics = [
  {
    title: "Total Products",
    key: "total",
    description: "Products in your store",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Available Products",
    key: "available",
    description: "Currently available",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Low Stock",
    key: "lowStock",
    description: "Need restocking (1–10)",
    icon: CircleAlert,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Out of Stock",
    key: "outOfStock",
    description: "Currently unavailable",
    icon: Boxes,
    color: "bg-red-50 text-red-600",
  },
] as const;

const initialOrderStats: OrderStats = {
  totalOrders: 0,
  pendingOrders: 0,
  confirmedOrders: 0,
  processingOrders: 0,
  shippedOrders: 0,
  deliveredOrders: 0,
  totalSales: 0,
  pendingAmount: 0,
};

const formatPrice = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const orderStatusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-violet-50 text-violet-700",
  shipped: "bg-orange-50 text-orange-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-rose-50 text-rose-700",
};

const getOrderStatusStyle = (status: string) =>
  orderStatusStyles[status] || "bg-slate-100 text-slate-600";

const buildSalesSeries = (
  orders: ManagerOrder[],
  days: number,
  now: Date | null,
): SalesPoint[] => {
  if (!now) return [];

  const today = new Date(now.getTime());
  today.setHours(23, 59, 59, 999);

  const rangeStart = new Date(today);
  rangeStart.setDate(rangeStart.getDate() - days + 1);
  rangeStart.setHours(0, 0, 0, 0);

  const bucketSize = Math.ceil(days / 7);
  const series: SalesPoint[] = [];

  for (let offset = 0; offset < days; offset += bucketSize) {
    const bucketStart = new Date(rangeStart);
    bucketStart.setDate(rangeStart.getDate() + offset);

    const bucketEnd = new Date(rangeStart);
    bucketEnd.setDate(rangeStart.getDate() + offset + bucketSize);

    const value = orders.reduce((total, order) => {
      const createdAt = new Date(order.createdAt);
      return createdAt >= bucketStart && createdAt < bucketEnd
        ? total + Number(order.totalAmount || 0)
        : total;
    }, 0);

    const endLabel = new Date(bucketEnd);
    endLabel.setDate(endLabel.getDate() - 1);

    series.push({
      label: bucketStart.toLocaleDateString("en-BD", {
        day: "numeric",
        month: "short",
      }),
      fullLabel: `${formatDate(bucketStart.toISOString())} – ${formatDate(
        endLabel.toISOString(),
      )}: ${formatPrice(value)}`,
      value,
    });
  }

  return series;
};

export default function ManagerDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [store, setStore] = useState<StoreInfo | null>(null);
  const [dashboardStats, setDashboardStats] =
    useState<ManagerDashboardStats | null>(null);
  const [orderStats, setOrderStats] = useState<OrderStats>(initialOrderStats);
  const [recentOrders, setRecentOrders] = useState<ManagerOrder[]>([]);

  const [formData, setFormData] = useState(initialStoreForm);
  const [salesDays, setSalesDays] = useState(7);
  const [today, setToday] = useState<Date | null>(null);

  const [isLoadingStore, setIsLoadingStore] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [storeError, setStoreError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const userId = (session?.user as { id?: string } | undefined)?.id;
  const role = normalizeRole(
    (session?.user as { role?: string } | undefined)?.role
  );

  const isApproved =
    store?.status === "active" &&
    store?.registrationStatus === "approved";

  const isPendingApproval =
    store?.registrationStatus === "pending";

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (role !== "manager") {
      router.replace(getDashboardPathForRole(role));
    }
  }, [isPending, session?.user, role, router]);

  // Load manager store information
  const hasLoadedStoreRef = useRef(false);

  useEffect(() => {
    if (!userId || role !== "manager") return;

    let isMounted = true;

    const loadStore = async (attempt = 0) => {
      const shouldBlock = !hasLoadedStoreRef.current;
      if (shouldBlock) {
        setIsLoadingStore(true);
      }
      setStoreError("");

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/manager/store`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load store information."
          );
        }

        if (!isMounted) return;

        const storeData = result.data?.store as StoreInfo | null;

        setStore(storeData);
        hasLoadedStoreRef.current = true;

        if (storeData) {
          setFormData({
            name: storeData.name || "",
            description: storeData.description || "",
            logoURL: storeData.logoURL || "",
            address: storeData.address || "",
            contactNumber: storeData.contactNumber || "",
            category: storeData.category || "",
          });
        }
      } catch (error) {
        if (!isMounted) return;

        const message =
          error instanceof Error
            ? error.message
            : "Failed to load store information.";

        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
          if (isMounted) {
            await loadStore(attempt + 1);
          }
          return;
        }

        if (hasLoadedStoreRef.current) {
          showToast.error("Failed to refresh store info", message);
        } else {
          setStoreError(message);
        }
      } finally {
        if (isMounted && !hasLoadedStoreRef.current) {
          setIsLoadingStore(false);
        } else if (isMounted) {
          setIsLoadingStore(false);
        }
      }
    };

    void loadStore();

    return () => {
      isMounted = false;
    };
  }, [userId, role]);

  // Load product, order and revenue data only after store approval.
  const loadDashboardData = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoadingStats(true);
      setIsLoadingOrders(true);
    }

    setStatsError("");
    setOrdersError("");

    try {
      const [productResult, ordersResponse, statsResponse] =
        await Promise.all([
          fetchManagerDashboardStats(),
          apiFetch(`${API_BASE_URL}/api/orders/manager`, {
            credentials: "include",
            cache: "no-store",
          }),
          apiFetch(`${API_BASE_URL}/api/orders/manager/stats`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

      let loadError = "";

      if (productResult.success && productResult.data) {
        setDashboardStats(productResult.data);
      } else {
        loadError =
          productResult.message || "Failed to load product statistics.";
        setStatsError(loadError);
      }

      const ordersResult = await ordersResponse.json();
      const statsResult = await statsResponse.json();
      let ordersSectionFailed = false;

      if (ordersResponse.ok && Array.isArray(ordersResult.data)) {
        setRecentOrders(ordersResult.data);
      } else {
        ordersSectionFailed = true;
        if (!loadError) {
          loadError = ordersResult.message || "Failed to load recent orders.";
        }
        setOrdersError(
          ordersResult.message || "Failed to load recent orders."
        );
      }

      if (statsResponse.ok && statsResult.data) {
        setOrderStats(statsResult.data);
      } else if (!ordersSectionFailed) {
        const message =
          statsResult.message || "Failed to load order statistics.";
        if (!loadError) loadError = message;
        setOrdersError(message);
      }

      if (loadError) {
        showToast.error("Failed to load dashboard data", loadError);
      } else if (showRefresh) {
        showToast.success("Dashboard refreshed");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to load dashboard data. Please try again.";

      setStatsError(message);
      setOrdersError(message);
      showToast.error("Failed to load dashboard data", message);
    } finally {
      setIsLoadingStats(false);
      setIsLoadingOrders(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isApproved) return;

    const timer = window.setTimeout(() => {
      loadDashboardData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isApproved, loadDashboardData]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setToday(new Date());
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const salesSeries = useMemo(
    () => buildSalesSeries(recentOrders, salesDays, today),
    [recentOrders, salesDays, today]
  );

  const handleInputChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Submit store registration
  const handleStoreSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSubmitError("");

    if (
      !formData.name.trim() ||
      !formData.description.trim() ||
      !formData.address.trim() ||
      !formData.contactNumber.trim() ||
      !formData.category
    ) {
      setSubmitError("Please complete all required fields.");
      showToast.error("Missing required fields", "Please complete all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiFetch(
        `${API_BASE_URL}/api/manager/store`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            description: formData.description.trim(),
            logoURL: formData.logoURL.trim(),
            address: formData.address.trim(),
            contactNumber: formData.contactNumber.trim(),
            category: formData.category,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Store registration failed."
        );
      }

      const savedStore = result.data?.store as StoreInfo | undefined;

      setStore(
        savedStore || {
          id: store?.id,
          ...formData,
          status: "pending",
          registrationStatus: "pending",
          rejectionReason: "",
        }
      );

      showToast.success(
        "Store registration submitted",
        "Your store is awaiting admin approval."
      );
    } catch (error) {
      showToast.error(
        "Failed to submit store registration",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if ((isPending && !session?.user) || (!isPending && (!session?.user || role !== "manager"))) {
    return (
      <div className="flex min-h-[calc(100vh-76px)] items-center justify-center">
        <div className="text-sm font-medium text-gray-500">
          Loading your dashboard...
        </div>
      </div>
    );
  }

  const user = session!.user as { name?: string | null };

  // Loading store information
  if (isLoadingStore) {
    return (
      <div className="flex min-h-[calc(100vh-76px)] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-gray-500">
          <Loader2 size={20} className="animate-spin text-green-700" />
          Loading your store information...
        </div>
      </div>
    );
  }

  if (storeError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto text-red-600" size={32} />
          <h2 className="mt-4 text-lg font-bold text-red-800">
            Unable to Load Store
          </h2>
          <p className="mt-2 text-sm text-red-700">{storeError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-green-800"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Store registration and approval screen
  if (!isApproved) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-7 lg:px-9">
        <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-green-800 via-green-700 to-green-600 p-7 text-white shadow-lg shadow-green-900/10 sm:p-9">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-green-50">
            <Store size={14} />
            GreenBasket Store Registration
          </div>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Welcome, {user.name?.split(" ")[0] || "Manager"}!
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-green-100">
            Set up your grocery store and start selling on GreenBasket.
            Store registration is completely free. Your store will be
            available after admin approval.
          </p>
        </section>

        {isPendingApproval ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-7 sm:p-9">
            <div className="flex flex-col items-center text-center">
              <div className="rounded-2xl bg-amber-100 p-4 text-amber-700">
                <Clock3 size={35} />
              </div>

              <h2 className="mt-5 text-xl font-extrabold text-gray-900">
                Registration Under Review
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-gray-600">
                Your store registration has been submitted successfully.
                Our admin team will review your information. You will be
                able to manage products after approval.
              </p>

              <span className="mt-5 rounded-full bg-amber-100 px-5 py-2 text-xs font-bold uppercase tracking-wide text-amber-800">
                Pending Approval
              </span>

              <div className="mt-7 w-full max-w-md rounded-xl border border-amber-200 bg-white p-5 text-left">
                <p className="text-xs font-semibold text-gray-400">
                  STORE NAME
                </p>
                <p className="mt-1 font-bold text-gray-900">
                  {store?.name}
                </p>

                <p className="mt-4 text-xs font-semibold text-gray-400">
                  BUSINESS CATEGORY
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-700">
                  {store?.category}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            {store?.registrationStatus === "rejected" && (
              <div className="mb-7 rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-red-800">
                  <AlertCircle size={18} />
                  Store Registration Rejected
                </div>

                <p className="mt-2 text-sm leading-6 text-red-700">
                  {store.rejectionReason ||
                    "Your store registration was rejected. Please update your information and submit again."}
                </p>

                <p className="mt-3 text-xs font-medium text-red-600">
                  Update the information below and resubmit your
                  registration.
                </p>
              </div>
            )}

            <div className="mb-7">
              <h2 className="text-xl font-extrabold text-gray-900">
                Register Your Store
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Fill in your business information to register your store.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                <CheckCircle2 size={15} />
                100% Free Store Registration
              </div>
            </div>

            <form onSubmit={handleStoreSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Store Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Store
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your store name"
                      required
                      maxLength={100}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="category"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Business Category{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  >
                    <option value="">Select business category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Store Description{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FileText
                      size={18}
                      className="absolute left-3 top-4 text-gray-400"
                    />
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe your grocery store and the products you offer..."
                      required
                      rows={4}
                      maxLength={1000}
                      className="w-full resize-none rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="logoURL"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Store Logo URL{" "}
                    <span className="text-xs font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>
                  <div className="relative">
                    <ImageIcon
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="logoURL"
                      name="logoURL"
                      type="url"
                      value={formData.logoURL}
                      onChange={handleInputChange}
                      placeholder="https://example.com/store-logo.png"
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Store Address{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter your complete store address"
                      required
                      maxLength={300}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="contactNumber"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Contact Number{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="contactNumber"
                      name="contactNumber"
                      type="tel"
                      value={formData.contactNumber}
                      onChange={handleInputChange}
                      placeholder="01XXXXXXXXX"
                      required
                      maxLength={20}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>
              </div>

              {submitError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {submitError}
                </div>
              )}

              <div className="flex flex-col justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
                <p className="max-w-md text-xs leading-5 text-gray-400">
                  Your store will be reviewed by the GreenBasket admin.
                  You can manage products after your store is approved.
                </p>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={18} />
                      Submit Store Registration
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // Approved manager dashboard
  const inProgressOrders =
    orderStats.confirmedOrders +
    orderStats.processingOrders +
    orderStats.shippedOrders;

  const chartWidth = 700;
  const chartHeight = 180;
  const maxSales = Math.max(...salesSeries.map((point) => point.value), 0);
  const chartPoints = salesSeries.map((point, index) => ({
    ...point,
    x:
      salesSeries.length === 1
        ? chartWidth / 2
        : (index / (salesSeries.length - 1)) * chartWidth,
    y:
      maxSales > 0
        ? chartHeight - (point.value / maxSales) * (chartHeight - 16)
        : chartHeight,
  }));
  const linePath = chartPoints
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    )
    .join(" ");
  const areaPath = `${linePath} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`;
  const periodSales = salesSeries.reduce(
    (total, point) => total + point.value,
    0
  );

  const orderCards = [
    {
      title: "Paid Orders",
      value: orderStats.totalOrders,
      note: "Orders with completed payment",
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Awaiting Action",
      value: orderStats.pendingOrders,
      note: `${formatPrice(orderStats.pendingAmount)} to confirm`,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: inProgressOrders,
      note: "Confirmed, processing or shipped",
      icon: Truck,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Delivered",
      value: orderStats.deliveredOrders,
      note: "Successfully completed orders",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="w-full">
      

      <section className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-green-100 bg-white px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Store is live
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <CalendarDays size={15} className="text-green-700" />
            {formatPrice(orderStats.totalSales)} paid revenue
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock3 size={15} className="text-amber-600" />
            {orderStats.pendingOrders} orders need action
          </div>
        </div>

        <button
          type="button"
          onClick={() => loadDashboardData(true)}
          disabled={isRefreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-bold text-gray-600 transition hover:border-green-200 hover:text-green-700 disabled:opacity-60"
        >
          <RefreshCw
            size={14}
            className={isRefreshing ? "animate-spin" : ""}
          />
          {isRefreshing ? "Refreshing..." : "Refresh data"}
        </button>
      </section>

      <section className="mb-9">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">
              Products Overview
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Monitor your store inventory
            </p>
          </div>

          <Link
            href="/manager/products"
            className="flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-900"
          >
            View Products <ArrowUpRight size={15} />
          </Link>
        </div>

        {statsError && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{statsError}</span>
            <button
              type="button"
              onClick={() => loadDashboardData(true)}
              className="inline-flex shrink-0 items-center gap-1 font-bold"
              disabled={isRefreshing}
            >
              <RefreshCw
                size={14}
                className={isRefreshing ? "animate-spin" : ""}
              />
              Retry
            </button>
          </div>
        )}

        {/* Clean rectangular cards: 2 on mobile, 4 in one line on tablet/laptop */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            const value = dashboardStats?.products[metric.key];

            return (
              <div
                key={metric.title}
                className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition duration-200 hover:border-green-200 hover:shadow-md sm:p-4"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-lg p-2 ${metric.color}`}>
                    <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                  </div>
                  <ArrowUpRight
                    size={15}
                    className="text-gray-300"
                  />
                </div>

                <div className="mt-2.5 h-7 sm:h-8">
                  {isLoadingStats ? (
                    <div className="h-6 w-12 animate-pulse rounded bg-gray-100 sm:h-7" />
                  ) : (
                    <p className="text-xl font-extrabold leading-none text-gray-900 sm:text-2xl">
                      {value ?? 0}
                    </p>
                  )}
                </div>

                <p className="mt-1 truncate text-[11px] font-semibold text-gray-700 sm:text-xs">
                  {metric.title}
                </p>
                <p className="mt-0.5 hidden truncate text-[10px] text-gray-400 sm:block">
                  {metric.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-9">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">
              Orders Overview
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Live status of paid customer orders
            </p>
          </div>

          <Link
            href="/manager/orders"
            className="flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-900"
          >
            Manage Orders <ArrowUpRight size={15} />
          </Link>
        </div>

        {ordersError && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{ordersError}</span>
            <button
              type="button"
              onClick={() => loadDashboardData(true)}
              className="inline-flex shrink-0 items-center gap-1 font-bold"
              disabled={isRefreshing}
            >
              <RefreshCw
                size={14}
                className={isRefreshing ? "animate-spin" : ""}
              />
              Retry
            </button>
          </div>
        )}

        {/* Clean rectangular cards: 2 on mobile, 4 in one line on tablet/laptop */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {orderCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm transition duration-200 hover:border-green-200 hover:shadow-md sm:p-4"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-lg p-2 ${card.color}`}>
                    <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                  </div>
                  <ArrowUpRight
                    size={15}
                    className="text-gray-300"
                  />
                </div>

                <div className="mt-2.5 h-7 sm:h-8">
                  {isLoadingOrders ? (
                    <div className="h-6 w-12 animate-pulse rounded bg-gray-100 sm:h-7" />
                  ) : (
                    <p className="text-xl font-extrabold leading-none text-gray-900 sm:text-2xl">
                      {card.value}
                    </p>
                  )}
                </div>

                <p className="mt-1 truncate text-[11px] font-semibold text-gray-700 sm:text-xs">
                  {card.title}
                </p>
                <p className="mt-0.5 hidden truncate text-[10px] text-gray-400 sm:block">
                  {card.note}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-9 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-gray-900">
                Sales Overview
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Revenue from paid orders in your store
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-2 text-xs font-bold text-green-700">
                <Wallet size={15} />
                {formatPrice(orderStats.totalSales)} total
              </span>

              <select
                value={salesDays}
                onChange={(event) => setSalesDays(Number(event.target.value))}
                aria-label="Sales period"
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 outline-none transition focus:border-green-500"
              >
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-green-100 bg-green-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-green-700">
                <TrendingUp size={15} />
                Paid revenue in this period
              </div>
              <p className="mt-2 text-xl font-extrabold text-gray-900">
                {isLoadingOrders ? (
                  <span className="inline-block h-6 w-24 animate-pulse rounded bg-green-100" />
                ) : (
                  formatPrice(periodSales)
                )}
              </p>
            </div>

            <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
                <Clock3 size={15} />
                Awaiting confirmation
              </div>
              <p className="mt-2 text-xl font-extrabold text-gray-900">
                {isLoadingOrders ? (
                  <span className="inline-block h-6 w-24 animate-pulse rounded bg-amber-100" />
                ) : (
                  formatPrice(orderStats.pendingAmount)
                )}
              </p>
            </div>
          </div>

          <div className="mt-7">
            {isLoadingOrders ? (
              <div className="h-[220px] animate-pulse rounded-xl bg-gray-100" />
            ) : maxSales === 0 ? (
              <div className="flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/70 text-center">
                <div className="mb-3 rounded-xl bg-green-50 p-3 text-green-700">
                  <ChartNoAxesCombined size={26} />
                </div>
                <p className="text-sm font-bold text-gray-700">
                  No paid sales in this period
                </p>
                <p className="mt-1 max-w-xs text-xs leading-5 text-gray-400">
                  Paid orders from customers will appear here automatically
                  after checkout.
                </p>
              </div>
            ) : (
              <>
                <div className="relative h-[220px]">
                  <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    preserveAspectRatio="none"
                    className="h-full w-full"
                    role="img"
                    aria-label="Paid sales over the selected period"
                  >
                    <defs>
                      <linearGradient
                        id="managerSalesGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#75D45E"
                          stopOpacity="0.35"
                        />
                        <stop
                          offset="100%"
                          stopColor="#75D45E"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>

                    {[0, 1, 2].map((line) => (
                      <line
                        key={line}
                        x1="0"
                        x2={chartWidth}
                        y1={(chartHeight / 2) * line}
                        y2={(chartHeight / 2) * line}
                        stroke="#F0F2F0"
                        strokeDasharray="4 4"
                      />
                    ))}

                    <path d={areaPath} fill="url(#managerSalesGradient)" />
                    <path
                      d={linePath}
                      fill="none"
                      stroke="#247A35"
                      strokeWidth="3"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      vectorEffect="non-scaling-stroke"
                    />

                    {chartPoints.map((point) => (
                      <circle
                        key={point.label}
                        cx={point.x}
                        cy={point.y}
                        r="4"
                        fill="#ffffff"
                        stroke="#247A35"
                        strokeWidth="2"
                        vectorEffect="non-scaling-stroke"
                      >
                        <title>{point.fullLabel}</title>
                      </circle>
                    ))}
                  </svg>

                  <div className="pointer-events-none absolute inset-y-0 right-0 flex flex-col justify-between py-1 text-[10px] text-gray-400">
                    <span>{formatPrice(maxSales)}</span>
                    <span>{formatPrice(maxSales / 2)}</span>
                    <span>৳0</span>
                  </div>
                </div>

                <div className="mt-2 flex justify-between gap-1 overflow-hidden text-[10px] text-gray-400">
                  {salesSeries.map((point) => (
                    <span key={point.label} className="truncate">
                      {point.label}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-gray-900">
              My Store
            </h2>
            <Store size={20} className="text-green-700" />
          </div>

          <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">
            <Store size={27} />
          </div>

          <h3 className="mt-4 truncate text-lg font-bold text-gray-900">
            {store?.name || "My Store"}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-bold capitalize text-green-700">
              {store?.status}
            </span>
            {store?.category && (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-[11px] font-semibold text-gray-600">
                {store.category}
              </span>
            )}
          </div>

          {store?.description && (
            <p className="mt-4 text-xs leading-5 text-gray-500">
              {store.description}
            </p>
          )}

          <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
            <div className="flex items-start gap-2 text-xs text-gray-500">
              <MapPin size={15} className="mt-0.5 shrink-0 text-green-700" />
              <span>{store?.address || "No address added"}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Phone size={15} className="shrink-0 text-green-700" />
              <span>{store?.contactNumber || "No contact number added"}</span>
            </div>
          </div>

          <Link
            href="/manager/store"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-green-800"
          >
            Manage My Store <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">
              Recent Orders
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Latest paid orders from your store
            </p>
          </div>

          <Link
            href="/manager/orders"
            className="flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-900"
          >
            View All Orders <ArrowUpRight size={15} />
          </Link>
        </div>

        {isLoadingOrders ? (
          <div className="mt-6 space-y-3">
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="h-14 animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="mt-6 flex min-h-[190px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/70 px-4 text-center">
            <div className="mb-3 rounded-xl bg-white p-3 text-gray-400 shadow-sm">
              <ShoppingBag size={25} />
            </div>
            <p className="text-sm font-bold text-gray-700">No paid orders yet</p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-gray-400">
              Orders will appear here after customers complete payment for
              products from your store.
            </p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] font-bold uppercase tracking-wide text-gray-400">
                  <th className="pb-3">Order</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.slice(0, 5).map((order) => (
                  <tr key={order._id} className="text-xs text-gray-600">
                    <td className="py-4 font-bold text-gray-900">
                      {order.orderNumber}
                    </td>
                    <td className="py-4">
                      <p className="font-semibold text-gray-800">
                        {order.customerName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-400">
                        {order.customerPhone || "—"}
                      </p>
                    </td>
                    <td className="py-4">
                      {order.items?.length || 0} item
                      {order.items?.length === 1 ? "" : "s"}
                    </td>
                    <td className="py-4 font-bold text-gray-900">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${getOrderStatusStyle(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="py-4 text-gray-400">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
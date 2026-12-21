"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Package,
  ShoppingBag,
  Search,
  ArrowRight,
  Loader2,
  RefreshCw,
  XCircle,
  CalendarDays,
  Store,
  X,
  MapPin,
  Phone,
  CreditCard,
  CheckCircle2,
  Truck,
  User,
  Clock,
  ChevronRight,
  Leaf,
  Receipt,
  CircleCheck,
  AlertCircle,
  PackageCheck,
} from "lucide-react";

interface OrderItem {
  productId: string;
  productName: string;
  imageUrl: string;
  quantity: number;
  price: number;
  unit?: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  storeName: string;
  totalAmount: number;
  subtotal?: number;
  deliveryFee?: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod?: string;
  createdAt: string;
  updatedAt?: string;
  items: OrderItem[];
  deliveryInfo?: {
    name?: string;
    fullName?: string;
    phone?: string;
    address?: string;
    city?: string;
    area?: string;
    note?: string;
  };
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const filters = [
  "all",
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatDateTime = (date: string) =>
  new Date(date).toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

function getStatusStyle(status: string) {
  const styles: Record<string, string> = {
    delivered: "bg-emerald-50 text-emerald-700 border-emerald-100",
    cancelled: "bg-red-50 text-red-600 border-red-100",
    shipped: "bg-blue-50 text-blue-700 border-blue-100",
    processing: "bg-amber-50 text-amber-700 border-amber-100",
    confirmed: "bg-indigo-50 text-indigo-700 border-indigo-100",
    pending: "bg-orange-50 text-orange-700 border-orange-100",
  };

  return styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
}

const orderSteps = [
  { status: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { status: "processing", label: "Processing", icon: Package },
  { status: "shipped", label: "Shipped", icon: Truck },
  { status: "delivered", label: "Delivered", icon: PackageCheck },
];

function OrderDetailsDialog({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  const currentStep = orderSteps.findIndex(
    (step) => step.status === order.orderStatus,
  );

  const delivery = order.deliveryInfo;
  const items = Array.isArray(order.items) ? order.items : [];

  const subtotal =
    order.subtotal ??
    items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/60 p-3 backdrop-blur-md sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-dialog-title"
        className="max-h-[94vh] w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 sm:px-7">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#247A35]">
              <Receipt size={15} />
              Order Details
            </div>

            <h2
              id="order-dialog-title"
              className="mt-2 text-xl font-extrabold text-gray-900"
            >
              Order #{order.orderNumber}
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Placed on {formatDateTime(order.createdAt)}
            </p>
          </div>

          <button
            onClick={onClose}
            type="button"
            aria-label="Close dialog"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition hover:bg-red-50 hover:text-red-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[calc(94vh-90px)] space-y-7 overflow-y-auto p-5 sm:p-7">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-400">
                Order Status
              </p>

              <span
                className={`mt-3 inline-flex rounded-full border px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(order.orderStatus)}`}
              >
                {order.orderStatus}
              </span>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-xs font-medium text-gray-400">
                Payment Status
              </p>

              <span
                className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                  order.paymentStatus === "paid"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {order.paymentStatus || "unpaid"}
              </span>
            </div>
          </div>

          {order.orderStatus !== "cancelled" && (
            <section>
              <h3 className="mb-5 flex items-center gap-2 text-sm font-extrabold text-gray-900">
                <Truck size={19} className="text-[#247A35]" />
                Order Tracking
              </h3>

              <div className="relative grid grid-cols-4 gap-1">
                <div className="absolute left-[12%] right-[12%] top-5 h-0.5 bg-gray-100" />

                <div
                  className="absolute left-[12%] top-5 h-0.5 bg-[#247A35] transition-all"
                  style={{
                    width:
                      currentStep <= 0
                        ? "0%"
                        : `${(currentStep / 3) * 76}%`,
                  }}
                />

                {orderSteps.map((step, index) => {
                  const Icon = step.icon;
                  const completed =
                    currentStep >= 0 && index <= currentStep;

                  return (
                    <div
                      key={step.status}
                      className="relative z-10 flex flex-col items-center text-center"
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full border-4 border-white shadow-sm ${
                          completed
                            ? "bg-[#247A35] text-white"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        <Icon size={17} />
                      </div>

                      <p
                        className={`mt-2 text-[10px] font-bold sm:text-xs ${
                          completed ? "text-[#247A35]" : "text-gray-400"
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {order.orderStatus === "cancelled" && (
            <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-600">
              <XCircle size={20} />
              This order has been cancelled.
            </div>
          )}

          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-gray-900">
              <Store size={19} className="text-[#247A35]" />
              Store Information
            </h3>

            <div className="flex items-center gap-3 rounded-2xl border border-gray-100 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-[#247A35]">
                <Leaf size={23} />
              </div>

              <div>
                <p className="text-sm font-bold text-gray-800">
                  {order.storeName || "GreenBasket Store"}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Grocery Store
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-gray-900">
              <ShoppingBag size={19} className="text-[#247A35]" />
              Ordered Products ({items.length})
            </h3>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className="flex items-center gap-3 rounded-2xl border border-gray-100 p-3"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-300">
                        <Package size={25} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-gray-800">
                      {item.productName || "Grocery Product"}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {formatPrice(item.price)} × {item.quantity}
                      {item.unit ? ` ${item.unit}` : ""}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-extrabold text-[#174D27]">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-gray-900">
              <MapPin size={19} className="text-[#247A35]" />
              Delivery Information
            </h3>

            <div className="space-y-4 rounded-2xl border border-gray-100 bg-gray-50 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <User size={18} className="mt-0.5 text-[#247A35]" />
                <div>
                  <p className="text-xs text-gray-400">Customer Name</p>
                  <p className="mt-1 text-sm font-bold text-gray-800">
                    {delivery?.name ||
                      delivery?.fullName ||
                      "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={18} className="mt-0.5 text-[#247A35]" />
                <div>
                  <p className="text-xs text-gray-400">Phone Number</p>
                  <p className="mt-1 text-sm font-bold text-gray-800">
                    {delivery?.phone || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 text-[#247A35]" />
                <div>
                  <p className="text-xs text-gray-400">Delivery Address</p>
                  <p className="mt-1 text-sm font-bold leading-6 text-gray-800">
                    {[delivery?.address, delivery?.area, delivery?.city]
                      .filter(Boolean)
                      .join(", ") || "Not provided"}
                  </p>
                </div>
              </div>

              {delivery?.note && (
                <div className="border-t border-gray-200 pt-3">
                  <p className="text-xs text-gray-400">Delivery Note</p>
                  <p className="mt-1 text-sm text-gray-700">
                    {delivery.note}
                  </p>
                </div>
              )}
            </div>
          </section>

          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-gray-900">
              <CreditCard size={19} className="text-[#247A35]" />
              Payment Summary
            </h3>

            <div className="space-y-3 rounded-2xl border border-gray-100 p-5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold text-gray-700">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Delivery Fee</span>
                <span className="font-semibold text-gray-700">
                  {formatPrice(order.deliveryFee ?? 0)}
                </span>
              </div>

              <div className="flex justify-between border-t border-dashed border-gray-200 pt-4">
                <span className="font-extrabold text-gray-900">
                  Total Amount
                </span>
                <span className="text-xl font-extrabold text-[#174D27]">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Payment Method</span>
                <span className="font-bold capitalize text-gray-600">
                  {order.paymentMethod || "Stripe"}
                </span>
              </div>
            </div>
          </section>

          <div className="flex items-center justify-between border-t border-gray-100 pt-5">
            <p className="text-xs text-gray-400">
              Thank you for shopping with us.
            </p>

            <button
              onClick={onClose}
              type="button"
              className="rounded-xl bg-[#247A35] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#195D29]"
            >
              Close Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CustomerOrdersPage() {
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("highlight") || "";
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [notice, setNotice] = useState({
    message: "",
    type: "success",
  });
  const [activeHighlightId, setActiveHighlightId] = useState("");
  const orderRefs = useRef<Record<string, HTMLElement | null>>({});

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load orders");
      }

      setOrders(Array.isArray(result.data) ? result.data : []);
    } catch (error) {
      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "Failed to load orders",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!highlightId || loading) return;
    const exists = orders.some((o) => o._id === highlightId);
    if (!exists) return;
    setSearch("");
    setActiveFilter("all");
    setActiveHighlightId(highlightId);
    const timer = window.setTimeout(() => {
      const target = orderRefs.current[highlightId];
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
    const clearTimer = window.setTimeout(() => {
      setActiveHighlightId((current) => (current === highlightId ? "" : current));
    }, 5000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightId, loading, orders]);

  useEffect(() => {
    if (!selectedOrder) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedOrder(null);
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [selectedOrder]);

  const handleCancelOrder = async (orderId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);

      const response = await fetch(
        `${API_BASE_URL}/api/orders/${orderId}/cancel`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to cancel order");
      }

      setNotice({
        message: "Your order has been cancelled successfully.",
        type: "success",
      });

      await loadOrders();
    } catch (error) {
      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "Failed to cancel order",
        type: "error",
      });
    } finally {
      setCancellingId("");
    }
  };

  const stats = useMemo(
    () => [
      {
        title: "Total Orders",
        value: orders.length,
        icon: ShoppingBag,
        color: "bg-blue-50 text-blue-600",
        description: "All your orders",
      },
      {
        title: "Pending",
        value: orders.filter((o) => o.orderStatus === "pending").length,
        icon: Clock,
        color: "bg-orange-50 text-orange-600",
        description: "Awaiting confirmation",
      },
      {
        title: "In Progress",
        value: orders.filter((o) =>
          ["confirmed", "processing", "shipped"].includes(o.orderStatus),
        ).length,
        icon: Truck,
        color: "bg-purple-50 text-purple-600",
        description: "Currently on the way",
      },
      {
        title: "Delivered",
        value: orders.filter((o) => o.orderStatus === "delivered").length,
        icon: PackageCheck,
        color: "bg-green-50 text-[#247A35]",
        description: "Successfully delivered",
      },
    ],
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return orders.filter((order) => {
      const matchesFilter =
        activeFilter === "all" || order.orderStatus === activeFilter;

      const matchesSearch =
        !searchText ||
        order.orderNumber?.toLowerCase().includes(searchText) ||
        order.storeName?.toLowerCase().includes(searchText) ||
        order.items?.some((item) =>
          item.productName?.toLowerCase().includes(searchText),
        );

      return matchesFilter && matchesSearch;
    });
  }, [orders, activeFilter, search]);

  const totalItems = (order: Order) =>
    (order.items || []).reduce(
      (total, item) => total + item.quantity,
      0,
    );

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl bg-[#174D27] p-6 text-white shadow-lg sm:p-9">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />

        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-green-200">
              <Leaf size={15} />
              GREENBASKET CUSTOMER PORTAL
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-2 max-w-md text-sm leading-6 text-green-100/80">
              Keep track of your grocery orders, check delivery updates
              and manage your purchases in one place.
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-green-100">
              <ShoppingBag size={16} />
              {orders.length} Total Orders
            </div>
          </div>

          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </div>
      </section>

      {/* Statistics: 2 on mobile, 4 in one line on tablet/laptop */}
{/* Statistics: compact rectangular cards with slightly taller height */}
<section className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
  {stats.map((stat) => {
    const Icon = stat.icon;

    return (
      <div
        key={stat.title}
        className="group flex items-center gap-3 rounded-md border border-gray-200 bg-white px-3 py-4 shadow-sm transition duration-200 hover:border-[#247A35]/30 hover:shadow-md sm:px-4 sm:py-5"
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${stat.color} sm:h-11 sm:w-11`}
        >
          <Icon className="h-5 w-5 sm:h-[22px] sm:w-[22px]" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold text-gray-500 sm:text-xs">
            {stat.title}
          </p>
          <h2 className="mt-0.5 text-xl font-extrabold leading-tight text-gray-900 sm:text-2xl">
            {stat.value}
          </h2>
        </div>
      </div>
    );
  })}
</section>

      {/* Notice */}
      {notice.message && (
        <div
          className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-sm font-medium ${
            notice.type === "error"
              ? "border-red-100 bg-red-50 text-red-600"
              : "border-green-100 bg-green-50 text-green-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === "error" ? (
              <AlertCircle size={18} />
            ) : (
              <CircleCheck size={18} />
            )}
            {notice.message}
          </div>

          <button
            type="button"
            onClick={() =>
              setNotice({ message: "", type: "success" })
            }
            aria-label="Dismiss notification"
          >
            <XCircle size={18} />
          </button>
        </div>
      )}

      {/* Orders Section */}
      <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
        {/* Search Header */}
        <div className="border-b border-gray-100 p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-xl font-extrabold text-gray-900">
                Order History
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                View and manage your recent purchases.
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search orders or products..."
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-11 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#247A35] focus:bg-white focus:ring-4 focus:ring-green-50"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="border-b border-gray-100 px-5 py-4 sm:px-7">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {filters.map((filter) => {
              const count =
                filter === "all"
                  ? orders.length
                  : orders.filter((o) => o.orderStatus === filter).length;

              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold capitalize transition ${
                    activeFilter === filter
                      ? "bg-[#247A35] text-white shadow-md shadow-green-900/10"
                      : "bg-gray-50 text-gray-500 hover:bg-green-50 hover:text-[#247A35]"
                  }`}
                >
                  {filter === "all" ? "All Orders" : filter}
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      activeFilter === filter
                        ? "bg-white/20 text-white"
                        : "bg-gray-200/70 text-gray-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[350px] flex-col items-center justify-center">
            <Loader2
              size={35}
              className="animate-spin text-[#247A35]"
            />
            <p className="mt-4 text-sm font-medium text-gray-400">
              Loading your orders...
            </p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-20 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-green-50 text-[#247A35]">
              {orders.length === 0 ? (
                <ShoppingBag size={42} />
              ) : (
                <Search size={42} />
              )}
            </div>

            <h3 className="mt-6 text-xl font-extrabold text-gray-900">
              {orders.length === 0
                ? "No Orders Yet"
                : "No Matching Orders"}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-400">
              {orders.length === 0
                ? "You haven't placed any orders yet. Explore our fresh groceries and get your first order delivered."
                : "We couldn't find any orders matching your search. Try another keyword or status."}
            </p>

            {orders.length === 0 ? (
              <Link
                href="/shop"
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#247A35] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-0.5 hover:bg-[#195D29]"
              >
                Explore Products
                <ArrowRight size={17} />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("all");
                }}
                className="mt-6 rounded-xl bg-green-50 px-5 py-3 text-sm font-bold text-[#247A35] transition hover:bg-green-100"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredOrders.map((order) => {
              const items = order.items || [];

              return (
                <article
                  key={order._id}
                  ref={(el) => {
                    orderRefs.current[order._id] = el;
                  }}
                  className={`p-4 transition hover:bg-[#FAFCFA] sm:p-6 ${
                    activeHighlightId === order._id
                      ? "bg-orange-50 ring-2 ring-orange-300 ring-inset"
                      : ""
                  }`}
                >
                  {/* Order Header */}
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-gray-900 sm:text-base">
                          Order #{order.orderNumber}
                        </h3>

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold capitalize sm:px-3 sm:py-1.5 sm:text-[11px] ${getStatusStyle(order.orderStatus)}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {order.orderStatus}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-400 sm:mt-3 sm:gap-x-4 sm:text-xs">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays size={13} />
                          {formatDate(order.createdAt)}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Store size={13} />
                          {order.storeName || "GreenBasket Store"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-0 sm:text-right">
                      <div>
                        <p className="text-[10px] font-medium text-gray-400 sm:text-xs">
                          Total Amount
                        </p>

                        <p className="text-lg font-extrabold tracking-tight text-[#174D27] sm:mt-1 sm:text-2xl">
                          {formatPrice(order.totalAmount)}
                        </p>
                      </div>

                      <span
                        className={`inline-flex rounded-lg px-2.5 py-1 text-[10px] font-bold capitalize sm:mt-2 ${
                          order.paymentStatus === "paid"
                            ? "bg-green-50 text-green-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {order.paymentStatus || "unpaid"}
                      </span>
                    </div>
                  </div>

                  {/* Products */}
                  <div className="mt-4 rounded-xl border border-gray-100 bg-white p-3 sm:mt-5 sm:rounded-2xl sm:p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <ShoppingBag
                          size={15}
                          className="text-[#247A35]"
                        />
                        <h4 className="text-xs font-extrabold text-gray-800 sm:text-sm">
                          Order Items
                        </h4>
                      </div>

                      <span className="text-[10px] font-semibold text-gray-400 sm:text-xs">
                        {totalItems(order)} Items
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
                      {items.slice(0, 4).map((item, index) => (
                        <div
                          key={`${item.productId}-${index}`}
                          className="flex min-w-0 items-center gap-2.5 rounded-lg border border-gray-50 bg-gray-50/50 p-2 sm:gap-3 sm:rounded-xl sm:p-2.5"
                        >
                          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-white sm:h-14 sm:w-14 sm:rounded-xl">
                            {item.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.imageUrl}
                                alt={item.productName}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-[#247A35]">
                                <Package size={18} />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-gray-800 sm:text-sm">
                              {item.productName || "Grocery Product"}
                            </p>

                            <p className="mt-0.5 text-[10px] text-gray-400 sm:mt-1 sm:text-xs">
                              {formatPrice(item.price)} × {item.quantity}
                              {item.unit ? ` ${item.unit}` : ""}
                            </p>
                          </div>

                          <p className="shrink-0 text-[11px] font-extrabold text-[#174D27] sm:text-xs">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>

                    {items.length > 4 && (
                      <div className="mt-3 border-t border-dashed border-gray-100 pt-2.5">
                        <p className="text-[10px] font-bold text-[#247A35] sm:text-xs">
                          +{items.length - 4} more products in this order
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Footer Actions */}
                  <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-400 sm:text-xs">
                      <Package size={13} />
                      {items.length} Different Products
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {order.orderStatus === "pending" &&
                        order.paymentStatus !== "paid" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleCancelOrder(order._id)
                            }
                            disabled={cancellingId === order._id}
                            className="flex items-center justify-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-[11px] font-bold text-red-500 transition hover:bg-red-50 disabled:opacity-50 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-3 sm:text-xs"
                          >
                            {cancellingId === order._id ? (
                              <Loader2
                                size={13}
                                className="animate-spin"
                              />
                            ) : (
                              <XCircle size={13} />
                            )}

                            {cancellingId === order._id
                              ? "Cancelling..."
                              : "Cancel Order"}
                          </button>
                        )}

                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center justify-center gap-1.5 rounded-lg bg-[#247A35] px-3.5 py-2 text-[11px] font-bold text-white shadow-md shadow-green-900/10 transition hover:bg-[#195D29] sm:gap-2 sm:rounded-xl sm:px-5 sm:py-3 sm:text-xs"
                      >
                        View Details
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Footer */}
        {!loading && filteredOrders.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
            <p className="text-xs font-medium text-gray-400">
              Showing{" "}
              <span className="font-bold text-gray-700">
                {filteredOrders.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-gray-700">
                {orders.length}
              </span>{" "}
              orders
            </p>

            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#247A35]">
              <CheckCircle2 size={14} />
              Your orders are up to date
            </p>
          </div>
        )}
      </section>

      {/* Details Modal */}
      {selectedOrder && (
        <OrderDetailsDialog
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
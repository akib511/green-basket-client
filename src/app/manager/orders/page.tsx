"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";
import { showToast } from "@/lib/toast";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Clock,
  Package,
  Truck,
  CheckCircle2,
  MapPin,
  Phone,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Loader2,
  ArrowRight,
} from "lucide-react";

type OrderItem = {
  productId: string;
  productName: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  subtotal: number;
  unit?: string;
};

type Order = {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryInfo?: {
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
    area?: string;
    instructions?: string;
  };
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
};

type OrderStats = {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  totalSales: number;
  pendingAmount: number;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const statusOptions = [
  "all",
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

const nextStatus: Record<string, string> = {
  pending: "confirmed",
  confirmed: "processing",
  processing: "shipped",
  shipped: "delivered",
};

const statusLabels: Record<string, string> = {
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  pending: "Pending",
};

const formatPrice = (amount: number) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function ManagerOrdersPageInner() {
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("highlight") || "";

  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<OrderStats>({
    totalOrders: 0,
    pendingOrders: 0,
    confirmedOrders: 0,
    processingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
    totalSales: 0,
    pendingAmount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeHighlightId, setActiveHighlightId] = useState("");

  const orderRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const fetchOrders = useCallback(
    async (showRefresh = false, notifyRefresh = true) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const [ordersResponse, statsResponse] = await Promise.all([
          apiFetch(`${API_URL}/api/orders/manager`, {
            credentials: "include",
            cache: "no-store",
          }),
          apiFetch(`${API_URL}/api/orders/manager/stats`, {
            credentials: "include",
            cache: "no-store",
          }),
        ]);

        const ordersResult = await ordersResponse.json();
        const statsResult = await statsResponse.json();

        if (!ordersResponse.ok) {
          throw new Error(
            ordersResult.message || "Failed to load orders"
          );
        }

        setOrders(ordersResult.data || []);

        if (statsResponse.ok && statsResult.data) {
          setStats(statsResult.data);
        } else {
          showToast.error(
            "Failed to load order statistics",
            statsResult.message || "Please try refreshing again."
          );
        }

        if (showRefresh && notifyRefresh) {
          showToast.success("Orders refreshed");
        }
      } catch (err) {
        showToast.error(
          "Failed to load orders",
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => deferInEffect(() => {
    fetchOrders();
  }), [fetchOrders]);

  useEffect(() => deferInEffect(() => {
    if (!highlightId || loading) return;

    const exists = orders.some((o) => o._id === highlightId);
    if (!exists) return;

    setSearch("");
    setActiveFilter("all");
    setExpandedId(highlightId);
    setActiveHighlightId(highlightId);

    const timer = window.setTimeout(() => {
      const target = orderRefs.current[highlightId];
      target?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 100);

    const clearTimer = window.setTimeout(() => {
      setActiveHighlightId((current) =>
        current === highlightId ? "" : current
      );
    }, 5000);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clearTimer);
    };
  }), [highlightId, loading, orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.orderNumber
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        order.customerName
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        order.customerPhone?.includes(search);

      const matchesStatus =
        activeFilter === "all" ||
        order.orderStatus === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, activeFilter]);

  const updateOrderStatus = async (
    order: Order,
    newStatus: string
  ) => {
    try {
      setUpdatingId(order._id);

      const response = await apiFetch(
        `${API_URL}/api/orders/manager/${order._id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderStatus: newStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update order"
        );
      }

      if (newStatus === "confirmed") {
        showToast.success(
          "Order Accepted",
          `${order.orderNumber} has been successfully accepted.`
        );
      } else {
        showToast.success(
          "Order status updated",
          `${order.orderNumber} is now ${statusLabels[newStatus]}.`
        );
      }

      await fetchOrders(true, false);
    } catch (err) {
      showToast.error(
        "Failed to update order status",
        err instanceof Error
          ? err.message
          : "Unable to update order"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const statCards = [
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
    },
    {
      title: "Pending",
      value: stats.pendingOrders,
      icon: Clock,
    },
    {
      title: "Processing",
      value: stats.processingOrders,
      icon: Package,
    },
    {
      title: "Shipped",
      value: stats.shippedOrders,
      icon: Truck,
    },
    {
      title: "Delivered",
      value: stats.deliveredOrders,
      icon: CheckCircle2,
    },
  ];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-50 text-amber-700";
      case "confirmed":
        return "bg-blue-50 text-blue-700";
      case "processing":
        return "bg-orange-50 text-orange-700";
      case "shipped":
        return "bg-purple-50 text-purple-700";
      case "delivered":
        return "bg-green-50 text-green-700";
      case "cancelled":
        return "bg-red-50 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-700" />
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-green-700">
            Store Management
          </p>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Manage Orders
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage customer orders and track their delivery progress.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh Orders
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold text-gray-900">
                {stat.value}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {stat.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* Sales Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-[#123B20] p-6 text-white">
          <p className="text-sm text-green-100">Total Sales</p>
          <h2 className="mt-2 text-3xl font-bold">
            {formatPrice(stats.totalSales)}
          </h2>
          <p className="mt-2 text-xs text-green-200">
            From paid orders
          </p>
        </div>

        <div className="rounded-2xl border border-green-100 bg-green-50 p-6">
          <p className="text-sm font-medium text-green-800">
            Pending Acceptance Value
          </p>
          <h2 className="mt-2 text-3xl font-bold text-green-900">
            {formatPrice(stats.pendingAmount)}
          </h2>
          <p className="mt-2 text-xs text-green-700">
            Paid orders waiting for manager action
          </p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order number, customer or phone..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-12 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {statusOptions.map((status) => (
            <button
              key={status}
              onClick={() => setActiveFilter(status)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${
                activeFilter === status
                  ? "bg-[#123B20] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-800"
              }`}
            >
              {status === "all"
                ? "All Orders"
                : statusLabels[status]}
            </button>
          ))}
        </div>
      </div>

      {/* Orders */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            Customer Orders
          </h2>

          <span className="text-sm text-gray-500">
            {filteredOrders.length} orders
          </span>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-700">
              <ShoppingBag size={28} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              No Orders Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Paid customer orders from your store will appear here.
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const expanded = expandedId === order._id;
            const next = nextStatus[order.orderStatus];

            return (
              <div
                key={order._id}
                ref={(el) => {
                  orderRefs.current[order._id] = el;
                }}
                className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
                  activeHighlightId === order._id
                    ? "border-orange-300 bg-orange-50 ring-2 ring-orange-300"
                    : "border-gray-100"
                }`}
              >
                {/* Order Header */}
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
                      <ShoppingBag size={23} />
                    </div>

                    <div>
                      <p className="font-bold text-gray-900">
                        {order.orderNumber}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                        order.orderStatus
                      )}`}
                    >
                      {statusLabels[order.orderStatus] ||
                        order.orderStatus}
                    </span>

                    <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                      PAID
                    </span>

                    <p className="font-bold text-gray-900">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-gray-100 px-5 py-4">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="font-semibold text-gray-800">
                        {order.customerName}
                      </p>

                      <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                        <Phone size={14} />
                        {order.customerPhone}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() =>
                          setExpandedId(
                            expanded ? null : order._id
                          )
                        }
                        className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        {expanded ? "Hide Details" : "View Details"}

                        {expanded ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}
                      </button>

                      {next && (
                        <button
                          disabled={updatingId === order._id}
                          onClick={() =>
                            updateOrderStatus(order, next)
                          }
                          className="flex items-center gap-2 rounded-xl bg-[#123B20] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
                        >
                          {updatingId === order._id ? (
                            <Loader2
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <ArrowRight size={16} />
                          )}

                          {next === "confirmed"
                            ? "Accept Order"
                            : next === "processing"
                              ? "Start Processing"
                              : next === "shipped"
                                ? "Mark as Shipped"
                                : "Mark as Delivered"}
                        </button>
                      )}

                      {order.orderStatus === "delivered" && (
                        <span className="flex items-center gap-2 text-sm font-semibold text-green-700">
                          <CheckCircle2 size={17} />
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {expanded && (
                  <div className="space-y-5 border-t border-gray-100 bg-gray-50/70 p-5">
                    {/* Customer Delivery */}
                    <div className="rounded-xl border border-gray-100 bg-white p-4">
                      <h3 className="mb-3 font-bold text-gray-900">
                        Delivery Information
                      </h3>

                      <div className="flex items-start gap-3">
                        <MapPin
                          size={19}
                          className="mt-1 shrink-0 text-green-700"
                        />

                        <div className="text-sm leading-6 text-gray-600">
                          <p>
                            {order.deliveryInfo?.address || "No address"}
                          </p>

                          <p>
                            {[
                              order.deliveryInfo?.area,
                              order.deliveryInfo?.city,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </p>

                          {order.deliveryInfo?.instructions && (
                            <p className="mt-2 text-gray-500">
                              Note: {order.deliveryInfo.instructions}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Products */}
                    <div className="rounded-xl border border-gray-100 bg-white p-4">
                      <h3 className="mb-4 font-bold text-gray-900">
                        Ordered Products ({order.items.length})
                      </h3>

                      <div className="space-y-4">
                        {order.items.map((item, index) => (
                          <div
                            key={`${item.productId}-${index}`}
                            className="flex items-center gap-3"
                          >
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.productName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-gray-400">
                                  <Package size={23} />
                                </div>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-gray-900">
                                {item.productName}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {formatPrice(item.price)} ×{" "}
                                {item.quantity} {item.unit || ""}
                              </p>
                            </div>

                            <p className="text-sm font-bold text-gray-900">
                              {formatPrice(item.subtotal)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Order Summary */}
                    <div className="rounded-xl border border-gray-100 bg-white p-4">
                      <h3 className="mb-3 font-bold text-gray-900">
                        Payment Summary
                      </h3>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between text-gray-600">
                          <span>Subtotal</span>
                          <span>{formatPrice(order.subtotal)}</span>
                        </div>

                        <div className="flex justify-between text-gray-600">
                          <span>Delivery Charge</span>
                          <span>
                            {formatPrice(order.deliveryCharge)}
                          </span>
                        </div>

                        <div className="flex justify-between border-t border-gray-100 pt-3 font-bold text-gray-900">
                          <span>Total Paid</span>
                          <span className="text-green-700">
                            {formatPrice(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function ManagerOrdersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F8F3]" />}>
      <ManagerOrdersPageInner />
    </Suspense>
  );
}

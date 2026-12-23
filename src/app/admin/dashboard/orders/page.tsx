"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Filter,
  Download,
  Eye,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  XCircle,
  Truck,
  ChevronDown,
  RefreshCw,
  Loader2,
  AlertCircle,
  X,
  Package,
  MapPin,
  Phone,
  CalendarDays,
  Wallet,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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
  userId: string;
  customerName: string;
  customerPhone: string;
  email: string;
  storeName: string;
  items: OrderItem[];
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  deliveryInfo?: {
    name: string;
    phone: string;
    address: string;
    city?: string;
    area?: string;
    instructions?: string;
  };
  statusHistory?: {
    status: string;
    updatedAt: string;
  }[];
  createdAt: string;
  updatedAt: string;
};

type OrderSummary = {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  cancelled: number;
  paid: number;
};

type Pagination = {
  currentPage: number;
  limit: number;
  totalOrders: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const initialSummary: OrderSummary = {
  total: 0,
  pending: 0,
  processing: 0,
  completed: 0,
  cancelled: 0,
  paid: 0,
};

const statusStyles: Record<string, string> = {
  pending: "bg-orange-50 text-orange-600",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-indigo-50 text-indigo-700",
  shipped: "bg-purple-50 text-purple-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-600",
};

const formatCurrency = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount || 0)}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function StatusBadge({ status }: { status: string }) {
  const normalized = status?.toLowerCase() || "unknown";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize ${
        statusStyles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {normalized}
    </span>
  );
}

function OrdersPageInner() {
  const searchParams = useSearchParams();
  const highlightId = (searchParams.get("highlight") || "").trim();
  const [highlightedId, setHighlightedId] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState<OrderSummary>(initialSummary);

  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    limit: 10,
    totalOrders: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(pagination.currentPage),
        limit: String(pagination.limit),
        search,
        status: statusFilter,
        paymentStatus: paymentFilter,
      });

      const response = await apiFetch(
        `${API_URL}/api/admin/orders?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load orders");
      }

      const list = (result.data.orders || []) as Order[];
      setOrders(list);
      setSummary(result.data.summary || initialSummary);
      setPagination((previous) => ({
        ...previous,
        ...result.data.pagination,
      }));

      // Pagination-safe highlight lookup (preserve current filters; probe other pages).
      if (highlightId && !list.some((o) => o._id === highlightId)) {
        const totalPages = Number(result.data.pagination?.totalPages || 1);
        for (let p = 1; p <= totalPages; p++) {
          if (p === pagination.currentPage) continue;
          const probe = new URLSearchParams({
            page: String(p),
            limit: String(pagination.limit),
            search,
            status: statusFilter,
            paymentStatus: paymentFilter,
          });
          const pRes = await apiFetch(`${API_URL}/api/admin/orders?${probe.toString()}`, {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          });
          const pJson = await pRes.json().catch(() => null);
          const pList = ((pJson?.data?.orders || []) as Order[]);
          if (pRes.ok && pJson?.success && pList.some((o) => o._id === highlightId)) {
            setPagination((prev) => ({ ...prev, currentPage: p }));
            return;
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [
    pagination.currentPage,
    pagination.limit,
    search,
    statusFilter,
    paymentFilter,
    highlightId,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchOrders]);

  useEffect(() => deferInEffect(() => {
    if (!highlightId || loading || orders.length === 0) return;
    const found = orders.find((o) => o._id === highlightId);
    if (!found) return;
    setHighlightedId(highlightId);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`order-${highlightId}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
    const clear = window.setTimeout(() => setHighlightedId(""), 5000);
    return () => { window.clearTimeout(timer); window.clearTimeout(clear); };
  }), [highlightId, loading, orders]);

  const handleFilterChange = (type: "status" | "payment", value: string) => {
    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));

    if (type === "status") {
      setStatusFilter(value);
    } else {
      setPaymentFilter(value);
    }
  };

  const viewOrder = async (id: string) => {
    try {
      setDetailsLoading(true);
      setSelectedOrder(null);

      const response = await apiFetch(
        `${API_URL}/api/admin/orders/${id}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load order details");
      }

      setSelectedOrder(result.data.order);
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Unable to load order details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const exportOrders = () => {
    if (orders.length === 0) return;

    const rows = [
      [
        "Order Number",
        "Customer",
        "Email",
        "Phone",
        "Store",
        "Items",
        "Amount",
        "Payment",
        "Status",
        "Date",
      ],
      ...orders.map((order) => [
        order.orderNumber,
        order.customerName,
        order.email,
        order.customerPhone,
        order.storeName,
        order.itemCount,
        order.totalAmount,
        order.paymentStatus,
        order.orderStatus,
        formatDate(order.createdAt),
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "greenbasket-orders.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      title: "Total Orders",
      value: summary.total,
      icon: ShoppingBag,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Pending Orders",
      value: summary.pending,
      icon: Clock3,
      color: "bg-orange-50 text-orange-500",
    },
    {
      title: "Processing",
      value: summary.processing,
      icon: Truck,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Completed",
      value: summary.completed,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-7 pb-8">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#19372B]">
            Order Management
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Monitor, manage and track all marketplace orders.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={exportOrders}
            disabled={orders.length === 0}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2AA88A] to-[#70D65F] px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} />
            Export Orders
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={21} />
                </div>

                <span className="text-xs text-gray-400">
                  All time
                </span>
              </div>

              <p className="mt-5 text-sm text-gray-500">
                {item.title}
              </p>

              <h2 className="mt-1 text-2xl font-bold text-[#19372B]">
                {new Intl.NumberFormat("en-BD").format(item.value)}
              </h2>
            </div>
          );
        })}
      </section>

      {/* Extra Summary */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5">
          <div className="rounded-xl bg-green-50 p-3 text-green-600">
            <Wallet size={22} />
          </div>

          <div>
            <p className="text-xs text-gray-400">Paid Orders</p>
            <h3 className="mt-1 text-xl font-bold text-[#19372B]">
              {summary.paid}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5">
          <div className="rounded-xl bg-red-50 p-3 text-red-600">
            <XCircle size={22} />
          </div>

          <div>
            <p className="text-xs text-gray-400">Cancelled Orders</p>
            <h3 className="mt-1 text-xl font-bold text-[#19372B]">
              {summary.cancelled}
            </h3>
          </div>
        </div>
      </section>

      {/* Orders Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        {/* Table Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#19372B]">
              All Orders
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Manage and review customer orders.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Search */}
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
              <Search size={16} className="text-gray-400" />

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPagination((previous) => ({
                    ...previous,
                    currentPage: 1,
                  }));
                }}
                placeholder="Search orders..."
                className="w-36 text-xs outline-none sm:w-48"
              />
            </div>

            {/* Order Status */}
            <div className="relative">
              <Filter
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={statusFilter}
                onChange={(e) =>
                  handleFilterChange("status", e.target.value)
                }
                className="appearance-none rounded-xl border border-gray-200 py-2.5 pl-9 pr-8 text-xs text-gray-600 outline-none"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

            {/* Payment Status */}
            <div className="relative">
              <select
                value={paymentFilter}
                onChange={(e) =>
                  handleFilterChange("payment", e.target.value)
                }
                className="appearance-none rounded-xl border border-gray-200 py-2.5 pl-3 pr-8 text-xs text-gray-600 outline-none"
              >
                <option value="all">All Payments</option>
                <option value="paid">Paid</option>
                <option value="unpaid">Unpaid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>

              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 size={30} className="animate-spin text-green-600" />

            <p className="text-sm text-gray-400">
              Loading orders...
            </p>
          </div>
        ) : error ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center p-6 text-center">
            <AlertCircle size={32} className="text-red-500" />

            <p className="mt-3 text-sm font-semibold text-gray-700">
              Unable to load orders
            </p>

            <p className="mt-1 text-xs text-gray-400">{error}</p>

            <button
              onClick={fetchOrders}
              className="mt-4 rounded-lg bg-[#19372B] px-4 py-2 text-xs font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-[11px] font-semibold text-gray-400">
                    <th className="px-6 py-4">ORDER ID</th>
                    <th className="px-4 py-4">CUSTOMER</th>
                    <th className="px-4 py-4">DATE</th>
                    <th className="px-4 py-4">ITEMS</th>
                    <th className="px-4 py-4">AMOUNT</th>
                    <th className="px-4 py-4">PAYMENT</th>
                    <th className="px-4 py-4">STATUS</th>
                    <th className="px-6 py-4">ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => {
                    const isHighlighted = highlightedId === order._id;
                    return (
                    <tr
                      id={`order-${order._id}`}
                      key={order._id}
                      className={`border-t border-gray-50 transition hover:bg-green-50/30 ${isHighlighted ? "bg-orange-50 ring-1 ring-orange-300" : ""}`}
                    >
                      <td className="px-6 py-5 text-xs font-bold text-[#269B61]">
                        #{order.orderNumber}
                      </td>

                      <td className="px-4 py-5">
                        <p className="text-xs font-semibold text-gray-800">
                          {order.customerName || "Unknown"}
                        </p>

                        <p className="mt-1 text-[10px] text-gray-400">
                          {order.email || order.customerPhone || "N/A"}
                        </p>
                      </td>

                      <td className="px-4 py-5 text-xs text-gray-500">
                        {order.createdAt
                          ? formatDate(order.createdAt)
                          : "N/A"}
                      </td>

                      <td className="px-4 py-5 text-xs text-gray-600">
                        {order.itemCount} Items
                      </td>

                      <td className="px-4 py-5 text-xs font-bold text-gray-800">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td className="px-4 py-5">
                        <StatusBadge status={order.paymentStatus} />
                      </td>

                      <td className="px-4 py-5">
                        <StatusBadge status={order.orderStatus} />
                      </td>

                      <td className="px-6 py-5">
                        <button
                          onClick={() => viewOrder(order._id)}
                          aria-label={`View order ${order.orderNumber}`}
                          className="rounded-lg border border-gray-100 p-2 text-gray-500 transition hover:border-green-200 hover:bg-green-50 hover:text-green-600"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                    );
                  })}

                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-6 py-16 text-center">
                        <div className="flex flex-col items-center">
                          <div className="rounded-full bg-gray-50 p-4">
                            <ShoppingBag
                              size={25}
                              className="text-gray-400"
                            />
                          </div>

                          <p className="mt-3 text-sm font-semibold text-gray-700">
                            No orders found
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            Try changing your search or filters.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer / Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
              <p className="text-xs text-gray-400">
                Showing {orders.length} of {pagination.totalOrders} orders
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={!pagination.hasPreviousPage}
                  onClick={() =>
                    setPagination((previous) => ({
                      ...previous,
                      currentPage: previous.currentPage - 1,
                    }))
                  }
                  className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-500 transition hover:bg-gray-50 disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="rounded-lg bg-[#269B61] px-3.5 py-2 text-xs font-semibold text-white">
                  {pagination.currentPage}
                </span>

                <span className="text-xs text-gray-400">
                  of {pagination.totalPages || 1}
                </span>

                <button
                  disabled={!pagination.hasNextPage}
                  onClick={() =>
                    setPagination((previous) => ({
                      ...previous,
                      currentPage: previous.currentPage + 1,
                    }))
                  }
                  className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-500 transition hover:bg-gray-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Order Details Modal */}
      {(selectedOrder || detailsLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {detailsLoading ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
                <Loader2
                  size={32}
                  className="animate-spin text-green-600"
                />

                <p className="text-sm text-gray-400">
                  Loading order details...
                </p>
              </div>
            ) : selectedOrder ? (
              <>
                <div className="flex items-center justify-between border-b border-gray-100 p-5 sm:p-6">
                  <div>
                    <h2 className="text-lg font-bold text-[#19372B]">
                      Order Details
                    </h2>

                    <p className="mt-1 text-xs text-gray-400">
                      #{selectedOrder.orderNumber}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6 p-5 sm:p-6">
                  {/* Status */}
                  <div className="flex flex-wrap gap-3">
                    <div>
                      <p className="mb-2 text-[10px] font-semibold text-gray-400">
                        ORDER STATUS
                      </p>

                      <StatusBadge status={selectedOrder.orderStatus} />
                    </div>

                    <div>
                      <p className="mb-2 text-[10px] font-semibold text-gray-400">
                        PAYMENT STATUS
                      </p>

                      <StatusBadge status={selectedOrder.paymentStatus} />
                    </div>
                  </div>

                  {/* Customer */}
                  <div className="rounded-xl border border-gray-100 p-4">
                    <h3 className="mb-4 text-sm font-bold text-[#19372B]">
                      Customer Information
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-green-50 p-2 text-green-600">
                          <ShoppingBag size={17} />
                        </div>

                        <div>
                          <p className="text-[10px] text-gray-400">Name</p>
                          <p className="text-xs font-semibold text-gray-700">
                            {selectedOrder.customerName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                          <Phone size={17} />
                        </div>

                        <div>
                          <p className="text-[10px] text-gray-400">Phone</p>
                          <p className="text-xs font-semibold text-gray-700">
                            {selectedOrder.customerPhone || "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                          <CalendarDays size={17} />
                        </div>

                        <div>
                          <p className="text-[10px] text-gray-400">Order Date</p>
                          <p className="text-xs font-semibold text-gray-700">
                            {formatDate(selectedOrder.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                          <Package size={17} />
                        </div>

                        <div>
                          <p className="text-[10px] text-gray-400">Store</p>
                          <p className="text-xs font-semibold text-gray-700">
                            {selectedOrder.storeName || "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Delivery */}
                  <div className="rounded-xl border border-gray-100 p-4">
                    <h3 className="mb-3 text-sm font-bold text-[#19372B]">
                      Delivery Information
                    </h3>

                    <div className="flex gap-3">
                      <MapPin
                        size={18}
                        className="shrink-0 text-green-600"
                      />

                      <div>
                        <p className="text-xs font-semibold text-gray-700">
                          {selectedOrder.deliveryInfo?.address || "N/A"}
                        </p>

                        <p className="mt-1 text-[11px] text-gray-400">
                          {[
                            selectedOrder.deliveryInfo?.area,
                            selectedOrder.deliveryInfo?.city,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>

                        {selectedOrder.deliveryInfo?.instructions && (
                          <p className="mt-2 text-[11px] text-gray-500">
                            Note: {selectedOrder.deliveryInfo.instructions}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Products */}
                  <div>
                    <h3 className="mb-3 text-sm font-bold text-[#19372B]">
                      Ordered Products
                    </h3>

                    <div className="overflow-hidden rounded-xl border border-gray-100">
                      {selectedOrder.items?.map((item, index) => (
                        <div
                          key={`${item.productId}-${index}`}
                          className="flex items-center justify-between gap-3 border-b border-gray-100 p-3 last:border-0"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.productName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Package
                                  size={19}
                                  className="text-gray-400"
                                />
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-gray-800">
                                {item.productName}
                              </p>

                              <p className="mt-1 text-[10px] text-gray-400">
                                {formatCurrency(item.price)} × {item.quantity}
                              </p>
                            </div>
                          </div>

                          <p className="shrink-0 text-xs font-bold text-[#19372B]">
                            {formatCurrency(item.subtotal)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="rounded-xl bg-[#19372B] p-5 text-white">
                    <div className="flex justify-between text-xs text-white/70">
                      <span>Subtotal</span>
                      <span>
                        {formatCurrency(selectedOrder.subtotal)}
                      </span>
                    </div>

                    <div className="mt-3 flex justify-between text-xs text-white/70">
                      <span>Delivery Charge</span>
                      <span>
                        {formatCurrency(selectedOrder.deliveryCharge)}
                      </span>
                    </div>

                    <div className="mt-4 flex justify-between border-t border-white/10 pt-4">
                      <span className="text-sm font-semibold">
                        Total Amount
                      </span>

                      <span className="text-xl font-bold text-[#91E87D]">
                        {formatCurrency(selectedOrder.totalAmount)}
                      </span>
                    </div>

                    <p className="mt-3 text-[10px] text-white/50">
                      Payment Method: {selectedOrder.paymentMethod || "N/A"}
                    </p>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F8F3]" />}>
      <OrdersPageInner />
    </Suspense>
  );
}

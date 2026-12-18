"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Truck,
  Clock,
  PackageCheck,
  CheckCircle2,
  Search,
  Eye,
  MapPin,
  Phone,
  CalendarDays,
  Loader2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
  UserRound,
  ShoppingBag,
  AlertCircle,
  Package,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type DeliveryStatus =
  | "Pending"
  | "Processing"
  | "On the Way"
  | "Delivered"
  | "Cancelled";

type Delivery = {
  _id: string;
  deliveryId: string;
  orderId: string;
  customer: string;
  customerPhone: string;
  address: string;
  rider: string;
  riderPhone: string;
  date: string;
  status: DeliveryStatus;
  orderStatus: string;
  totalAmount: number;
  createdAt: string;
  updatedAt: string;
};

type Summary = {
  total: number;
  pending: number;
  processing: number;
  onTheWay: number;
  delivered: number;
  cancelled: number;
  successRate: number;
  remaining: number;
};

type Performance = {
  total: number;
  delivered: number;
  pending: number;
  processing: number;
  onTheWay: number;
  cancelled: number;
  successRate: number;
  remaining: number;
};

type Pagination = {
  currentPage: number;
  limit: number;
  totalDeliveries: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const emptySummary: Summary = {
  total: 0,
  pending: 0,
  processing: 0,
  onTheWay: 0,
  delivered: 0,
  cancelled: 0,
  successRate: 0,
  remaining: 0,
};

const emptyPerformance: Performance = {
  total: 0,
  delivered: 0,
  pending: 0,
  processing: 0,
  onTheWay: 0,
  cancelled: 0,
  successRate: 0,
  remaining: 0,
};

const statusStyles: Record<DeliveryStatus, string> = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Processing: "bg-blue-50 text-blue-700 border-blue-200",
  "On the Way": "bg-purple-50 text-purple-700 border-purple-200",
  Delivered: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

function formatDate(date: string) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function StatusBadge({ status }: { status: DeliveryStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
    >
      <span
        className={`mr-2 h-1.5 w-1.5 rounded-full ${
          status === "Delivered"
            ? "bg-green-600"
            : status === "Cancelled"
              ? "bg-red-600"
              : status === "Pending"
                ? "bg-amber-500"
                : status === "Processing"
                  ? "bg-blue-600"
                  : "bg-purple-600"
        }`}
      />
      {status}
    </span>
  );
}

export default function AdminDeliveriesPage() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);
  const [performance, setPerformance] =
    useState<Performance>(emptyPerformance);

  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    limit: 10,
    totalDeliveries: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDelivery, setSelectedDelivery] =
    useState<Delivery | null>(null);

  const fetchDeliveries = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }
      setError("");

      const params = new URLSearchParams({
        page: String(currentPage),
        limit: "10",
        search,
        status: statusFilter,
      });

      const response = await fetch(
        `${API_URL}/api/admin/deliveries?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load deliveries.");
      }

      const payload = result.data || {};
      const serverSummary: Summary = payload.summary || emptySummary;

      setDeliveries(payload.deliveries || []);
      setSummary(serverSummary);
      setPerformance({
        ...emptyPerformance,
        ...(payload.performance || {}),
        total: serverSummary.total,
        remaining: serverSummary.remaining,
      });

      if (payload.pagination) {
        setPagination(payload.pagination);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while loading deliveries.";

      setError(message);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, [currentPage, search, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchDeliveries();
    }, 300);

    const refreshSilently = () => {
      fetchDeliveries(false);
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        refreshSilently();
      }
    };

    const interval = window.setInterval(refreshSilently, 30000);

    window.addEventListener("focus", refreshSilently);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshSilently);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [fetchDeliveries]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const progressItems = [
    {
      label: "Delivered",
      count: performance.delivered,
      color: "bg-green-500",
      percentage:
        performance.total > 0
          ? (performance.delivered / performance.total) * 100
          : 0,
    },
    {
      label: "On the Way",
      count: performance.onTheWay,
      color: "bg-purple-500",
      percentage:
        performance.total > 0
          ? (performance.onTheWay / performance.total) * 100
          : 0,
    },
    {
      label: "Processing",
      count: performance.processing,
      color: "bg-blue-500",
      percentage:
        performance.total > 0
          ? (performance.processing / performance.total) * 100
          : 0,
    },
    {
      label: "Pending",
      count: performance.pending,
      color: "bg-amber-500",
      percentage:
        performance.total > 0
          ? (performance.pending / performance.total) * 100
          : 0,
    },
    {
      label: "Cancelled",
      count: performance.cancelled,
      color: "bg-red-500",
      percentage:
        performance.total > 0
          ? (performance.cancelled / performance.total) * 100
          : 0,
    },
  ];

  const successRate = Math.min(
    100,
    Math.max(0, Number(performance.successRate || 0))
  );

  const summaryCards = [
    {
      title: "Total Deliveries",
      value: summary.total,
      icon: Truck,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
      description: "All orders",
    },
    {
      title: "Pending",
      value: summary.pending,
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      description: "Awaiting confirmation",
    },
    {
      title: "On the Way",
      value: summary.onTheWay,
      icon: Package,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      description: "Currently shipping",
    },
    {
      title: "Delivered",
      value: summary.delivered,
      icon: PackageCheck,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      description: "Successfully delivered",
    },
  ];

  return (
    <div className="min-h-screen space-y-6 bg-[#f8faf7] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-700">
            <Truck size={16} />
            Admin Dashboard
            <span className="text-gray-400">/</span>
            <span className="text-gray-500">Deliveries</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Delivery Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor and manage all customer deliveries.
          </p>
        </div>

        <button
          onClick={() => fetchDeliveries()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold text-gray-900">
                    {card.value.toLocaleString()}
                  </h2>

                  <p className="mt-2 text-xs text-gray-400">
                    {card.description}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${card.iconBg}`}>
                  <Icon size={23} className={card.iconColor} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Performance Section */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Success Rate */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Delivery Performance
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Overall delivery success rate.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">
            <div
              className="relative flex h-44 w-44 shrink-0 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#16a34a ${successRate}%, #e5e7eb ${successRate}% 100%)`,
              }}
            >
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
                <span className="text-3xl font-bold text-gray-900">
                  {successRate.toFixed(1)}%
                </span>
                <span className="mt-1 text-xs text-gray-500">
                  Success Rate
                </span>
              </div>
            </div>

            <div className="w-full space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-green-50 p-2">
                    <CheckCircle2
                      size={20}
                      className="text-green-600"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      Delivered Successfully
                    </p>
                    <p className="text-xs text-gray-400">
                      Completed orders
                    </p>
                  </div>
                </div>

                <span className="text-lg font-bold text-gray-900">
                  {performance.delivered}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-amber-50 p-2">
                    <Clock size={20} className="text-amber-600" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      Remaining Deliveries
                    </p>
                    <p className="text-xs text-gray-400">
                      Active deliveries
                    </p>
                  </div>
                </div>

                <span className="text-lg font-bold text-gray-900">
                  {performance.remaining}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-red-50 p-2">
                    <AlertCircle size={20} className="text-red-600" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700">
                      Cancelled
                    </p>
                    <p className="text-xs text-gray-400">
                      Cancelled orders
                    </p>
                  </div>
                </div>

                <span className="text-lg font-bold text-gray-900">
                  {performance.cancelled}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Status Progress */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Delivery Status
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Current order status distribution.
            </p>
          </div>

          <div className="space-y-5">
            {progressItems.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600">
                    {item.label}
                  </span>

                  <span className="text-sm font-bold text-gray-900">
                    {item.count}
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{
                      width: `${item.percentage}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Delivery Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                All Deliveries
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Manage and track customer orders.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Search */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Search delivery..."
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100 sm:w-64"
                />
              </div>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => handleStatusFilter(e.target.value)}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="on_the_way">On the Way</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            <p>{error}</p>

            <button
              onClick={() => fetchDeliveries()}
              className="ml-auto shrink-0 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3">
            <Loader2 size={32} className="animate-spin text-green-600" />
            <p className="text-sm text-gray-500">
              Loading deliveries...
            </p>
          </div>
        ) : !error && deliveries.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-4 text-center">
            <div className="mb-4 rounded-2xl bg-green-50 p-4">
              <Truck size={35} className="text-green-600" />
            </div>

            <h3 className="text-lg font-bold text-gray-800">
              No Deliveries Found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              No delivery records match your search or selected filter.
            </p>
          </div>
        ) : !error ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <th className="px-6 py-4">Delivery ID</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Delivery Person</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {deliveries.map((delivery) => (
                    <tr
                      key={delivery._id}
                      className="transition hover:bg-green-50/40"
                    >
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-gray-800">
                          {delivery.deliveryId || "N/A"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          Order: {delivery.orderId || "N/A"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-gray-800">
                          {delivery.customer || "Unknown"}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                          <Phone size={12} />
                          {delivery.customerPhone || "N/A"}
                        </p>
                      </td>

                      <td className="max-w-[200px] px-6 py-4">
                        <p className="flex items-start gap-2 text-sm text-gray-600">
                          <MapPin
                            size={15}
                            className="mt-0.5 shrink-0 text-green-600"
                          />
                          <span className="line-clamp-2">
                            {delivery.address || "Address not available"}
                          </span>
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-gray-700">
                          {delivery.rider || "Not Assigned"}
                        </p>

                        {delivery.riderPhone && (
                          <p className="mt-1 text-xs text-gray-400">
                            {delivery.riderPhone}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <p className="flex items-center gap-2 text-sm text-gray-600">
                          <CalendarDays
                            size={14}
                            className="text-gray-400"
                          />
                          {formatDate(delivery.date)}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={delivery.status} />
                      </td>

                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => setSelectedDelivery(delivery)}
                          title="View Delivery Details"
                          className="inline-flex items-center justify-center rounded-lg bg-green-50 p-2.5 text-green-700 transition hover:bg-green-100"
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-gray-800">
                  {deliveries.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-800">
                  {pagination.totalDeliveries}
                </span>{" "}
                deliveries
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={!pagination.hasPreviousPage || loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="rounded-lg bg-green-50 px-4 py-2 text-sm font-bold text-green-700">
                  {pagination.currentPage || currentPage} /{" "}
                  {pagination.totalPages || 1}
                </span>

                <button
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  disabled={!pagination.hasNextPage || loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        ) : null}
      </div>

      {/* Delivery Details Modal */}
      {selectedDelivery && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedDelivery(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Delivery Details
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Order #{selectedDelivery.orderId}
                </p>
              </div>

              <button
                onClick={() => setSelectedDelivery(null)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-green-50 p-4">
                <div>
                  <p className="text-xs font-medium text-green-700">
                    Delivery Status
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={selectedDelivery.status} />
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    Order Amount
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {formatCurrency(selectedDelivery.totalAmount)}
                  </p>
                </div>
              </div>

              {/* Order Information */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
                  <ShoppingBag size={17} className="text-green-600" />
                  Order Information
                </h3>

                <div className="space-y-3 rounded-xl border border-gray-100 p-4">
                  <DetailRow
                    label="Delivery ID"
                    value={selectedDelivery.deliveryId}
                  />
                  <DetailRow
                    label="Order ID"
                    value={selectedDelivery.orderId}
                  />
                  <DetailRow
                    label="Order Status"
                    value={selectedDelivery.orderStatus}
                  />
                  <DetailRow
                    label="Order Date"
                    value={formatDate(selectedDelivery.createdAt)}
                  />
                  <DetailRow
                    label="Last Updated"
                    value={formatDate(selectedDelivery.updatedAt)}
                  />
                </div>
              </div>

              {/* Customer Information */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
                  <UserRound size={17} className="text-green-600" />
                  Customer Information
                </h3>

                <div className="space-y-3 rounded-xl border border-gray-100 p-4">
                  <DetailRow
                    label="Customer Name"
                    value={selectedDelivery.customer}
                  />
                  <DetailRow
                    label="Phone Number"
                    value={selectedDelivery.customerPhone}
                  />
                  <DetailRow
                    label="Delivery Address"
                    value={selectedDelivery.address}
                  />
                </div>
              </div>

              {/* Rider Information */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
                  <Truck size={17} className="text-green-600" />
                  Delivery Person
                </h3>

                <div className="space-y-3 rounded-xl border border-gray-100 p-4">
                  <DetailRow
                    label="Assigned Rider"
                    value={selectedDelivery.rider || "Not Assigned"}
                  />
                  <DetailRow
                    label="Rider Phone"
                    value={selectedDelivery.riderPhone || "Not Available"}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-gray-100 p-5">
              <button
                onClick={() => setSelectedDelivery(null)}
                className="w-full rounded-xl bg-green-600 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex flex-col justify-between gap-1 sm:flex-row sm:gap-4">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="break-words text-sm font-semibold text-gray-800 sm:max-w-[60%] sm:text-right">
        {value || "N/A"}
      </span>
    </div>
  );
}
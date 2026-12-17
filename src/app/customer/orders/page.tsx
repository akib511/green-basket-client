"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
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
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  items: OrderItem[];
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
  `৳${price.toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function getStatusStyle(status: string) {
  switch (status) {
    case "delivered":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-red-100 text-red-600";
    case "shipped":
      return "bg-blue-100 text-blue-700";
    case "processing":
      return "bg-amber-100 text-amber-700";
    case "confirmed":
      return "bg-indigo-100 text-indigo-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState({
    message: "",
    type: "success",
  });

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        credentials: "include",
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
        message: "Order cancelled successfully.",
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

  const filteredOrders = orders.filter((order) => {
    const matchesFilter =
      activeFilter === "all" ||
      order.orderStatus === activeFilter;

    const searchText = search.toLowerCase();

    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchText) ||
      order.storeName?.toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  const totalItems = (order: Order) =>
    order.items.reduce((total, item) => total + item.quantity, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Page Heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <ShoppingBag size={16} />
            <span>Customer Portal</span>
            <span>/</span>
            <span className="text-[#247A35]">My Orders</span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-gray-800 sm:text-3xl">
            My Orders
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View and manage all your grocery orders.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:border-green-300 hover:text-[#247A35] disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh Orders
        </button>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            title: "Total Orders",
            value: orders.length,
            color: "text-blue-600 bg-blue-50",
            icon: ShoppingBag,
          },
          {
            title: "Pending",
            value: orders.filter(
              (order) => order.orderStatus === "pending",
            ).length,
            color: "text-amber-600 bg-amber-50",
            icon: Package,
          },
          {
            title: "Processing",
            value: orders.filter((order) =>
              ["confirmed", "processing", "shipped"].includes(
                order.orderStatus,
              ),
            ).length,
            color: "text-purple-600 bg-purple-50",
            icon: RefreshCw,
          },
          {
            title: "Delivered",
            value: orders.filter(
              (order) => order.orderStatus === "delivered",
            ).length,
            color: "text-green-600 bg-green-50",
            icon: Store,
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={21} />
              </div>

              <h3 className="mt-4 text-2xl font-extrabold text-gray-800">
                {stat.value}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {stat.title}
              </p>
            </div>
          );
        })}
      </section>

      {/* Notification */}
      {notice.message && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "error"
              ? "border-red-200 bg-red-50 text-red-600"
              : "border-green-200 bg-green-50 text-green-700"
          }`}
        >
          <span>{notice.message}</span>

          <button
            type="button"
            onClick={() =>
              setNotice({ message: "", type: "success" })
            }
          >
            <XCircle size={18} />
          </button>
        </div>
      )}

      {/* Orders Container */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Search */}
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="relative max-w-md">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by order number or store..."
              className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm outline-none transition focus:border-[#247A35] focus:bg-white focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto border-b border-gray-100 px-5 py-4 sm:px-6">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`shrink-0 rounded-lg px-4 py-2 text-xs font-semibold capitalize transition ${
                activeFilter === filter
                  ? "bg-[#247A35] text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-green-50 hover:text-[#247A35]"
              }`}
            >
              {filter === "all" ? "All Orders" : filter}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2
              size={35}
              className="animate-spin text-[#247A35]"
            />
          </div>
        ) : filteredOrders.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-green-50 text-[#247A35]">
              <Package size={36} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-800">
              {orders.length === 0
                ? "No Orders Yet"
                : "No Matching Orders"}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-400">
              {orders.length === 0
                ? "Your grocery orders will appear here after you complete checkout."
                : "Try changing your search or selecting another order status."}
            </p>

            {orders.length === 0 && (
              <Link
                href="/shop"
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#247A35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#195D29]"
              >
                Start Shopping
                <ArrowRight size={17} />
              </Link>
            )}
          </div>
        ) : (
          /* Orders List */
          <div className="divide-y divide-gray-100">
            {filteredOrders.map((order) => (
              <div
                key={order._id}
                className="p-5 transition hover:bg-gray-50/70 sm:p-6"
              >
                {/* Order Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-bold text-gray-800">
                        {order.orderNumber}
                      </h3>

                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${getStatusStyle(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        {formatDate(order.createdAt)}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Store size={14} />
                        {order.storeName || "GreenBasket Store"}
                      </span>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs text-gray-400">
                      Total Amount
                    </p>

                    <p className="mt-1 text-xl font-extrabold text-[#174D27]">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                </div>

                {/* Product Information */}
                <div className="mt-5 flex flex-col justify-between gap-4 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-[#247A35]">
                      <ShoppingBag size={22} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-gray-700">
                        {totalItems(order)} Items
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {order.items
                          .slice(0, 2)
                          .map((item) => item.productName)
                          .join(", ")}

                        {order.items.length > 2 &&
                          ` +${order.items.length - 2} more`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold capitalize text-gray-500">
                      Payment: {order.paymentStatus}
                    </span>

                    {order.orderStatus === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleCancelOrder(order._id)}
                        disabled={cancellingId === order._id}
                        className="rounded-lg border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {cancellingId === order._id
                          ? "Cancelling..."
                          : "Cancel Order"}
                      </button>
                    )}

                    <Link
                      href={`/customer/orders/${order._id}`}
                      className="flex items-center gap-2 rounded-lg bg-[#247A35] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#195D29]"
                    >
                      View Details
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        {!loading && filteredOrders.length > 0 && (
          <div className="border-t border-gray-100 bg-gray-50 px-5 py-4 text-xs text-gray-400 sm:px-6">
            Showing {filteredOrders.length} of {orders.length} orders
          </div>
        )}
      </section>
    </div>
  );
}
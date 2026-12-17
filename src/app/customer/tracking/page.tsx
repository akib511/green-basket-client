"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  Search,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  MapPin,
  Store,
  ArrowRight,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Order {
  _id: string;
  orderNumber: string;
  storeName: string;
  orderStatus: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
  deliveryInfo?: {
    name: string;
    phone: string;
    address: string;
  };
  items: {
    productName: string;
    quantity: number;
    imageUrl?: string;
  }[];
}

const trackingSteps = [
  { value: "pending", label: "Order Placed", icon: Clock3 },
  { value: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { value: "processing", label: "Processing", icon: Package },
  { value: "shipped", label: "Out for Delivery", icon: Truck },
  { value: "delivered", label: "Delivered", icon: CheckCircle2 },
];

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

export default function CustomerTrackingPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load orders.");
      }

      const orderList: Order[] = result.data || [];

      setOrders(orderList);

      setSelectedOrder((current) => {
        if (current) {
          return (
            orderList.find((order) => order._id === current._id) || null
          );
        }

        return null;
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const activeOrders = orders.filter(
    (order) =>
      !["delivered", "cancelled"].includes(order.orderStatus)
  );

  const filteredOrders = activeOrders.filter((order) =>
    order.orderNumber.toLowerCase().includes(search.toLowerCase())
  );

  const getCurrentStep = (status: string) =>
    trackingSteps.findIndex((step) => step.value === status);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-green-700">
            Order Management
          </p>

          <h1 className="text-2xl font-bold text-gray-900">
            Track Your Orders
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Follow your grocery delivery progress.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Orders</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {activeOrders.length}
              </h2>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-700">
              <Truck size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Delivered Orders</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {orders.filter(
                  (order) => order.orderStatus === "delivered"
                ).length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <CheckCircle2 size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by order number..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <LoaderCircle className="h-9 w-9 animate-spin text-green-700" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
          <p className="font-semibold text-red-700">{error}</p>

          <button
            onClick={fetchOrders}
            className="mt-4 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-700">
            <Package size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            {search ? "No Matching Orders" : "No Active Orders"}
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            {search
              ? "Try searching with another order number."
              : "Your active orders will appear here when you place an order."}
          </p>

          {!search && (
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              <ShoppingBag size={17} />
              Explore Products
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Order List */}
          <div className="space-y-4 lg:col-span-2">
            <h2 className="font-bold text-gray-900">
              Active Deliveries ({filteredOrders.length})
            </h2>

            {filteredOrders.map((order) => (
              <button
                key={order._id}
                onClick={() => setSelectedOrder(order)}
                className={`w-full rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:border-green-300 ${
                  selectedOrder?._id === order._id
                    ? "border-green-600 ring-2 ring-green-100"
                    : "border-gray-100"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-400">Order Number</p>
                    <p className="mt-1 font-bold text-gray-900">
                      #{order.orderNumber}
                    </p>
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold capitalize text-green-700">
                    {order.orderStatus}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                  <Store size={15} />
                  {order.storeName || "GreenBasket Store"}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-sm text-gray-500">
                    {order.items?.length || 0} products
                  </span>

                  <span className="font-bold text-green-700">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Tracking Details */}
          <div className="lg:col-span-3">
            {selectedOrder ? (
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-gray-500">
                      Tracking Details
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-gray-900">
                      #{selectedOrder.orderNumber}
                    </h2>
                  </div>

                  <Link
                    href={`/customer/orders/${selectedOrder._id}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
                  >
                    Details
                    <ArrowRight size={15} />
                  </Link>
                </div>

                <div className="mt-8 space-y-0">
                  {trackingSteps.map((step, index) => {
                    const Icon = step.icon;
                    const currentStep = getCurrentStep(
                      selectedOrder.orderStatus
                    );
                    const completed = index <= currentStep;
                    const isCurrent = index === currentStep;

                    return (
                      <div key={step.value} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                              completed
                                ? "bg-green-700 text-white"
                                : "bg-gray-100 text-gray-400"
                            } ${
                              isCurrent
                                ? "ring-4 ring-green-100"
                                : ""
                            }`}
                          >
                            <Icon size={20} />
                          </div>

                          {index !== trackingSteps.length - 1 && (
                            <div
                              className={`h-14 w-0.5 ${
                                index < currentStep
                                  ? "bg-green-700"
                                  : "bg-gray-200"
                              }`}
                            />
                          )}
                        </div>

                        <div className="pb-10 pt-1">
                          <p
                            className={`font-semibold ${
                              completed
                                ? "text-gray-900"
                                : "text-gray-400"
                            }`}
                          >
                            {step.label}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            {isCurrent
                              ? "Current order status"
                              : completed
                                ? "Completed"
                                : "Waiting for update"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Delivery Address */}
                <div className="mt-2 rounded-xl bg-gray-50 p-4">
                  <div className="flex items-center gap-2 font-semibold text-gray-900">
                    <MapPin size={18} className="text-green-700" />
                    Delivery Address
                  </div>

                  <p className="mt-2 text-sm text-gray-600">
                    {selectedOrder.deliveryInfo?.address ||
                      "Address not available"}
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    {selectedOrder.deliveryInfo?.name || ""}
                    {selectedOrder.deliveryInfo?.phone
                      ? ` · ${selectedOrder.deliveryInfo.phone}`
                      : ""}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-5">
                  <div>
                    <p className="text-xs text-gray-500">Payment Status</p>
                    <p className="mt-1 text-sm font-semibold capitalize text-gray-900">
                      {selectedOrder.paymentStatus || "Unpaid"}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-500">Total Amount</p>
                    <p className="mt-1 text-lg font-bold text-green-700">
                      {formatPrice(selectedOrder.totalAmount)}
                    </p>
                  </div>
                </div>
              </section>
            ) : (
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
                <div className="rounded-full bg-green-50 p-5 text-green-700">
                  <Truck size={32} />
                </div>

                <h2 className="mt-5 text-lg font-bold text-gray-900">
                  Select an Order
                </h2>

                <p className="mt-2 max-w-xs text-sm text-gray-500">
                  Select an order from the list to see its delivery progress.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Cancelled Orders */}
      {!loading &&
        !error &&
        orders.some((order) => order.orderStatus === "cancelled") && (
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
              <XCircle size={19} className="text-red-500" />
              Cancelled Orders
            </h2>

            <div className="space-y-3">
              {orders
                .filter((order) => order.orderStatus === "cancelled")
                .map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 p-4"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">
                        #{order.orderNumber}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {order.storeName}
                      </p>
                    </div>

                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                      Cancelled
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}
    </div>
  );
}
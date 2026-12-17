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
  Loader2,
  ArrowRight,
  MapPin,
  RefreshCw,
} from "lucide-react";

type Order = {
  _id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  totalAmount: number;
  items: {
    name?: string;
    productName?: string;
    quantity: number;
    imageUrl?: string;
  }[];
  createdAt: string;
  deliveryInfo?: {
    address?: string;
    city?: string;
    area?: string;
  };
};

const trackingSteps = [
  { status: "pending", label: "Order Placed", icon: Package },
  { status: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { status: "processing", label: "Processing", icon: Clock3 },
  { status: "shipped", label: "Shipped", icon: Truck },
  { status: "delivered", label: "Delivered", icon: CheckCircle2 },
];

const formatPrice = (price: number) =>
  `৳${(price || 0).toLocaleString("en-BD")}`;

export default function CustomerTrackingPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:5000/api/orders", {
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load orders.");
      }

      const data = result.data || result.orders || result;
      setOrders(Array.isArray(data) ? data : []);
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

  const filteredOrders = orders.filter((order) =>
    order.orderNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const getCurrentStep = (status: string) =>
    trackingSteps.findIndex((step) => step.status === status?.toLowerCase());

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Track Your Orders
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Follow your grocery orders and check their current delivery status.
        </p>
      </div>

      {/* Search and Refresh */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order number..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
          />
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-green-700" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center">
          <XCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />
          <p className="font-semibold text-red-700">{error}</p>
          <button
            onClick={fetchOrders}
            className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-gray-100 bg-white px-5 py-16 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
            <Package className="h-8 w-8 text-green-700" />
          </div>

          <h2 className="text-lg font-bold text-gray-900">
            {search ? "No Matching Orders" : "No Orders Yet"}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {search
              ? "Try searching with a different order number."
              : "Your order tracking information will appear here."}
          </p>

          {!search && (
            <Link
              href="/shop"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
            >
              Start Shopping <ArrowRight size={16} />
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const status = order.orderStatus?.toLowerCase();
            const cancelled = status === "cancelled";
            const currentStep = getCurrentStep(status);

            return (
              <div
                key={order._id}
                className="overflow-hidden rounded-xl border border-gray-100 bg-white"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5">
                  <div>
                    <p className="text-xs text-gray-500">Order Number</p>
                    <h3 className="mt-1 font-bold text-gray-900">
                      #{order.orderNumber}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString(
                        "en-BD",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>

                  <div className="text-right">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                        cancelled
                          ? "bg-red-100 text-red-700"
                          : status === "delivered"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {order.orderStatus}
                    </span>

                    <p className="mt-2 text-sm font-bold text-gray-900">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                </div>

                {/* Items */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50 text-green-700">
                      <Package size={22} />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {order.items?.length || 0} Products
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {order.items
                          ?.slice(0, 2)
                          .map(
                            (item) =>
                              item.name || item.productName || "Product"
                          )
                          .join(", ")}
                        {(order.items?.length || 0) > 2 && "..."}
                      </p>
                    </div>
                  </div>

                  {order.deliveryInfo && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <MapPin size={15} className="text-green-700" />
                      <span>
                        {[
                          order.deliveryInfo.area,
                          order.deliveryInfo.city,
                        ]
                          .filter(Boolean)
                          .join(", ") || "Delivery Address"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Progress */}
                <div className="border-t border-gray-100 bg-gray-50/70 p-5">
                  <h4 className="mb-6 text-sm font-bold text-gray-800">
                    Delivery Progress
                  </h4>

                  {cancelled ? (
                    <div className="flex items-center gap-3 rounded-lg bg-red-50 p-4">
                      <XCircle className="h-6 w-6 text-red-600" />
                      <div>
                        <p className="text-sm font-bold text-red-700">
                          Order Cancelled
                        </p>
                        <p className="mt-1 text-xs text-red-600">
                          This order has been cancelled.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-5 gap-2">
                      {trackingSteps.map((step, index) => {
                        const Icon = step.icon;
                        const completed =
                          currentStep >= 0 && index <= currentStep;

                        return (
                          <div
                            key={step.status}
                            className="relative flex flex-col items-center text-center"
                          >
                            {index !== trackingSteps.length - 1 && (
                              <div
                                className={`absolute left-[calc(50%+17px)] top-4 h-0.5 w-[calc(100%-26px)] ${
                                  currentStep > index
                                    ? "bg-green-600"
                                    : "bg-gray-200"
                                }`}
                              />
                            )}

                            <div
                              className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full ${
                                completed
                                  ? "bg-green-700 text-white"
                                  : "bg-gray-200 text-gray-400"
                              }`}
                            >
                              <Icon size={16} />
                            </div>

                            <p
                              className={`mt-3 text-[10px] font-semibold sm:text-xs ${
                                completed
                                  ? "text-green-800"
                                  : "text-gray-400"
                              }`}
                            >
                              {step.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 p-5">
                  <div>
                    <span className="text-xs text-gray-500">
                      Payment:{" "}
                    </span>
                    <span
                      className={`text-xs font-bold capitalize ${
                        order.paymentStatus === "paid"
                          ? "text-green-700"
                          : "text-amber-700"
                      }`}
                    >
                      {order.paymentStatus || "Unpaid"}
                    </span>
                  </div>

                  <Link
                    href={`/customer/orders/${order._id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-green-800"
                  >
                    View Details <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
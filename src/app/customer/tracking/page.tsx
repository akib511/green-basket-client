"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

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
  X,
  CalendarDays,
  CreditCard,
  User,
  Phone,
  Store,
  ShoppingBag,
  Receipt,
} from "lucide-react";

type OrderItem = {
  productId?: string;
  name?: string;
  productName?: string;
  quantity: number;
  imageUrl?: string;
  price?: number;
  unitPrice?: number;
  subtotal?: number;
};

type Order = {
  _id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  totalAmount: number;
  subtotal?: number;
  deliveryFee?: number;
  discount?: number;
  paymentMethod?: string;
  items: OrderItem[];
  createdAt: string;
  deliveryInfo?: {
    name?: string;
    fullName?: string;
    phone?: string;
    address?: string;
    city?: string;
    area?: string;
    note?: string;
  };
  storeName?: string;
  store?: {
    name?: string;
    storeName?: string;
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

const getProductName = (item: OrderItem) =>
  item.name || item.productName || "Grocery Product";

const getItemPrice = (item: OrderItem) =>
  item.price || item.unitPrice || 0;

export default function CustomerTrackingPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch("http://localhost:5000/api/orders", {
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

  useEffect(() => deferInEffect(() => {
    fetchOrders();
  }), []);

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

  const filteredOrders = orders.filter((order) =>
    order.orderNumber?.toLowerCase().includes(search.toLowerCase())
  );

  const getCurrentStep = (status: string) =>
    trackingSteps.findIndex(
      (step) => step.status === status?.toLowerCase()
    );

  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      case "shipped":
        return "bg-blue-100 text-blue-700";
      case "processing":
        return "bg-purple-100 text-purple-700";
      case "confirmed":
        return "bg-emerald-100 text-emerald-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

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
                className="overflow-hidden rounded-xl border border-gray-100 bg-white transition hover:border-green-100 hover:shadow-sm"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5">
                  <div>
                    <p className="text-xs text-gray-500">
                      Order Number
                    </p>

                    <h3 className="mt-1 font-bold text-gray-900">
                      #{order.orderNumber}
                    </h3>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                      <CalendarDays size={13} />
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="text-right">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(
                        status
                      )}`}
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

                      <p className="mt-1 max-w-md text-xs text-gray-500">
                        {order.items
                          ?.slice(0, 2)
                          .map(getProductName)
                          .join(", ")}
                        {(order.items?.length || 0) > 2 && "..."}
                      </p>
                    </div>
                  </div>

                  {order.deliveryInfo && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <MapPin
                        size={15}
                        className="shrink-0 text-green-700"
                      />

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

                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-green-800"
                  >
                    View Details <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Details Dialog */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedOrder(null);
            }
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Dialog Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-7">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
                    <Receipt size={19} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Order Details
                    </h2>

                    <p className="text-xs text-gray-500">
                      #{selectedOrder.orderNumber}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                aria-label="Close dialog"
              >
                <X size={19} />
              </button>
            </div>

            {/* Dialog Body */}
            <div className="overflow-y-auto p-5 sm:p-7">
              {/* Status Overview */}
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-green-100 bg-green-50/70 p-4">
                <div>
                  <p className="text-xs font-medium text-gray-500">
                    Order Status
                  </p>

                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-bold capitalize ${getStatusStyle(
                      selectedOrder.orderStatus
                    )}`}
                  >
                    {selectedOrder.orderStatus}
                  </span>
                </div>

                <div className="text-right">
                  <p className="text-xs text-gray-500">Order Date</p>

                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>
              </div>

              {/* Products */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <ShoppingBag size={17} className="text-green-700" />

                  <h3 className="text-sm font-bold text-gray-900">
                    Ordered Products ({selectedOrder.items?.length || 0})
                  </h3>
                </div>

                <div className="divide-y divide-gray-100 rounded-xl border border-gray-100">
                  {selectedOrder.items?.map((item, index) => (
                    <div
                      key={`${item.productId || item.name || "product"}-${index}`}
                      className="flex items-center gap-3 p-3 sm:p-4"
                    >
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={getProductName(item)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-green-700">
                            <Package size={23} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {getProductName(item)}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold text-gray-900">
                          {formatPrice(
                            item.subtotal ??
                              getItemPrice(item) * item.quantity
                          )}
                        </p>

                        {getItemPrice(item) > 0 && (
                          <p className="mt-1 text-[11px] text-gray-400">
                            {formatPrice(getItemPrice(item))} / item
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Delivery Information */}
              <section className="mt-6">
                <div className="mb-3 flex items-center gap-2">
                  <MapPin size={17} className="text-green-700" />

                  <h3 className="text-sm font-bold text-gray-900">
                    Delivery Information
                  </h3>
                </div>

                <div className="space-y-3 rounded-xl border border-gray-100 p-4">
                  {(selectedOrder.deliveryInfo?.name ||
                    selectedOrder.deliveryInfo?.fullName) && (
                    <div className="flex items-start gap-3">
                      <User
                        size={17}
                        className="mt-0.5 text-gray-400"
                      />

                      <div>
                        <p className="text-xs text-gray-400">
                          Recipient
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-800">
                          {selectedOrder.deliveryInfo.name ||
                            selectedOrder.deliveryInfo.fullName}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedOrder.deliveryInfo?.phone && (
                    <div className="flex items-start gap-3">
                      <Phone
                        size={17}
                        className="mt-0.5 text-gray-400"
                      />

                      <div>
                        <p className="text-xs text-gray-400">
                          Phone Number
                        </p>

                        <p className="mt-1 text-sm font-medium text-gray-800">
                          {selectedOrder.deliveryInfo.phone}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    <MapPin
                      size={17}
                      className="mt-0.5 text-gray-400"
                    />

                    <div>
                      <p className="text-xs text-gray-400">
                        Delivery Address
                      </p>

                      <p className="mt-1 text-sm leading-6 text-gray-800">
                        {[
                          selectedOrder.deliveryInfo?.address,
                          selectedOrder.deliveryInfo?.area,
                          selectedOrder.deliveryInfo?.city,
                        ]
                          .filter(Boolean)
                          .join(", ") || "Address not available"}
                      </p>
                    </div>
                  </div>

                  {selectedOrder.deliveryInfo?.note && (
                    <div className="border-t border-gray-100 pt-3">
                      <p className="text-xs text-gray-400">
                        Delivery Note
                      </p>

                      <p className="mt-1 text-sm text-gray-700">
                        {selectedOrder.deliveryInfo.note}
                      </p>
                    </div>
                  )}
                </div>
              </section>

              {/* Store Information */}
              {(selectedOrder.storeName || selectedOrder.store?.name ||
                selectedOrder.store?.storeName) && (
                <section className="mt-6">
                  <div className="mb-3 flex items-center gap-2">
                    <Store size={17} className="text-green-700" />

                    <h3 className="text-sm font-bold text-gray-900">
                      Store Information
                    </h3>
                  </div>

                  <div className="rounded-xl border border-gray-100 p-4">
                    <p className="text-sm font-semibold text-gray-800">
                      {selectedOrder.storeName ||
                        selectedOrder.store?.name ||
                        selectedOrder.store?.storeName}
                    </p>
                  </div>
                </section>
              )}

              {/* Payment Summary */}
              <section className="mt-6">
                <div className="mb-3 flex items-center gap-2">
                  <CreditCard size={17} className="text-green-700" />

                  <h3 className="text-sm font-bold text-gray-900">
                    Payment Summary
                  </h3>
                </div>

                <div className="space-y-3 rounded-xl border border-gray-100 p-4">
                  {typeof selectedOrder.subtotal === "number" && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Subtotal</span>

                      <span className="font-medium text-gray-800">
                        {formatPrice(selectedOrder.subtotal)}
                      </span>
                    </div>
                  )}

                  {typeof selectedOrder.deliveryFee === "number" && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Delivery Fee</span>

                      <span className="font-medium text-gray-800">
                        {formatPrice(selectedOrder.deliveryFee)}
                      </span>
                    </div>
                  )}

                  {typeof selectedOrder.discount === "number" &&
                    selectedOrder.discount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Discount</span>

                        <span className="font-medium text-green-700">
                          -{formatPrice(selectedOrder.discount)}
                        </span>
                      </div>
                    )}

                  <div className="flex justify-between border-t border-dashed border-gray-200 pt-3">
                    <span className="text-sm font-bold text-gray-900">
                      Total Amount
                    </span>

                    <span className="text-base font-bold text-green-700">
                      {formatPrice(selectedOrder.totalAmount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                    <span className="text-xs text-gray-500">
                      Payment Status
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                        selectedOrder.paymentStatus === "paid"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {selectedOrder.paymentStatus || "Unpaid"}
                    </span>
                  </div>

                  {selectedOrder.paymentMethod && (
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">
                        Payment Method
                      </span>

                      <span className="font-medium capitalize text-gray-700">
                        {selectedOrder.paymentMethod}
                      </span>
                    </div>
                  )}
                </div>
              </section>

              {/* Delivery Progress */}
              <section className="mt-6">
                <div className="mb-4 flex items-center gap-2">
                  <Truck size={17} className="text-green-700" />

                  <h3 className="text-sm font-bold text-gray-900">
                    Delivery Progress
                  </h3>
                </div>

                {selectedOrder.orderStatus?.toLowerCase() ===
                "cancelled" ? (
                  <div className="flex items-center gap-3 rounded-xl bg-red-50 p-4">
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
                  <div className="grid grid-cols-5 gap-2 rounded-xl bg-gray-50 p-4">
                    {trackingSteps.map((step, index) => {
                      const Icon = step.icon;
                      const currentStep = getCurrentStep(
                        selectedOrder.orderStatus
                      );
                      const completed =
                        currentStep >= 0 && index <= currentStep;

                      return (
                        <div
                          key={step.status}
                          className="relative flex flex-col items-center text-center"
                        >
                          {index !== trackingSteps.length - 1 && (
                            <div
                              className={`absolute left-[calc(50%+15px)] top-3.5 h-0.5 w-[calc(100%-22px)] ${
                                currentStep > index
                                  ? "bg-green-600"
                                  : "bg-gray-200"
                              }`}
                            />
                          )}

                          <div
                            className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${
                              completed
                                ? "bg-green-700 text-white"
                                : "bg-gray-200 text-gray-400"
                            }`}
                          >
                            <Icon size={14} />
                          </div>

                          <p
                            className={`mt-2 text-[9px] font-semibold sm:text-[10px] ${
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
              </section>
            </div>

            {/* Dialog Footer */}
            <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50 px-5 py-4 sm:px-7">
              <p className="text-xs text-gray-500">
                Order #{selectedOrder.orderNumber}
              </p>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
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
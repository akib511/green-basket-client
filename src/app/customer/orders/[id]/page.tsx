"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Package,
  MapPin,
  Phone,
  UserRound,
  CalendarDays,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  LoaderCircle,
  ShoppingBag,
  Store,
  RefreshCw,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface OrderItem {
  productId: string;
  productName: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  unit?: string;
}

interface DeliveryInfo {
  name: string;
  phone: string;
  address: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  storeName: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
  deliveryInfo: DeliveryInfo;
  createdAt: string;
}

const statusSteps = [
  { value: "pending", label: "Order Placed", icon: Clock3 },
  { value: "confirmed", label: "Confirmed", icon: CheckCircle2 },
  { value: "processing", label: "Processing", icon: Package },
  { value: "shipped", label: "On The Way", icon: Truck },
  { value: "delivered", label: "Delivered", icon: CheckCircle2 },
];

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrder = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/orders/${orderId}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load order details.");
      }

      setOrder(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-700";
      case "shipped":
        return "bg-blue-100 text-blue-700";
      case "processing":
        return "bg-purple-100 text-purple-700";
      case "confirmed":
        return "bg-teal-100 text-teal-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle className="mx-auto h-10 w-10 animate-spin text-green-700" />
          <p className="mt-3 text-sm text-gray-500">
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-md text-center">
          <Package className="mx-auto h-14 w-14 text-gray-300" />

          <h2 className="mt-4 text-xl font-bold text-gray-900">
            Order Not Found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error || "We couldn't find this order."}
          </p>

          <button
            onClick={fetchOrder}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <div>
            <Link
              href="/customer/orders"
              className="mt-4 inline-block text-sm font-semibold text-green-700 hover:underline"
            >
              Back to My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentStep = statusSteps.findIndex(
    (step) => step.value === order.orderStatus
  );

  const isCancelled = order.orderStatus === "cancelled";

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/customer/orders"
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700"
          >
            <ArrowLeft size={16} />
            Back to My Orders
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Order Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Order #{order.orderNumber}
          </p>
        </div>

        <button
          onClick={fetchOrder}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Order Status */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">Current Order Status</p>

            <span
              className={`mt-2 inline-flex rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(
                order.orderStatus
              )}`}
            >
              {order.orderStatus}
            </span>
          </div>

          <div className="text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <CalendarDays size={16} />
              {formatDate(order.createdAt)}
            </div>
          </div>
        </div>

        {isCancelled ? (
          <div className="mt-7 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700">
            <XCircle size={24} />
            <div>
              <p className="font-semibold">Order Cancelled</p>
              <p className="mt-1 text-sm">
                This order has been cancelled.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-9">
            <div className="grid grid-cols-5 gap-2">
              {statusSteps.map((step, index) => {
                const Icon = step.icon;
                const completed = index <= currentStep;

                return (
                  <div key={step.value} className="relative text-center">
                    <div
                      className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full ${
                        completed
                          ? "bg-green-700 text-white"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      <Icon size={19} />
                    </div>

                    <p
                      className={`mt-2 text-[10px] font-semibold sm:text-xs ${
                        completed ? "text-green-800" : "text-gray-400"
                      }`}
                    >
                      {step.label}
                    </p>

                    {index !== statusSteps.length - 1 && (
                      <div
                        className={`absolute left-[60%] top-5 h-0.5 w-[80%] ${
                          index < currentStep
                            ? "bg-green-700"
                            : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Products */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                <ShoppingBag size={20} className="text-green-700" />
                Ordered Products
              </h2>

              <span className="text-sm text-gray-500">
                {order.items.length} items
              </span>
            </div>

            <div className="divide-y divide-gray-100">
              {order.items.map((item, index) => (
                <div
                  key={`${item.productId}-${index}`}
                  className="flex gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.productName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-300">
                        <Package size={28} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {item.productName}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {formatPrice(item.price)} × {item.quantity}
                      {item.unit ? ` ${item.unit}` : ""}
                    </p>
                  </div>

                  <p className="shrink-0 font-bold text-gray-900">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Delivery Information */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-900">
              <MapPin size={20} className="text-green-700" />
              Delivery Information
            </h2>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <UserRound size={19} className="mt-0.5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Recipient Name</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {order.deliveryInfo?.name || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={19} className="mt-0.5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Phone Number</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {order.deliveryInfo?.phone || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={19} className="mt-0.5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-500">Delivery Address</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {order.deliveryInfo?.address || "Not provided"}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Summary */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-5 text-lg font-bold text-gray-900">
              Order Summary
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold text-gray-900">
                  {formatPrice(order.subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-500">Delivery Charge</span>
                <span className="font-semibold text-gray-900">
                  {formatPrice(order.deliveryCharge)}
                </span>
              </div>

              <div className="border-t border-dashed border-gray-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900">
                    Total Amount
                  </span>
                  <span className="text-xl font-bold text-green-700">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-900">
              <CreditCard size={20} className="text-green-700" />
              Payment Information
            </h2>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-gray-500">Payment Method</p>
                <p className="mt-1 font-semibold capitalize text-gray-900">
                  {order.paymentMethod || "Pending"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Payment Status</p>
                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    order.paymentStatus === "paid"
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {order.paymentStatus || "Unpaid"}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 font-bold text-gray-900">
              <Store size={19} className="text-green-700" />
              Store Information
            </h2>

            <p className="text-sm text-gray-500">Sold by</p>
            <p className="mt-1 font-semibold text-gray-900">
              {order.storeName || "GreenBasket Store"}
            </p>
          </section>

          <Link
            href="/shop"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
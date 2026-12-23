"use client";

import { apiFetch } from "@/lib/api-fetch";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Truck,
  XCircle,
  Loader2,
  ShoppingBag,
  Phone,
  UserRound,
} from "lucide-react";

type OrderItem = {
  productId?: string;
  name?: string;
  productName?: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  unit?: string;
};

type DeliveryInfo = {
  name?: string;
  fullName?: string;
  phone?: string;
  address?: string;
  city?: string;
  area?: string;
  note?: string;
};

type Order = {
  _id: string;
  orderNumber: string;
  storeName?: string;
  items: OrderItem[];
  deliveryInfo?: DeliveryInfo;
  subtotal: number;
  deliveryCharge?: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod?: string;
  createdAt: string;
  updatedAt?: string;
};

const orderSteps = [
  {
    status: "pending",
    label: "Order Placed",
    description: "Your order has been received.",
    icon: ShoppingBag,
  },
  {
    status: "confirmed",
    label: "Confirmed",
    description: "Your order has been confirmed.",
    icon: CheckCircle2,
  },
  {
    status: "processing",
    label: "Processing",
    description: "Your items are being prepared.",
    icon: Package,
  },
  {
    status: "shipped",
    label: "On The Way",
    description: "Your order is on its way.",
    icon: Truck,
  },
  {
    status: "delivered",
    label: "Delivered",
    description: "Your order has been delivered.",
    icon: CheckCircle2,
  },
];

const formatPrice = (price: number) =>
  `৳${(price || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

function OrderDetailsPageInner() {
  const params = useParams();
  const id = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiFetch(
          `http://localhost:5000/api/orders/${id}`,
          {
            credentials: "include",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load order.");
        }

        setOrder(result.data || result.order || result);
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

    if (id) fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-700" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Package className="mb-4 h-14 w-14 text-gray-300" />
        <h2 className="text-xl font-bold text-gray-800">
          Order Not Found
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          {error || "We couldn't find this order."}
        </p>
        <Link
          href="/customer/orders"
          className="mt-6 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  const currentStatus = order.orderStatus?.toLowerCase();
  const isCancelled = currentStatus === "cancelled";
  const currentStep = orderSteps.findIndex(
    (step) => step.status === currentStatus
  );

  const delivery = order.deliveryInfo || {};

  const deliveryName =
    delivery.fullName || delivery.name || "Customer";

  const deliveryAddress = [
    delivery.address,
    delivery.area,
    delivery.city,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-6 pb-10">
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

        <span
          className={`rounded-full px-4 py-2 text-xs font-bold capitalize ${
            isCancelled
              ? "bg-red-100 text-red-700"
              : currentStatus === "delivered"
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700"
          }`}
        >
          {order.orderStatus}
        </span>
      </div>

      {/* Order Information */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-100 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-3 text-green-700">
              <CalendarDays size={21} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Order Date</p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {formatDate(order.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
              <CreditCard size={21} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Payment Method</p>
              <p className="mt-1 text-sm font-semibold capitalize text-gray-800">
                {order.paymentMethod || "Not specified"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-3 text-purple-700">
              <Package size={21} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Items</p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {order.items?.reduce(
                  (total, item) => total + item.quantity,
                  0
                ) || 0}{" "}
                Items
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Order Tracking */}
      <section className="rounded-xl border border-gray-100 bg-white p-5 sm:p-7">
        <h2 className="mb-7 text-lg font-bold text-gray-900">
          Order Tracking
        </h2>

        {isCancelled ? (
          <div className="flex items-center gap-4 rounded-xl bg-red-50 p-5">
            <XCircle className="h-9 w-9 shrink-0 text-red-600" />
            <div>
              <h3 className="font-bold text-red-700">
                Order Cancelled
              </h3>
              <p className="mt-1 text-sm text-red-600">
                This order has been cancelled.
              </p>
            </div>
          </div>
        ) : (
          <div className="relative space-y-7">
            {orderSteps.map((step, index) => {
              const Icon = step.icon;
              const completed =
                currentStep >= 0 && index <= currentStep;

              const active = index === currentStep;

              return (
                <div key={step.status} className="relative flex gap-4">
                  {index !== orderSteps.length - 1 && (
                    <div
                      className={`absolute left-[17px] top-9 h-[calc(100%+12px)] w-0.5 ${
                        currentStep > index
                          ? "bg-green-600"
                          : "bg-gray-200"
                      }`}
                    />
                  )}

                  <div
                    className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      completed
                        ? "bg-green-700 text-white"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    <Icon size={17} />
                  </div>

                  <div className="pt-1">
                    <h3
                      className={`text-sm font-bold ${
                        completed
                          ? "text-gray-900"
                          : "text-gray-400"
                      }`}
                    >
                      {step.label}
                      {active && (
                        <span className="ml-2 rounded-full bg-green-100 px-2 py-1 text-[10px] font-bold text-green-700">
                          Current
                        </span>
                      )}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Items */}
        <section className="space-y-4 rounded-xl border border-gray-100 bg-white p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">
              Ordered Items
            </h2>
            <span className="text-xs text-gray-500">
              {order.items?.length || 0} Products
            </span>
          </div>

          <div className="divide-y divide-gray-100">
            {order.items?.map((item, index) => (
              <div
                key={item.productId || index}
                className="flex items-center gap-4 py-4"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-50">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name || item.productName || "Product"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package className="text-gray-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-gray-800">
                    {item.name || item.productName || "Product"}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    {formatPrice(item.price)} × {item.quantity}
                    {item.unit ? ` ${item.unit}` : ""}
                  </p>
                </div>

                <p className="text-sm font-bold text-gray-900">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Delivery Information */}
        <section className="h-fit rounded-xl border border-gray-100 bg-white p-5">
          <h2 className="mb-5 text-lg font-bold text-gray-900">
            Delivery Information
          </h2>

          <div className="space-y-5">
            <div className="flex gap-3">
              <UserRound className="mt-0.5 shrink-0 text-green-700" size={19} />
              <div>
                <p className="text-xs text-gray-500">Receiver</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {deliveryName}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Phone className="mt-0.5 shrink-0 text-green-700" size={19} />
              <div>
                <p className="text-xs text-gray-500">Phone Number</p>
                <p className="mt-1 text-sm font-semibold text-gray-800">
                  {delivery.phone || "Not provided"}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <MapPin className="mt-0.5 shrink-0 text-green-700" size={19} />
              <div>
                <p className="text-xs text-gray-500">Delivery Address</p>
                <p className="mt-1 text-sm font-semibold leading-6 text-gray-800">
                  {deliveryAddress || "No address provided"}
                </p>
              </div>
            </div>

            {delivery.note && (
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-xs text-gray-500">Delivery Note</p>
                <p className="mt-1 text-sm text-gray-700">
                  {delivery.note}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Payment Summary */}
      <section className="rounded-xl border border-gray-100 bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-gray-900">
            Payment Summary
          </h2>

          <span
            className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
              order.paymentStatus === "paid"
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {order.paymentStatus || "Unpaid"}
          </span>
        </div>

        <div className="max-w-md space-y-3">
          <div className="flex justify-between text-sm text-gray-500">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>

          <div className="flex justify-between text-sm text-gray-500">
            <span>Delivery Charge</span>
            <span>{formatPrice(order.deliveryCharge || 0)}</span>
          </div>

          <div className="border-t border-dashed border-gray-200 pt-4">
            <div className="flex justify-between">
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

      <div className="flex flex-wrap gap-3">
        <Link
          href="/customer/orders"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <ArrowLeft size={16} />
          Back to Orders
        </Link>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
        >
          <ShoppingBag size={16} />
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F8F3]" />}>
      <OrderDetailsPageInner />
    </Suspense>
  );
}
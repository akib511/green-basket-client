"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Heart,
  Leaf,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  Wallet,
} from "lucide-react";

import { fetchCart, type CartData } from "@/lib/api";

interface OrderItem {
  productId: string;
  productName: string;
  imageUrl?: string;
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  items: OrderItem[];
}

interface UserInfo {
  name?: string;
  email?: string;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const emptyCart: CartData = {
  items: [],
  totalQuantity: 0,
  subtotal: 0,
  totalItems: 0,
};

const formatPrice = (price: number) =>
  `à§³${Number(price || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function getStatusStyle(status: string) {
  switch (status) {
    case "delivered":
      return "bg-emerald-50 text-emerald-700";
    case "cancelled":
      return "bg-rose-50 text-rose-600";
    case "shipped":
      return "bg-sky-50 text-sky-700";
    case "processing":
      return "bg-amber-50 text-amber-700";
    case "confirmed":
      return "bg-indigo-50 text-indigo-700";
    case "pending":
      return "bg-orange-50 text-orange-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

export default function CustomerDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<UserInfo>({});
  const [cart, setCart] = useState<CartData>(emptyCart);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const orderResponse = await apiFetch(`${API_BASE_URL}/api/orders`, {
        credentials: "include",
        cache: "no-store",
      });

      const orderResult = await orderResponse.json();

      if (!orderResponse.ok || !orderResult.success) {
        throw new Error(orderResult.message || "Failed to load orders");
      }

      setOrders(
        Array.isArray(orderResult.data) ? orderResult.data : [],
      );

      const results = await Promise.allSettled([
        authFetchSession(),
        fetchCart(),
        apiFetch(`${API_BASE_URL}/api/wishlist`, {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      if (results[0].status === "fulfilled") {
        try {
          const sessionResult = await results[0].value.json();
          setUser(sessionResult?.user || {});
        } catch {
          setUser({});
        }
      }

      if (results[1].status === "fulfilled") {
        const cartResult = results[1].value;

        if (cartResult.success && cartResult.data) {
          setCart(cartResult.data);
        }
      }

      if (results[2].status === "fulfilled") {
        try {
          const wishlistResponse = results[2].value;

          if (wishlistResponse.ok) {
            const wishlistResult = await wishlistResponse.json();

            const wishlistItems = Array.isArray(wishlistResult?.data)
              ? wishlistResult.data
              : Array.isArray(wishlistResult?.data?.items)
                ? wishlistResult.data.items
                : [];

            setWishlistCount(wishlistItems.length);
          }
        } catch {
          setWishlistCount(0);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => deferInEffect(() => {
    loadDashboard();
  }), [loadDashboard]);

  const activeOrders = orders.filter(
    (order) => !["delivered", "cancelled"].includes(order.orderStatus),
  );

  const completedOrders = orders.filter(
    (order) => order.orderStatus === "delivered",
  );

  const totalSpent = completedOrders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0,
  );

  const pendingOrders = orders.filter(
    (order) => order.orderStatus === "pending",
  );

  const statusStats = [
    {
      label: "Pending",
      count: pendingOrders.length,
      color: "bg-amber-400",
      text: "text-amber-600",
    },
    {
      label: "Processing",
      count: orders.filter((order) =>
        ["confirmed", "processing"].includes(order.orderStatus),
      ).length,
      color: "bg-blue-500",
      text: "text-blue-600",
    },
    {
      label: "Shipped",
      count: orders.filter((order) => order.orderStatus === "shipped").length,
      color: "bg-violet-500",
      text: "text-violet-600",
    },
    {
      label: "Delivered",
      count: completedOrders.length,
      color: "bg-emerald-500",
      text: "text-emerald-600",
    },
  ];

  const stats = [
    {
      title: "Total Orders",
      value: orders.length.toString(),
      description: "All time orders",
      icon: ShoppingBag,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Active Orders",
      value: activeOrders.length.toString(),
      description: "Currently processing",
      icon: Truck,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Completed",
      value: completedOrders.length.toString(),
      description: "Successfully delivered",
      icon: CheckCircle2,
      color: "bg-violet-50 text-violet-700",
    },
    {
      title: "Total Spent",
      value: formatPrice(totalSpent),
      description: "On delivered orders",
      icon: Wallet,
      color: "bg-amber-50 text-amber-700",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3">
        <Loader2 size={30} className="animate-spin text-[#247A35]" />
        <p className="text-sm text-slate-400">
          Preparing your dashboard...
        </p>
      </div>
    );
  }

  const firstName = user.name?.split(" ")[0] || "Customer";

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">

      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#123B24] px-6 py-7 text-white sm:px-8 sm:py-8">

        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />

        <div className="pointer-events-none absolute -bottom-24 right-44 h-52 w-52 rounded-full bg-green-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-green-200">
              <Leaf size={15} />
              GREENBASKET CUSTOMER SPACE
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              wellcome to your portal.
            </h1>

            <p className="mt-2 text-sm text-green-100/65">
              Manage your orders and enjoy fresh shopping.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-lg bg-[#C5F078] px-5 py-3 text-sm font-bold text-[#123B24] transition hover:bg-[#D5F79A]"
            >
              Explore Shop
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/customer/orders"
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              My Orders
            </Link>
          </div>

        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-600">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => loadDashboard()}
            className="shrink-0 font-bold underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Statistics */}
      <section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Shopping Overview
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              A quick look at your shopping activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-500 transition hover:border-green-200 hover:text-[#247A35] disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>

        {/* 4 cards in one line on desktop/tablet, 2 small cards on mobile */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">

          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-xl border border-slate-100 bg-white p-3 transition hover:border-green-100 hover:shadow-md sm:p-5"
              >
                <div className="flex items-center justify-between">

                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg sm:h-11 sm:w-11 sm:rounded-xl ${stat.color}`}>
                    <Icon className="h-4 w-4 sm:h-[21px] sm:w-[21px]" />
                  </div>

                  <span className="hidden text-xs font-medium text-slate-300 sm:inline">
                    Overview
                  </span>

                </div>

                <p className="mt-3 text-lg font-bold tracking-tight text-slate-800 sm:mt-5 sm:text-2xl">
                  {stat.value}
                </p>

                <p className="mt-0.5 text-xs font-semibold text-slate-600 sm:mt-1 sm:text-sm">
                  {stat.title}
                </p>

                <p className="mt-0.5 hidden text-xs text-slate-400 sm:mt-1 sm:block">
                  {stat.description}
                </p>
              </div>
            );
          })}

        </div>
      </section>

      {/* Recent Orders + Order Activity */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Recent Orders */}
        <div className="overflow-hidden rounded-xl border border-slate-100 bg-white xl:col-span-2">

          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">

            <div>
              <h2 className="text-base font-bold text-slate-800">
                Recent Orders
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Your latest purchases.
              </p>
            </div>

            <Link
              href="/customer/orders"
              className="flex items-center gap-1 text-xs font-bold text-[#247A35] transition hover:gap-2"
            >
              View All
              <ChevronRight size={15} />
            </Link>

          </div>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-14 text-center">

              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-green-50 text-[#247A35]">
                <ShoppingBag size={26} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                No Orders Yet
              </h3>

              <p className="mt-2 max-w-xs text-sm text-slate-400">
                You haven&apos;t placed any orders yet. Explore our fresh groceries.
              </p>

              <Link
                href="/shop"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#247A35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#195D29]"
              >
                Start Shopping
                <ArrowRight size={16} />
              </Link>

            </div>
          ) : (

            <div className="divide-y divide-slate-100">

              {orders.slice(0, 5).map((order) => {

                const itemCount =
                  order.items?.reduce(
                    (total, item) => total + item.quantity,
                    0,
                  ) || 0;

                return (
                  <div
                    key={order._id}
                    className="px-5 py-5 transition hover:bg-slate-50/60 sm:px-6"
                  >

                    <div className="flex flex-wrap items-center justify-between gap-3">

                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          #{order.orderNumber}
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                          <CalendarDays size={13} />
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`rounded-md px-3 py-1.5 text-[11px] font-bold capitalize ${getStatusStyle(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>

                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3">

                      <div className="flex min-w-0 items-center gap-3">

                        <div className="flex -space-x-3">

                          {(order.items || []).slice(0, 3).map((item, index) => (

                            <div
                              key={`${item.productId}-${index}`}
                              className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-white bg-green-50 text-[#247A35]"
                            >

                              {item.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.imageUrl}
                                  alt={item.productName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <ShoppingBag size={17} />
                              )}

                            </div>

                          ))}

                        </div>

                        <div className="min-w-0">

                          <p className="truncate text-sm font-semibold text-slate-700">
                            {order.items?.length
                              ? order.items
                                  .slice(0, 2)
                                  .map((item) => item.productName)
                                  .join(", ")
                              : "Grocery Order"}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {itemCount} items
                            {order.items?.length > 2
                              ? ` Â· +${order.items.length - 2} more`
                              : ""}
                          </p>

                        </div>

                      </div>

                      <div className="flex shrink-0 items-center gap-3">

                        <p className="text-sm font-bold text-[#174D27]">
                          {formatPrice(order.totalAmount)}
                        </p>

                        <Link
                          href="/customer/orders"
                          aria-label={`View order ${order.orderNumber}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-green-200 hover:bg-green-50 hover:text-[#247A35]"
                        >
                          <ArrowRight size={16} />
                        </Link>

                      </div>

                    </div>

                  </div>
                );

              })}

            </div>

          )}

        </div>

        {/* Order Activity */}
        <div className="rounded-xl border border-slate-100 bg-white p-5 sm:p-6">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-[#247A35]">
              <Package size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-800">
                Order Activity
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Order status breakdown.
              </p>
            </div>

          </div>

          <div className="mt-7 flex items-end justify-between">

            <div>
              <p className="text-4xl font-bold text-slate-800">
                {orders.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Total orders
              </p>
            </div>

            <span className="rounded-md bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#247A35]">
              All Time
            </span>

          </div>

          <div className="mt-6 flex h-2 overflow-hidden rounded-full bg-slate-100">

            {statusStats.map((stat) =>
              stat.count > 0 ? (
                <div
                  key={stat.label}
                  className={`${stat.color} transition-all duration-500`}
                  style={{
                    width: `${(stat.count / Math.max(orders.length, 1)) * 100}%`,
                  }}
                />
              ) : null,
            )}

          </div>

          <div className="mt-7 space-y-5">

            {statusStats.map((stat) => (

              <div
                key={stat.label}
                className="flex items-center justify-between"
              >

                <div className="flex items-center gap-2.5">

                  <span className={`h-2.5 w-2.5 rounded-full ${stat.color}`} />

                  <span className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </span>

                </div>

                <span className={`text-sm font-bold ${stat.text}`}>
                  {stat.count}
                </span>

              </div>

            ))}

          </div>

          <Link
            href="/customer/orders"
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-[#247A35] py-3 text-sm font-semibold text-white transition hover:bg-[#195D29]"
          >
            Track Orders
            <ArrowRight size={16} />
          </Link>

        </div>

      </section>

      {/* Shopping Basket */}
      <section className="rounded-xl border border-slate-100 bg-white p-5 sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <ShoppingCart size={21} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-800">
                Your Basket
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {cart.totalQuantity} items in your cart
              </p>
            </div>

          </div>

          <div className="flex items-center gap-5">

            <div className="text-right">
              <p className="text-[11px] text-slate-400">
                Subtotal
              </p>
              <p className="text-lg font-bold text-[#174D27]">
                {formatPrice(cart.subtotal)}
              </p>
            </div>

            <Link
              href="/cart"
              className="inline-flex items-center gap-2 rounded-lg bg-[#123B24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#195D29]"
            >
              View Cart
              <ArrowRight size={16} />
            </Link>

          </div>

        </div>

      </section>

      {/* Quick Access */}
      <section>

        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-800">
            Quick Access
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Your favorite destinations.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[
            {
              title: "Explore Shop",
              description: "Discover fresh groceries",
              href: "/shop",
              icon: Store,
              color: "bg-green-50 text-[#247A35]",
            },
            {
              title: "My Cart",
              description: `${cart.totalQuantity} items in your basket`,
              href: "/cart",
              icon: ShoppingCart,
              color: "bg-orange-50 text-orange-600",
            },
            {
              title: "My Wishlist",
              description: `${wishlistCount} saved favorites`,
              href: "/customer/wishlist",
              icon: Heart,
              color: "bg-rose-50 text-rose-500",
            },
            {
              title: "Track Orders",
              description: "Follow your deliveries",
              href: "/customer/tracking",
              icon: Truck,
              color: "bg-blue-50 text-blue-600",
            },
          ].map((action) => {

            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-5 transition hover:border-green-200 hover:shadow-md"
              >

                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${action.color}`}>
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-800">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {action.description}
                  </p>
                </div>

                <ArrowRight
                  size={16}
                  className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#247A35]"
                />

              </Link>
            );

          })}

        </div>

      </section>

      {/* Promotional Banner */}
      <section className="flex flex-col items-start justify-between gap-5 rounded-xl border border-green-100 bg-[#F2F8EE] px-6 py-6 sm:flex-row sm:items-center sm:px-8">

        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#247A35]">
            <Sparkles size={14} />
            FRESH & NATURAL
          </div>

          <h2 className="text-xl font-bold text-[#174D27]">
            Fresh choices, better living.
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Discover quality groceries for your everyday needs.
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#247A35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#195D29]"
        >
          Shop Now
          <ArrowRight size={16} />
        </Link>

      </section>

    </div>
  );
}

function authFetchSession() {
  return apiFetch(`${API_BASE_URL}/api/auth/get-session`, {
    credentials: "include",
    cache: "no-store",
  });
}

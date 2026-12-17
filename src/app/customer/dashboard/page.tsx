"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Package,
  CheckCircle2,
  Wallet,
  ArrowRight,
  ShoppingCart,
  Store,
  Clock,
  Leaf,
  Loader2,
} from "lucide-react";

interface Order {
  _id: string;
  orderNumber: string;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  items: {
    productName: string;
    quantity: number;
  }[];
}

interface UserInfo {
  name?: string;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const formatPrice = (price: number) =>
  `৳${price.toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const getStatusStyle = (status: string) => {
  switch (status) {
    case "delivered":
      return "bg-green-100 text-green-700";
    case "cancelled":
      return "bg-red-100 text-red-600";
    case "shipped":
      return "bg-blue-100 text-blue-700";
    case "processing":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

export default function CustomerDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [user, setUser] = useState<UserInfo>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [orderResponse, sessionResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/orders`, {
            credentials: "include",
          }),
          fetch(`${API_BASE_URL}/api/auth/get-session`, {
            credentials: "include",
          }),
        ]);

        const orderResult = await orderResponse.json();
        const sessionResult = await sessionResponse.json();

        if (!orderResponse.ok || !orderResult.success) {
          throw new Error(
            orderResult.message || "Failed to load dashboard",
          );
        }

        setOrders(
          Array.isArray(orderResult.data) ? orderResult.data : [],
        );

        setUser(sessionResult?.user || {});
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const activeOrders = orders.filter(
    (order) =>
      !["delivered", "cancelled"].includes(order.orderStatus),
  );

  const completedOrders = orders.filter(
    (order) => order.orderStatus === "delivered",
  );

  const totalSpent = completedOrders.reduce(
    (total, order) => total + order.totalAmount,
    0,
  );

  const stats = [
    {
      title: "Total Orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
      description: "All your orders",
    },
    {
      title: "Active Orders",
      value: activeOrders.length,
      icon: Package,
      color: "bg-amber-50 text-amber-600",
      description: "Currently processing",
    },
    {
      title: "Completed",
      value: completedOrders.length,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
      description: "Successfully delivered",
    },
    {
      title: "Total Spent",
      value: formatPrice(totalSpent),
      icon: Wallet,
      color: "bg-purple-50 text-purple-600",
      description: "On delivered orders",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-[#247A35]" size={35} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#174D27] p-7 text-white sm:p-10">
        <div className="relative z-10 max-w-xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-green-100">
            <Leaf size={14} />
            Your Fresh Shopping Dashboard
          </div>

          <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
            Welcome back, {user.name?.split(" ")[0] || "Customer"}!
          </h1>

          <p className="mt-3 max-w-md text-sm leading-6 text-green-100/80 sm:text-base">
            Fresh groceries, great deals, and convenient delivery.
            Everything you need is just a few clicks away.
          </p>

          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#174D27] transition hover:bg-green-50"
          >
            Start Shopping
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-16 hidden h-72 w-72 rounded-full border-[35px] border-white/5 lg:block" />
        <div className="pointer-events-none absolute -bottom-28 right-36 hidden h-64 w-64 rounded-full bg-white/5 lg:block" />

        <div className="pointer-events-none absolute bottom-8 right-12 hidden text-white/10 lg:block">
          <Leaf size={130} />
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-800">
            Your Shopping Overview
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            A quick look at your shopping activity
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                  >
                    <Icon size={22} />
                  </div>
                  <span className="text-xs font-medium text-gray-400">
                    {stat.description}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-extrabold text-gray-800">
                  {stat.value}
                </h3>

                <p className="mt-1 text-sm font-medium text-gray-500">
                  {stat.title}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-gray-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/shop"
            className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 transition hover:border-green-200 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-[#247A35]">
              <Store size={23} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-800">Browse Products</h3>
              <p className="mt-1 text-xs text-gray-400">
                Explore fresh groceries
              </p>
            </div>
            <ArrowRight size={18} className="text-gray-400" />
          </Link>

          <Link
            href="/customer/orders"
            className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 transition hover:border-green-200 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Package size={23} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-800">My Orders</h3>
              <p className="mt-1 text-xs text-gray-400">
                View your order history
              </p>
            </div>
            <ArrowRight size={18} className="text-gray-400" />
          </Link>

          <Link
            href="/cart"
            className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 transition hover:border-green-200 hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <ShoppingCart size={23} />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-800">My Cart</h3>
              <p className="mt-1 text-xs text-gray-400">
                Continue your shopping
              </p>
            </div>
            <ArrowRight size={18} className="text-gray-400" />
          </Link>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 sm:px-7">
          <div>
            <h2 className="font-bold text-gray-800">Recent Orders</h2>
            <p className="mt-1 text-xs text-gray-400">
              Your latest shopping activity
            </p>
          </div>

          <Link
            href="/customer/orders"
            className="flex items-center gap-1 text-sm font-semibold text-[#247A35] hover:underline"
          >
            View All
            <ArrowRight size={15} />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-[#247A35]">
              <ShoppingBag size={29} />
            </div>

            <h3 className="font-bold text-gray-800">
              No Orders Yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-400">
              You havent placed any orders yet. Start shopping
              and your recent orders will appear here.
            </p>

            <Link
              href="/shop"
              className="mt-5 rounded-xl bg-[#247A35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#195D29]"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Items</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order._id} className="text-sm">
                    <td className="px-6 py-4 font-bold text-gray-700">
                      {order.orderNumber}
                    </td>

                    <td className="px-6 py-4 text-gray-500">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-6 py-4 text-gray-500">
                      {order.items?.reduce(
                        (total, item) => total + item.quantity,
                        0,
                      ) || 0}{" "}
                      items
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-700">
                      {formatPrice(order.totalAmount)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <Link
                        href={`/customer/orders/${order._id}`}
                        className="font-semibold text-[#247A35] hover:underline"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Helpful Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50 p-5">
        <Clock size={20} className="mt-0.5 shrink-0 text-[#247A35]" />
        <div>
          <h3 className="text-sm font-bold text-[#174D27]">
            Stay Updated
          </h3>
          <p className="mt-1 text-sm leading-6 text-green-800/70">
            Visit My Orders to check your order history and follow
            the progress of your grocery deliveries.
          </p>
        </div>
      </div>
    </div>
  );
}
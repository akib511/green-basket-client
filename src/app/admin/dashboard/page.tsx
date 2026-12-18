
"use client";

import { useEffect, useState } from "react";
import {
  ShoppingCart,
  Clock3,
  TrendingUp,
  Store,
  CheckCircle2,
  Package,
  Users,
  UserCog,
  Wallet,
  Download,
  RefreshCw,
  AlertCircle,
  CalendarDays,
  Loader2,
  MapPin,
  Receipt,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type OverviewData = {
  users: {
    total: number;
    customers: number;
    managers: number;
  };
  stores: {
    total: number;
    pending: number;
    approved: number;
  };
  products: {
    total: number;
  };
  orders: {
    total: number;
    pending: number;
    delivered: number;
    paid: number;
  };
  revenue: {
    total: number;
    monthly: {
      year: number;
      month: number;
      label: string;
      revenue: number;
      orders: number;
    }[];
  };
  recentOrders: {
    _id: string;
    orderNumber: string;
    customerName: string;
    storeName: string;
    totalAmount: number;
    orderStatus: string;
    paymentStatus: string;
    createdAt: string;
    items: {
      productName: string;
      quantity: number;
    }[];
  }[];
  recentStores: {
    _id: string;
    name?: string;
    storeName?: string;
    managerName?: string;
    logoURL?: string;
    address?: string;
    status: string;
    registrationStatus: string;
    createdAt: string;
  }[];
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-BD").format(value);

const formatCurrency = (value: number) =>
  `৳${formatNumber(value)}`;

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-indigo-50 text-indigo-700",
  shipped: "bg-purple-50 text-purple-700",
  delivered: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  active: "bg-emerald-50 text-emerald-700",
  suspended: "bg-gray-100 text-gray-600",
};

function StatusBadge({ status }: { status: string }) {
  const normalized = status?.toLowerCase() || "unknown";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${
        statusStyles[normalized] || "bg-gray-100 text-gray-600"
      }`}
    >
      {normalized}
    </span>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  description,
}: {
  title: string;
  value: string;
  icon: typeof Users;
  color: string;
  description: string;
}) {
  return (
    <div className="group rounded-2xl border border-gray-100 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-green-900/[0.05]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-500">{title}</p>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={21} />
        </div>
      </div>

      <h2 className="mt-5 text-2xl font-bold tracking-tight text-[#19372B] sm:text-3xl">
        {value}
      </h2>

      <p className="mt-2 text-[11px] text-gray-400">{description}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/admin/overview`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load dashboard statistics"
        );
      }

      setData(result.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleExport = () => {
    if (!data) return;

    const rows = [
      ["GreenBasket Admin Dashboard"],
      ["Generated At", new Date().toLocaleString()],
      [],
      ["Statistics", "Value"],
      ["Total Users", data.users.total],
      ["Total Customers", data.users.customers],
      ["Total Managers", data.users.managers],
      ["Total Stores", data.stores.total],
      ["Pending Stores", data.stores.pending],
      ["Approved Stores", data.stores.approved],
      ["Total Products", data.products.total],
      ["Total Orders", data.orders.total],
      ["Pending Orders", data.orders.pending],
      ["Delivered Orders", data.orders.delivered],
      ["Paid Orders", data.orders.paid],
      ["Total Revenue", data.revenue.total],
      [],
      ["Monthly Revenue"],
      ["Month", "Revenue", "Orders"],
      ...data.revenue.monthly.map((item) => [
        item.label,
        item.revenue,
        item.orders,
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
    link.download = "greenbasket-admin-overview.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-3">
        <Loader2 size={35} className="animate-spin text-green-600" />

        <p className="text-sm font-medium text-gray-500">
          Loading admin dashboard...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-white p-8 text-center">
        <div className="rounded-full bg-red-50 p-4 text-red-500">
          <AlertCircle size={30} />
        </div>

        <h2 className="mt-4 text-lg font-bold text-[#19372B]">
          Unable to Load Dashboard
        </h2>

        <p className="mt-2 max-w-md text-sm text-gray-500">
          {error || "Dashboard data could not be retrieved."}
        </p>

        <button
          onClick={fetchOverview}
          className="mt-6 flex items-center gap-2 rounded-xl bg-[#19372B] px-5 py-3 text-xs font-semibold text-white transition hover:bg-green-800"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Customers",
      value: formatNumber(data.users.customers),
      icon: Users,
      color: "bg-blue-50 text-blue-600",
      description: "Registered customers",
    },
    {
      title: "Store Managers",
      value: formatNumber(data.users.managers),
      icon: UserCog,
      color: "bg-purple-50 text-purple-600",
      description: "Registered managers",
    },
    {
      title: "Total Stores",
      value: formatNumber(data.stores.total),
      icon: Store,
      color: "bg-emerald-50 text-emerald-600",
      description: `${data.stores.approved} approved stores`,
    },
    {
      title: "Pending Approvals",
      value: formatNumber(data.stores.pending),
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
      description: "Waiting for admin review",
    },
    {
      title: "Total Products",
      value: formatNumber(data.products.total),
      icon: Package,
      color: "bg-orange-50 text-orange-600",
      description: "Marketplace products",
    },
    {
      title: "Total Orders",
      value: formatNumber(data.orders.total),
      icon: ShoppingCart,
      color: "bg-indigo-50 text-indigo-600",
      description: `${data.orders.paid} paid orders`,
    },
    {
      title: "Pending Orders",
      value: formatNumber(data.orders.pending),
      icon: Receipt,
      color: "bg-yellow-50 text-yellow-700",
      description: "Orders awaiting confirmation",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(data.revenue.total),
      icon: Wallet,
      color: "bg-green-50 text-green-700",
      description: "Successfully paid orders",
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-1 rounded-full bg-[#70D65F]" />

            <h1 className="text-xl font-bold tracking-tight text-[#19372B] sm:text-2xl">
              Admin Overview
            </h1>
          </div>

          <p className="mt-2 text-xs text-gray-400">
            Monitor your GreenBasket marketplace performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-medium text-gray-600">
            <CalendarDays size={15} />
            Last 6 Months
          </div>

          <button
            onClick={handleExport}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2AA88A] to-[#70D65F] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            Export Report
            <Download size={15} />
          </button>

          <button
            onClick={fetchOverview}
            className="flex items-center justify-center rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-gray-500 transition hover:bg-gray-50"
            title="Refresh dashboard"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.8fr_1fr]">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#19372B]">
                Revenue Performance
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Monthly revenue from successfully paid orders
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-[11px] font-semibold text-green-700">
              <TrendingUp size={14} />
              Revenue Analytics
            </div>
          </div>

          <div className="mt-7 h-[290px] w-full">
            {data.revenue.monthly.some((item) => item.revenue > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.revenue.monthly}>
                  <defs>
                    <linearGradient
                      id="revenueGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#70D65F" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#70D65F" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    stroke="#F0F2F0"
                  />

                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#929B96" }}
                    dy={10}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#929B96" }}
                    tickFormatter={(value) => `${value / 1000}k`}
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      "Revenue",
                    ]}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #eee",
                      fontSize: 12,
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2AA88A"
                    strokeWidth={2.5}
                    fill="url(#revenueGradient)"
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Wallet size={35} className="text-gray-200" />

                <p className="mt-3 text-sm font-semibold text-gray-500">
                  No revenue data yet
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Paid orders will appear here.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-bold text-[#19372B]">
            Order Overview
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Current marketplace order summary
          </p>

          <div className="mt-6 rounded-2xl bg-[#19372B] p-5 text-white">
            <p className="text-xs text-white/60">Total Orders</p>

            <h3 className="mt-2 text-3xl font-bold">
              {formatNumber(data.orders.total)}
            </h3>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-xs text-white/60">
                Successfully Paid
              </span>

              <span className="text-sm font-semibold text-[#91E87D]">
                {formatNumber(data.orders.paid)}
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            {[
              {
                title: "Pending Orders",
                value: data.orders.pending,
                icon: Clock3,
                color: "bg-amber-50 text-amber-600",
                bar: "bg-amber-400",
              },
              {
                title: "Delivered Orders",
                value: data.orders.delivered,
                icon: CheckCircle2,
                color: "bg-green-50 text-green-600",
                bar: "bg-green-500",
              },
            ].map((item) => {
              const Icon = item.icon;

              const percentage =
                data.orders.total > 0
                  ? (item.value / data.orders.total) * 100
                  : 0;

              return (
                <div key={item.title}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`rounded-lg p-2 ${item.color}`}>
                        <Icon size={16} />
                      </div>

                      <span className="text-xs font-medium text-gray-600">
                        {item.title}
                      </span>
                    </div>

                    <span className="text-sm font-bold text-[#19372B]">
                      {formatNumber(item.value)}
                    </span>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${item.bar}`}
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-xl border border-green-100 bg-green-50/70 p-4">
            <div className="flex items-center gap-2 text-green-700">
              <Wallet size={17} />

              <span className="text-xs font-semibold">Total Revenue</span>
            </div>

            <h3 className="mt-2 text-xl font-bold text-[#19372B]">
              {formatCurrency(data.revenue.total)}
            </h3>
          </div>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#19372B]">
              Recent Orders
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Latest customer orders across the marketplace
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-green-50 px-3 py-2 text-[11px] font-semibold text-green-700">
            <ShoppingCart size={14} />
            Latest 5 Orders
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-[11px] font-semibold text-gray-600">
                <th className="px-6 py-4">Product</th>
                <th className="px-4 py-4">Customer</th>
                <th className="px-4 py-4">Store</th>
                <th className="px-4 py-4">Amount</th>
                <th className="px-4 py-4">Payment</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>

            <tbody>
              {data.recentOrders.length > 0 ? (
                data.recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t border-gray-50 transition hover:bg-gray-50/70"
                  >
                    <td className="px-6 py-4 text-xs font-semibold text-[#19372B]">
                      {order.items?.[0]?.productName || "N/A"}

                      {order.items?.length > 1 && (
                        <span className="ml-1 text-gray-400">
                          +{order.items.length - 1} more
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-xs text-gray-600">
                      {order.customerName || "Unknown"}
                    </td>

                    <td className="px-4 py-4 text-xs text-gray-600">
                      {order.storeName || "Unknown"}
                    </td>

                    <td className="px-4 py-4 text-xs font-bold text-[#19372B]">
                      {formatCurrency(Number(order.totalAmount || 0))}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={order.paymentStatus} />
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={order.orderStatus} />
                    </td>

                    <td className="px-6 py-4 text-xs text-gray-400">
                      {order.createdAt
                        ? formatDate(order.createdAt)
                        : "N/A"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-gray-400"
                  >
                    <ShoppingCart
                      size={30}
                      className="mx-auto mb-3 text-gray-200"
                    />

                    No orders found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Store Registrations */}
      <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#19372B]">
              Recent Store Registrations
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Latest stores registered on GreenBasket
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-700">
            <Store size={14} />
            {formatNumber(data.stores.pending)} Pending Approvals
          </div>
        </div>

        {data.recentStores.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.recentStores.map((store) => (
              <div
                key={store._id}
                className="rounded-xl border border-gray-100 p-4 transition hover:border-green-200 hover:shadow-md hover:shadow-green-900/[0.03]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-green-50 text-green-700">
                      {store.logoURL ? (
                        <img
                          src={store.logoURL}
                          alt={store.name || store.storeName || "Store"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Store size={21} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[#19372B]">
                        {store.name || store.storeName || "Unnamed Store"}
                      </h3>

                      <p className="mt-1 text-[10px] text-gray-400">
                        {store.managerName || "Store Manager"}
                      </p>
                    </div>
                  </div>

                  <StatusBadge
                    status={store.registrationStatus || store.status}
                  />
                </div>

                <div className="mt-4 flex items-center gap-2 text-[11px] text-gray-400">
                  <MapPin size={13} />

                  <span className="truncate">
                    {store.address || "Address not provided"}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3">
                  <span className="text-[10px] text-gray-400">
                    Registered
                  </span>

                  <span className="text-[11px] font-medium text-gray-600">
                    {store.createdAt
                      ? formatDate(store.createdAt)
                      : "N/A"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <Store size={35} className="mx-auto text-gray-200" />

            <p className="mt-3 text-sm font-medium text-gray-500">
              No store registrations yet.
            </p>
          </div>
        )}
      </section>

      {/* Footer Summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Users size={20} />
          </div>

          <div>
            <p className="text-[11px] text-gray-400">
              All Registered Users
            </p>

            <p className="mt-1 text-lg font-bold text-[#19372B]">
              {formatNumber(data.users.total)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4">
          <div className="rounded-xl bg-green-50 p-3 text-green-600">
            <CheckCircle2 size={20} />
          </div>

          <div>
            <p className="text-[11px] text-gray-400">Approved Stores</p>

            <p className="mt-1 text-lg font-bold text-[#19372B]">
              {formatNumber(data.stores.approved)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <Package size={20} />
          </div>

          <div>
            <p className="text-[11px] text-gray-400">
              Marketplace Products
            </p>

            <p className="mt-1 text-lg font-bold text-[#19372B]">
              {formatNumber(data.products.total)}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

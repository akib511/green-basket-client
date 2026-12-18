
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Crown,
  Download,
  DollarSign,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Users,
  AlertCircle,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type DateRange = "7d" | "30d" | "12m" | "all";

type AnalyticsData = {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    averageOrderValue: number;
    revenueGrowth: number;
    orderGrowth: number;
    customerGrowth: number;
  };
  revenueAnalytics: {
    label: string;
    revenue: number;
    orders: number;
  }[];
  orderAnalytics: {
    status: string;
    count: number;
  }[];
  topProducts: {
    name: string;
    imageUrl?: string;
    totalSold: number;
    revenue: number;
  }[];
  customerAnalytics: {
    newCustomers: number;
    returningCustomers: number;
  };
};

const money = (value: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value || 0);

const number = (value: number) =>
  new Intl.NumberFormat("en-BD").format(value || 0);

const statusColors: Record<string, string> = {
  pending: "#F59E0B",
  confirmed: "#3B82F6",
  processing: "#8B5CF6",
  shipped: "#0EA5E9",
  delivered: "#10B981",
  cancelled: "#EF4444",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const dateRanges: { label: string; value: DateRange }[] = [
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "12 Months", value: "12m" },
  { label: "All Time", value: "all" },
];

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<DateRange>("30d");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await fetch(
        `${API_URL}/api/admin/analytics?range=${range}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load analytics");
      }

      setData(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [range]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const totalStatusOrders = useMemo(
    () =>
      data?.orderAnalytics.reduce(
        (sum, item) => sum + item.count,
        0
      ) || 0,
    [data]
  );

  const maxRevenue = Math.max(
    ...(data?.revenueAnalytics.map((item) => item.revenue) || [0]),
    1
  );

  const exportReport = () => {
    if (!data) return;

    const rows = [
      ["GreenBasket Analytics Report"],
      ["Date Range", range],
      [],
      ["Overview"],
      ["Total Revenue", data.summary.totalRevenue],
      ["Total Orders", data.summary.totalOrders],
      ["Total Customers", data.summary.totalCustomers],
      ["Average Order Value", data.summary.averageOrderValue],
      [],
      ["Revenue Analytics"],
      ["Period", "Revenue", "Orders"],
      ...data.revenueAnalytics.map((item) => [
        item.label,
        item.revenue,
        item.orders,
      ]),
      [],
      ["Order Analytics"],
      ["Status", "Orders"],
      ...data.orderAnalytics.map((item) => [
        statusLabels[item.status] || item.status,
        item.count,
      ]),
      [],
      ["Top Selling Products"],
      ["Product", "Units Sold", "Revenue"],
      ...data.topProducts.map((item) => [
        item.name,
        item.totalSold,
        item.revenue,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "greenbasket-analytics-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      title: "Total Revenue",
      value: money(data?.summary.totalRevenue || 0),
      growth: data?.summary.revenueGrowth || 0,
      icon: DollarSign,
      color: "emerald",
      description: "Revenue from paid orders",
    },
    {
      title: "Total Orders",
      value: number(data?.summary.totalOrders || 0),
      growth: data?.summary.orderGrowth || 0,
      icon: ShoppingCart,
      color: "blue",
      description: "Orders in selected period",
    },
    {
      title: "Total Customers",
      value: number(data?.summary.totalCustomers || 0),
      growth: data?.summary.customerGrowth || 0,
      icon: Users,
      color: "violet",
      description: "Registered customers",
    },
    {
      title: "Average Order Value",
      value: money(data?.summary.averageOrderValue || 0),
      growth: null,
      icon: ShoppingBag,
      color: "orange",
      description: "Average paid order amount",
    },
  ];

  const colorStyles: Record<string, string> = {
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
    orange: "bg-orange-50 text-orange-700",
  };

  const customerTotal =
    (data?.customerAnalytics.newCustomers || 0) +
    (data?.customerAnalytics.returningCustomers || 0);

  const returningRate =
    customerTotal > 0
      ? ((data?.customerAnalytics.returningCustomers || 0) /
          customerTotal) *
        100
      : 0;

  return (
    <div className="min-h-screen space-y-7 bg-[#F5F8F5] p-4 sm:p-6 lg:p-8">

      {/* HEADER */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#123B29] via-[#17613C] to-[#249B60] p-6 text-white shadow-xl shadow-emerald-950/10 sm:p-9">
        <div className="absolute -right-16 -top-32 h-80 w-80 rounded-full border-[50px] border-white/[0.06]" />
        <div className="absolute -bottom-40 right-48 h-72 w-72 rounded-full border-[45px] border-white/[0.05]" />

        <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur-md">
              <Sparkles size={14} className="text-emerald-200" />
              <span className="text-[10px] font-extrabold tracking-[0.18em] text-emerald-100">
                BUSINESS INTELLIGENCE
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Reports & Analytics
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100/75">
              Track your marketplace performance, monitor revenue
              growth and discover valuable customer insights.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold text-emerald-100/80">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_10px_#6EE7B7]" />
                Live database insights
              </span>
              <span className="flex items-center gap-2">
                <Activity size={15} />
                Performance monitoring
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => fetchAnalytics(true)}
              disabled={refreshing || loading}
              className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={exportReport}
              disabled={!data}
              className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[#17613C] shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-50 disabled:opacity-50"
            >
              <Download size={17} />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* DATE FILTER */}
      <section className="rounded-2xl border border-[#E9EFEA] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <CalendarDays size={21} />
            </div>

            <div>
              <h3 className="font-extrabold text-[#163B2B]">
                Performance Overview
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Select your preferred reporting period
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {dateRanges.map((item) => (
              <button
                key={item.value}
                onClick={() => setRange(item.value)}
                className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-200 ${
                  range === item.value
                    ? "bg-[#17613C] text-white shadow-lg shadow-emerald-900/15"
                    : "border border-gray-100 bg-[#F8FAF8] text-gray-500 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4">
          <AlertCircle size={20} className="shrink-0 text-red-600" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-red-700">
              Unable to load analytics
            </p>
            <p className="mt-1 text-xs text-red-600">{error}</p>
          </div>
          <button
            onClick={() => fetchAnalytics(true)}
            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-gray-100 bg-white">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50">
            <Loader2 size={30} className="animate-spin text-emerald-700" />
          </div>
          <p className="mt-5 font-bold text-[#163B2B]">
            Preparing your analytics
          </p>
          <p className="mt-2 text-xs text-gray-400">
            Fetching your business performance data...
          </p>
        </div>
      ) : !data ? (
        <div className="rounded-3xl border border-gray-100 bg-white py-20 text-center">
          <BarChart3 size={40} className="mx-auto text-gray-300" />
          <p className="mt-4 font-bold text-gray-700">
            No analytics data available
          </p>
        </div>
      ) : (
        <>
          {/* STATS */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#163B2B]">
                  Business Overview
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Key performance indicators
                </p>
              </div>

              <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                Overview
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                const positive = (stat.growth || 0) >= 0;

                return (
                  <div
                    key={stat.title}
                    className="group relative overflow-hidden rounded-2xl border border-[#E9EFEA] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-900/5"
                  >
                    <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-50/80 transition duration-500 group-hover:scale-150" />

                    <div className="relative flex items-center justify-between">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${colorStyles[stat.color]}`}>
                        <Icon size={22} />
                      </div>

                      <span className="text-xs font-extrabold text-gray-200">
                        0{index + 1}
                      </span>
                    </div>

                    <div className="relative mt-6">
                      <p className="text-xs font-semibold text-gray-400">
                        {stat.title}
                      </p>

                      <h3 className="mt-2 break-words text-2xl font-extrabold tracking-tight text-[#163B2B]">
                        {stat.value}
                      </h3>

                      <p className="mt-2 text-[11px] text-gray-400">
                        {stat.description}
                      </p>

                      {stat.growth !== null && (
                        <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4">
                          <span
                            className={`flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-extrabold ${
                              positive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {positive ? (
                              <ArrowUpRight size={13} />
                            ) : (
                              <ArrowDownRight size={13} />
                            )}
                            {Math.abs(stat.growth).toFixed(1)}%
                          </span>

                          <span className="text-[10px] text-gray-400">
                            vs previous period
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* REVENUE CHART */}
          <section className="overflow-hidden rounded-3xl border border-[#E9EFEA] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <TrendingUp size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-[#163B2B]">
                    Revenue Performance
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Revenue generated from successful payments
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-[#F0F8F2] px-5 py-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Total Revenue
                </p>
                <p className="mt-1 text-xl font-extrabold text-[#163B2B]">
                  {money(data.summary.totalRevenue)}
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              {data.revenueAnalytics.length === 0 ? (
                <div className="flex h-64 items-center justify-center text-sm text-gray-400">
                  No revenue records for this period.
                </div>
              ) : (
                <>
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#163B2B]">
                        Revenue Trend
                      </p>
                      <p className="mt-1 text-[11px] text-gray-400">
                        Track your earnings over time
                      </p>
                    </div>

                    <span className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-bold text-emerald-700">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                      Revenue (BDT)
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <div className="flex h-64 min-w-[520px] gap-3 border-b border-gray-100 sm:gap-5">
                      {data.revenueAnalytics.map((item, index) => {
                        const height =
                          item.revenue > 0
                            ? Math.max((item.revenue / maxRevenue) * 100, 4)
                            : 0;

                        return (
                          <div
                            key={`${item.label}-${index}`}
                            className="group flex min-w-0 flex-1 flex-col items-center justify-end"
                          >
                            <div className="mb-2 rounded-lg bg-[#163B2B] px-2 py-1 text-[10px] font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                              {money(item.revenue)}
                            </div>

                            <div className="flex h-[190px] w-full items-end justify-center rounded-t-xl bg-gray-50/70">
                              <div
                                title={`${item.label}: ${money(item.revenue)} | ${item.orders} orders`}
                                style={{ height: `${height}%` }}
                                className="w-full max-w-[45px] rounded-t-xl bg-gradient-to-t from-[#17613C] to-[#4BD18C] shadow-sm transition-all duration-500 group-hover:brightness-110"
                              />
                            </div>

                            <span className="mt-3 max-w-full truncate text-[10px] font-semibold text-gray-400">
                              {item.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between text-[11px] text-gray-400">
                    <span>Selected reporting period</span>
                    <span className="font-semibold text-gray-500">
                      {data.revenueAnalytics.length} data points
                    </span>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* ORDER + CUSTOMER */}
          <div className="grid gap-6 xl:grid-cols-2">

            {/* ORDER ANALYTICS */}
            <section className="rounded-3xl border border-[#E9EFEA] bg-white p-6 shadow-sm sm:p-7">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-[#163B2B]">
                    Order Distribution
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Orders by current status
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Package size={21} />
                </div>
              </div>

              {data.orderAnalytics.length === 0 ? (
                <div className="py-16 text-center text-sm text-gray-400">
                  No order records available.
                </div>
              ) : (
                <div className="flex flex-col items-center gap-8 sm:flex-row">
                  <div
                    className="relative flex h-48 w-48 shrink-0 items-center justify-center rounded-full shadow-sm"
                    style={{
                      background: `conic-gradient(${data.orderAnalytics
                        .map((item, index) => {
                          const previous = data.orderAnalytics
                            .slice(0, index)
                            .reduce(
                              (sum, current) => sum + current.count,
                              0
                            );

                          const start =
                            totalStatusOrders > 0
                              ? (previous / totalStatusOrders) * 100
                              : 0;

                          const end =
                            totalStatusOrders > 0
                              ? ((previous + item.count) /
                                  totalStatusOrders) *
                                100
                              : 0;

                          return `${statusColors[item.status] || "#94A3B8"} ${start}% ${end}%`;
                        })
                        .join(", ")})`,
                    }}
                  >
                    <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white shadow-inner">
                      <span className="text-3xl font-extrabold text-[#163B2B]">
                        {number(totalStatusOrders)}
                      </span>
                      <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Total Orders
                      </span>
                    </div>
                  </div>

                  <div className="w-full space-y-5">
                    {data.orderAnalytics.map((item) => {
                      const percentage =
                        totalStatusOrders > 0
                          ? (item.count / totalStatusOrders) * 100
                          : 0;

                      return (
                        <div key={item.status}>
                          <div className="mb-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{
                                  backgroundColor:
                                    statusColors[item.status] || "#94A3B8",
                                }}
                              />
                              <span className="text-xs font-semibold text-gray-600">
                                {statusLabels[item.status] || item.status}
                              </span>
                            </div>

                            <span className="text-xs font-extrabold text-[#163B2B]">
                              {number(item.count)}
                              <span className="ml-1 font-medium text-gray-400">
                                {percentage.toFixed(1)}%
                              </span>
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                            <div
                              className="h-full rounded-full transition-all duration-700"
                              style={{
                                width: `${percentage}%`,
                                backgroundColor:
                                  statusColors[item.status] || "#94A3B8",
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* CUSTOMER INSIGHTS */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#123B29] via-[#17613C] to-[#219B60] p-6 text-white shadow-xl shadow-emerald-950/10 sm:p-7">
              <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[45px] border-white/[0.06]" />
              <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full border-[35px] border-white/[0.05]" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="flex items-center gap-2 text-[10px] font-extrabold tracking-[0.2em] text-emerald-200">
                      <Sparkles size={15} />
                      CUSTOMER INTELLIGENCE
                    </span>

                    <h2 className="mt-3 text-2xl font-extrabold">
                      Customer Insights
                    </h2>

                    <p className="mt-2 max-w-sm text-xs leading-6 text-emerald-100/70">
                      Understand your audience and discover how customers
                      engage with your marketplace.
                    </p>
                  </div>

                  <div className="hidden h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/10 sm:flex">
                    <Users size={27} />
                  </div>
                </div>

                <div className="mt-9 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.09] p-5 backdrop-blur-sm transition hover:bg-white/[0.14]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                      <Users size={20} />
                    </div>

                    <p className="mt-5 text-xs font-medium text-emerald-100/70">
                      New Customers
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold">
                      {number(data.customerAnalytics.newCustomers)}
                    </h3>

                    <span className="mt-2 block text-[10px] text-emerald-100/60">
                      First-time buyers
                    </span>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/[0.09] p-5 backdrop-blur-sm transition hover:bg-white/[0.14]">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                      <Crown size={20} />
                    </div>

                    <p className="mt-5 text-xs font-medium text-emerald-100/70">
                      Returning Customers
                    </p>

                    <h3 className="mt-2 text-3xl font-extrabold">
                      {number(data.customerAnalytics.returningCustomers)}
                    </h3>

                    <span className="mt-2 block text-[10px] text-emerald-100/60">
                      Repeat buyers
                    </span>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-white/10 bg-black/10 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-emerald-100/80">
                      Returning Customer Rate
                    </span>
                    <span className="font-extrabold">
                      {returningRate.toFixed(1)}%
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-700"
                      style={{ width: `${returningRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* TOP PRODUCTS */}
          <section className="overflow-hidden rounded-3xl border border-[#E9EFEA] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                  <ShoppingBag size={21} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-[#163B2B]">
                    Top Selling Products
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Products ranked by units sold
                  </p>
                </div>
              </div>

              <span className="flex w-fit items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700">
                <Crown size={14} />
                Top Performers
              </span>
            </div>

            {data.topProducts.length === 0 ? (
              <div className="py-16 text-center">
                <Package size={40} className="mx-auto text-gray-300" />
                <p className="mt-4 font-bold text-gray-600">
                  No product sales found
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Product performance will appear here after successful orders.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden grid-cols-12 gap-4 bg-[#F8FAF8] px-6 py-4 text-[10px] font-extrabold uppercase tracking-wider text-gray-400 md:grid">
                  <div className="col-span-6">Product Information</div>
                  <div className="col-span-2 text-center">Units Sold</div>
                  <div className="col-span-3 text-right">Revenue</div>
                  <div className="col-span-1 text-right">Rank</div>
                </div>

                <div className="divide-y divide-gray-100">
                  {data.topProducts.map((product, index) => (
                    <div
                      key={`${product.name}-${index}`}
                      className="grid grid-cols-1 items-center gap-4 px-5 py-5 transition hover:bg-emerald-50/40 md:grid-cols-12 md:px-6"
                    >
                      <div className="flex items-center gap-3 md:col-span-6">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                            index === 0
                              ? "bg-amber-100 text-amber-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          #{index + 1}
                        </div>

                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-12 w-12 rounded-xl border border-gray-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                            <Package size={21} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#163B2B]">
                            {product.name}
                          </p>
                          <p className="mt-1 text-[10px] text-gray-400">
                            Product performance
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:col-span-2 md:justify-center">
                        <span className="text-xs text-gray-400 md:hidden">
                          Units Sold
                        </span>
                        <span className="text-sm font-bold text-gray-700">
                          {number(product.totalSold)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between md:col-span-3 md:justify-end">
                        <span className="text-xs text-gray-400 md:hidden">
                          Revenue
                        </span>
                        <span className="text-sm font-extrabold text-emerald-700">
                          {money(product.revenue)}
                        </span>
                      </div>

                      <div className="hidden text-right md:col-span-1 md:block">
                        {index === 0 ? (
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                            <Crown size={16} />
                          </span>
                        ) : (
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-500">
                            {index + 1}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* FOOTER */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-100 bg-[#ECF7EF] p-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                <CheckCircle2 size={21} />
              </div>

              <div>
                <p className="text-sm font-extrabold text-[#163B2B]">
                  Analytics Report Generated
                </p>
                <p className="mt-1 text-[11px] text-emerald-800/60">
                  Your business performance data is up to date.
                </p>
              </div>
            </div>

            <span className="flex items-center gap-2 text-[10px] font-bold text-emerald-800">
              <Activity size={14} />
              LIVE DATABASE DATA
            </span>
          </div>
        </>
      )}
    </div>
  );
}

"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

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

      const response = await apiFetch(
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

  useEffect(() => deferInEffect(() => {
    fetchAnalytics();
  }), [fetchAnalytics]);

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
    <div className="min-h-screen w-full space-y-4 bg-[#F4F7F1] px-1 py-3 sm:space-y-5 sm:px-2 sm:py-4">
      {/* HEADER — compact */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#123B29] via-[#17613C] to-[#249B60] p-4 text-white shadow-lg shadow-emerald-950/10 sm:p-5 lg:p-6">
        <div className="absolute -right-12 -top-24 h-56 w-56 rounded-full border-[36px] border-white/[0.06]" />
        <div className="absolute -bottom-28 right-36 h-52 w-52 rounded-full border-[32px] border-white/[0.05]" />

        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 backdrop-blur-md">
              <Sparkles size={12} className="text-emerald-200" />
              <span className="text-[9px] font-extrabold tracking-[0.16em] text-emerald-100">
                BUSINESS INTELLIGENCE
              </span>
            </div>

            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl">
              Reports &amp; Analytics
            </h1>

            <p className="mt-1.5 max-w-lg text-xs leading-5 text-emerald-100/75 sm:text-sm">
              Track your marketplace performance, monitor revenue growth
              and discover valuable customer insights.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] font-semibold text-emerald-100/80 sm:text-xs">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#6EE7B7]" />
                Live database insights
              </span>
              <span className="flex items-center gap-1.5">
                <Activity size={13} />
                Performance monitoring
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => fetchAnalytics(true)}
              disabled={refreshing || loading}
              className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20 disabled:opacity-50 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={exportReport}
              disabled={!data}
              className="flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-extrabold text-[#17613C] shadow-md transition hover:-translate-y-0.5 hover:bg-emerald-50 disabled:opacity-50 sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Download size={15} />
              Export Report
            </button>
          </div>
        </div>
      </div>

      {/* DATE FILTER — compact */}
      <section className="rounded-xl border border-[#E9EFEA] bg-white p-3 shadow-sm sm:p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:h-10 sm:w-10">
              <CalendarDays size={17} />
            </div>

            <div>
              <h3 className="text-sm font-extrabold text-[#163B2B] sm:text-base">
                Performance Overview
              </h3>
              <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">
                Select your preferred reporting period
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {dateRanges.map((item) => (
              <button
                key={item.value}
                onClick={() => setRange(item.value)}
                className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition-all duration-200 sm:px-3.5 sm:py-2 sm:text-xs ${
                  range === item.value
                    ? "bg-[#17613C] text-white shadow-md shadow-emerald-900/15"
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
        <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-3">
          <AlertCircle size={18} className="shrink-0 text-red-600" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-red-700 sm:text-sm">
              Unable to load analytics
            </p>
            <p className="mt-0.5 text-[11px] text-red-600">{error}</p>
          </div>
          <button
            onClick={() => fetchAnalytics(true)}
            className="rounded-lg bg-red-600 px-2.5 py-1.5 text-[11px] font-bold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
            <Loader2 size={24} className="animate-spin text-emerald-700" />
          </div>
          <p className="mt-4 text-sm font-bold text-[#163B2B]">
            Preparing your analytics
          </p>
          <p className="mt-1 text-[11px] text-gray-400">
            Fetching your business performance data...
          </p>
        </div>
      ) : !data ? (
        <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center">
          <BarChart3 size={34} className="mx-auto text-gray-300" />
          <p className="mt-3 text-sm font-bold text-gray-700">
            No analytics data available
          </p>
        </div>
      ) : (
        <>
          {/* STATS — compact cards */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#163B2B] sm:text-lg">
                  Business Overview
                </h2>
                <p className="mt-0.5 text-[11px] text-gray-400 sm:text-xs">
                  Key performance indicators
                </p>
              </div>

              <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-emerald-700 sm:px-3 sm:py-1.5 sm:text-[10px]">
                Overview
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                const positive = (stat.growth || 0) >= 0;

                return (
                  <div
                    key={stat.title}
                    className="group relative overflow-hidden rounded-xl border border-[#E9EFEA] bg-white p-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5 sm:rounded-2xl sm:p-4"
                  >
                    <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-50/80 transition duration-500 group-hover:scale-150" />

                    <div className="relative flex items-center justify-between">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl ${colorStyles[stat.color]}`}
                      >
                        <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                      </div>

                      <span className="text-[10px] font-extrabold text-gray-200 sm:text-xs">
                        0{index + 1}
                      </span>
                    </div>

                    <div className="relative mt-3 sm:mt-4">
                      <p className="truncate text-[10px] font-semibold text-gray-400 sm:text-xs">
                        {stat.title}
                      </p>

                      <h3 className="mt-1 break-words text-base font-extrabold leading-tight tracking-tight text-[#163B2B] sm:mt-1.5 sm:text-xl">
                        {stat.value}
                      </h3>

                      <p className="mt-1 hidden text-[10px] text-gray-400 sm:block">
                        {stat.description}
                      </p>

                      {stat.growth !== null && (
                        <div className="mt-2.5 flex items-center gap-1.5 border-t border-gray-100 pt-2 sm:mt-3 sm:gap-2 sm:pt-3">
                          <span
                            className={`flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[9px] font-extrabold sm:px-2 sm:py-1 sm:text-[10px] ${
                              positive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-red-50 text-red-600"
                            }`}
                          >
                            {positive ? (
                              <ArrowUpRight size={11} />
                            ) : (
                              <ArrowDownRight size={11} />
                            )}
                            {Math.abs(stat.growth).toFixed(1)}%
                          </span>

                          <span className="hidden text-[10px] text-gray-400 sm:inline">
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

          {/* REVENUE CHART — compact */}
          <section className="overflow-hidden rounded-2xl border border-[#E9EFEA] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 sm:h-10 sm:w-10">
                  <TrendingUp size={18} />
                </div>

                <div>
                  <h2 className="text-base font-extrabold text-[#163B2B] sm:text-lg">
                    Revenue Performance
                  </h2>
                  <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">
                    Revenue generated from successful payments
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-[#F0F8F2] px-3.5 py-2 sm:px-4 sm:py-2.5">
                <p className="text-[9px] font-bold uppercase tracking-wider text-emerald-700 sm:text-[10px]">
                  Total Revenue
                </p>
                <p className="mt-0.5 text-base font-extrabold text-[#163B2B] sm:text-lg">
                  {money(data.summary.totalRevenue)}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-5">
              {data.revenueAnalytics.length === 0 ? (
                <div className="flex h-48 items-center justify-center text-sm text-gray-400">
                  No revenue records for this period.
                </div>
              ) : (
                <>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#163B2B] sm:text-sm">
                        Revenue Trend
                      </p>
                      <p className="mt-0.5 text-[10px] text-gray-400 sm:text-[11px]">
                        Track your earnings over time
                      </p>
                    </div>

                    <span className="flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700 sm:gap-2 sm:px-3 sm:py-2 sm:text-[10px]">
                      <span className="h-2 w-2 rounded-full bg-emerald-600 sm:h-2.5 sm:w-2.5" />
                      Revenue (BDT)
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <div className="flex h-48 min-w-[480px] gap-2 border-b border-gray-100 sm:h-56 sm:gap-4">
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
                            <div className="mb-1.5 rounded-md bg-[#163B2B] px-1.5 py-0.5 text-[9px] font-bold text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                              {money(item.revenue)}
                            </div>

                            <div className="flex h-[140px] w-full items-end justify-center rounded-t-lg bg-gray-50/70 sm:h-[160px]">
                              <div
                                title={`${item.label}: ${money(item.revenue)} | ${item.orders} orders`}
                                style={{ height: `${height}%` }}
                                className="w-full max-w-[38px] rounded-t-lg bg-gradient-to-t from-[#17613C] to-[#4BD18C] shadow-sm transition-all duration-500 group-hover:brightness-110"
                              />
                            </div>

                            <span className="mt-2 max-w-full truncate text-[9px] font-semibold text-gray-400 sm:text-[10px]">
                              {item.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[10px] text-gray-400 sm:mt-4 sm:text-[11px]">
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
          <div className="grid gap-4 sm:gap-5 xl:grid-cols-2">
            {/* ORDER ANALYTICS — compact */}
            <section className="rounded-2xl border border-[#E9EFEA] bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-[#163B2B] sm:text-lg">
                    Order Distribution
                  </h2>
                  <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">
                    Orders by current status
                  </p>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700 sm:h-10 sm:w-10">
                  <Package size={18} />
                </div>
              </div>

              {data.orderAnalytics.length === 0 ? (
                <div className="py-12 text-center text-sm text-gray-400">
                  No order records available.
                </div>
              ) : (
                <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-6">
                  <div
                    className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full shadow-sm sm:h-40 sm:w-40"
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
                    <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white shadow-inner sm:h-28 sm:w-28">
                      <span className="text-xl font-extrabold text-[#163B2B] sm:text-2xl">
                        {number(totalStatusOrders)}
                      </span>
                      <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider text-gray-400 sm:text-[9px]">
                        Total Orders
                      </span>
                    </div>
                  </div>

                  <div className="w-full space-y-3.5 sm:space-y-4">
                    {data.orderAnalytics.map((item) => {
                      const percentage =
                        totalStatusOrders > 0
                          ? (item.count / totalStatusOrders) * 100
                          : 0;

                      return (
                        <div key={item.status}>
                          <div className="mb-1.5 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5"
                                style={{
                                  backgroundColor:
                                    statusColors[item.status] || "#94A3B8",
                                }}
                              />
                              <span className="text-[11px] font-semibold text-gray-600 sm:text-xs">
                                {statusLabels[item.status] || item.status}
                              </span>
                            </div>

                            <span className="text-[11px] font-extrabold text-[#163B2B] sm:text-xs">
                              {number(item.count)}
                              <span className="ml-1 font-medium text-gray-400">
                                {percentage.toFixed(1)}%
                              </span>
                            </span>
                          </div>

                          <div className="h-1.5 overflow-hidden rounded-full bg-gray-100 sm:h-2">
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

            {/* CUSTOMER INSIGHTS — compact */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#123B29] via-[#17613C] to-[#219B60] p-4 text-white shadow-lg shadow-emerald-950/10 sm:p-5">
              <div className="absolute -right-14 -top-14 h-52 w-52 rounded-full border-[32px] border-white/[0.06]" />
              <div className="absolute -bottom-16 -left-12 h-44 w-44 rounded-full border-[26px] border-white/[0.05]" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="flex items-center gap-1.5 text-[9px] font-extrabold tracking-[0.18em] text-emerald-200 sm:text-[10px]">
                      <Sparkles size={13} />
                      CUSTOMER INTELLIGENCE
                    </span>

                    <h2 className="mt-1.5 text-lg font-extrabold sm:text-xl">
                      Customer Insights
                    </h2>

                    <p className="mt-1 max-w-sm text-[10px] leading-5 text-emerald-100/70 sm:text-xs">
                      Understand your audience and discover how customers
                      engage with your marketplace.
                    </p>
                  </div>

                  <div className="hidden h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/10 sm:flex">
                    <Users size={22} />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.09] p-3.5 backdrop-blur-sm transition hover:bg-white/[0.14] sm:p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                      <Users size={16} />
                    </div>

                    <p className="mt-3 text-[10px] font-medium text-emerald-100/70 sm:text-xs">
                      New Customers
                    </p>

                    <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">
                      {number(data.customerAnalytics.newCustomers)}
                    </h3>

                    <span className="mt-1 block text-[9px] text-emerald-100/60 sm:text-[10px]">
                      First-time buyers
                    </span>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.09] p-3.5 backdrop-blur-sm transition hover:bg-white/[0.14] sm:p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
                      <Crown size={16} />
                    </div>

                    <p className="mt-3 text-[10px] font-medium text-emerald-100/70 sm:text-xs">
                      Returning Customers
                    </p>

                    <h3 className="mt-1 text-xl font-extrabold sm:text-2xl">
                      {number(data.customerAnalytics.returningCustomers)}
                    </h3>

                    <span className="mt-1 block text-[9px] text-emerald-100/60 sm:text-[10px]">
                      Repeat buyers
                    </span>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-white/10 bg-black/10 p-3 sm:p-4">
                  <div className="flex items-center justify-between text-[11px] sm:text-xs">
                    <span className="font-medium text-emerald-100/80">
                      Returning Customer Rate
                    </span>
                    <span className="font-extrabold">
                      {returningRate.toFixed(1)}%
                    </span>
                  </div>

                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/15 sm:h-2">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-700"
                      style={{ width: `${returningRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* TOP PRODUCTS — compact */}
          <section className="overflow-hidden rounded-2xl border border-[#E9EFEA] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-600 sm:h-10 sm:w-10">
                  <ShoppingBag size={18} />
                </div>

                <div>
                  <h2 className="text-base font-extrabold text-[#163B2B] sm:text-lg">
                    Top Selling Products
                  </h2>
                  <p className="mt-0.5 text-[10px] text-gray-400 sm:text-xs">
                    Products ranked by units sold
                  </p>
                </div>
              </div>

              <span className="flex w-fit items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-700 sm:gap-2 sm:px-4 sm:py-2 sm:text-[10px]">
                <Crown size={13} />
                Top Performers
              </span>
            </div>

            {data.topProducts.length === 0 ? (
              <div className="py-12 text-center">
                <Package size={34} className="mx-auto text-gray-300" />
                <p className="mt-3 text-sm font-bold text-gray-600">
                  No product sales found
                </p>
                <p className="mt-1 text-[11px] text-gray-400">
                  Product performance will appear here after successful orders.
                </p>
              </div>
            ) : (
              <>
                <div className="hidden grid-cols-12 gap-4 bg-[#F8FAF8] px-5 py-3 text-[10px] font-extrabold uppercase tracking-wider text-gray-400 md:grid">
                  <div className="col-span-6">Product Information</div>
                  <div className="col-span-2 text-center">Units Sold</div>
                  <div className="col-span-3 text-right">Revenue</div>
                  <div className="col-span-1 text-right">Rank</div>
                </div>

                <div className="divide-y divide-gray-100">
                  {data.topProducts.map((product, index) => (
                    <div
                      key={`${product.name}-${index}`}
                      className="grid grid-cols-1 items-center gap-3 px-4 py-3.5 transition hover:bg-emerald-50/40 sm:px-5 md:grid-cols-12 md:gap-4 md:px-5 md:py-4"
                    >
                      <div className="flex items-center gap-2.5 md:col-span-6">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold sm:h-9 sm:w-9 sm:rounded-xl sm:text-xs ${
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
                            className="h-9 w-9 rounded-lg border border-gray-100 object-cover sm:h-11 sm:w-11 sm:rounded-xl"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-400 sm:h-11 sm:w-11 sm:rounded-xl">
                            <Package size={18} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#163B2B] sm:text-sm">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-[9px] text-gray-400 sm:text-[10px]">
                            Product performance
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:col-span-2 md:justify-center">
                        <span className="text-[10px] text-gray-400 md:hidden">
                          Units Sold
                        </span>
                        <span className="text-xs font-bold text-gray-700 sm:text-sm">
                          {number(product.totalSold)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between md:col-span-3 md:justify-end">
                        <span className="text-[10px] text-gray-400 md:hidden">
                          Revenue
                        </span>
                        <span className="text-xs font-extrabold text-emerald-700 sm:text-sm">
                          {money(product.revenue)}
                        </span>
                      </div>

                      <div className="hidden text-right md:col-span-1 md:block">
                        {index === 0 ? (
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                            <Crown size={14} />
                          </span>
                        ) : (
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-[10px] font-bold text-gray-500">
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

          {/* FOOTER — compact */}
          <div className="flex flex-col justify-between gap-2 rounded-xl border border-emerald-100 bg-[#ECF7EF] p-3.5 sm:flex-row sm:items-center sm:p-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
                <CheckCircle2 size={17} />
              </div>

              <div>
                <p className="text-xs font-extrabold text-[#163B2B] sm:text-sm">
                  Analytics Report Generated
                </p>
                <p className="mt-0.5 text-[10px] text-emerald-800/60 sm:text-[11px]">
                  Your business performance data is up to date.
                </p>
              </div>
            </div>

            <span className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-800 sm:text-[10px]">
              <Activity size={12} />
              LIVE DATABASE DATA
            </span>
          </div>
        </>
      )}
    </div>
  );
}
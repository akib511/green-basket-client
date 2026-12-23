"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingUp,
  Wallet,
  X,
  XCircle,
  ShoppingBag,
  CalendarDays,
  UserRound,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Transaction = {
  id: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
};

type Summary = {
  totalTransactions: number;
  totalRevenue: number;
  successfulTransactions: number;
  failedTransactions: number;
};

const emptySummary: Summary = {
  totalTransactions: 0,
  totalRevenue: 0,
  successfulTransactions: 0,
  failedTransactions: 0,
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date: string) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status: string) => {
  switch (status?.toLowerCase()) {
    case "paid":
    case "success":
    case "successful":
    case "completed":
      return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";

    case "failed":
    case "cancelled":
      return "bg-rose-50 text-rose-700 ring-rose-600/20";

    case "refunded":
      return "bg-purple-50 text-purple-700 ring-purple-600/20";

    default:
      return "bg-amber-50 text-amber-700 ring-amber-600/20";
  }
};

function AdminTransactionsPageInner() {
  const searchParams = useSearchParams();
  const highlightId = (searchParams.get("highlight") || "").trim();
  const [highlightedId, setHighlightedId] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const itemsPerPage = 8;

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch(`${API_URL}/api/admin/transactions`, {
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load transactions.");
      }

      setTransactions(data.transactions || []);
      setSummary(data.summary || emptySummary);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading transactions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => deferInEffect(() => {
    fetchTransactions();
  }), []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        transaction.orderId?.toLowerCase().includes(searchValue) ||
        transaction.customerName?.toLowerCase().includes(searchValue) ||
        transaction.customerEmail?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        transaction.paymentStatus?.toLowerCase() === statusFilter.toLowerCase();

      const matchesMethod =
        methodFilter === "All" ||
        transaction.paymentMethod?.toLowerCase() === methodFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesMethod;
    });
  }, [transactions, search, statusFilter, methodFilter]);

  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => deferInEffect(() => {
    if (!highlightId || loading || filteredTransactions.length === 0) return;
    const idx = filteredTransactions.findIndex((t) => t.id === highlightId);
    if (idx === -1) return;
    const targetPage = Math.floor(idx / itemsPerPage) + 1;
    if (currentPage !== targetPage) setCurrentPage(targetPage);
    setHighlightedId(highlightId);
    const timer = window.setTimeout(() => {
      document.getElementById(`txn-${highlightId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 180);
    const clear = window.setTimeout(() => setHighlightedId(""), 5000);
    return () => { window.clearTimeout(timer); window.clearTimeout(clear); };
  }), [highlightId, loading, filteredTransactions, currentPage]);

  const exportCSV = () => {
    const headers = [
      "Order ID",
      "Customer",
      "Email",
      "Amount",
      "Payment Method",
      "Payment Status",
      "Date",
    ];

    const rows = filteredTransactions.map((transaction) => [
      transaction.orderId,
      transaction.customerName,
      transaction.customerEmail,
      transaction.amount,
      transaction.paymentMethod,
      transaction.paymentStatus,
      formatDate(transaction.createdAt),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "greenbasket-transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      title: "Total Transactions",
      value: summary.totalTransactions.toLocaleString(),
      description: "All payment records",
      icon: Wallet,
      color: "bg-white/15 text-white",
      gradient: "from-emerald-600 to-emerald-700",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(summary.totalRevenue),
      description: "Successfully collected",
      icon: TrendingUp,
      color: "bg-white/15 text-white",
      gradient: "from-teal-600 to-emerald-600",
    },
    {
      title: "Successful Payments",
      value: summary.successfulTransactions.toLocaleString(),
      description: "Completed payments",
      icon: CheckCircle2,
      color: "bg-white/15 text-white",
      gradient: "from-green-600 to-green-700",
    },
    {
      title: "Failed Payments",
      value: summary.failedTransactions.toLocaleString(),
      description: "Unsuccessful payments",
      icon: XCircle,
      color: "bg-white/15 text-white",
      gradient: "from-slate-700 to-slate-800",
    },
  ];

  const successPercentage = summary.totalTransactions
    ? Math.round(
        (summary.successfulTransactions / summary.totalTransactions) * 100
      )
    : 0;

  const failedPercentage = summary.totalTransactions
    ? Math.round(
        (summary.failedTransactions / summary.totalTransactions) * 100
      )
    : 0;

  return (
    <div className="min-h-screen w-full space-y-4 bg-[#F4F7F1] px-2 py-4 sm:space-y-5 sm:px-3 lg:px-4">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] sm:mb-3 sm:text-sm">
            <span className="font-medium text-emerald-700">
              Admin Dashboard
            </span>
            <span className="text-gray-300">/</span>
            <span className="text-gray-500">Transactions</span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 sm:h-12 sm:w-12 sm:rounded-2xl">
              <Wallet className="h-5 w-5 sm:h-[25px] sm:w-[25px]" />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl lg:text-3xl">
                Transactions
              </h1>
              <p className="mt-0.5 text-xs text-gray-500 sm:mt-1 sm:text-sm">
                Track payments, monitor revenue and manage financial records.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={fetchTransactions}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50 sm:gap-2 sm:px-4 sm:py-3 sm:text-sm"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            disabled={filteredTransactions.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
          >
            <ArrowDownToLine size={15} />
            Export Report
          </button>
        </div>
      </div>

      {/* Statistics: 2 on mobile, 4 in one line on tablet/laptop */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className={`group relative overflow-hidden rounded-xl bg-gradient-to-br ${stat.gradient} p-3 text-white shadow-lg shadow-emerald-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:rounded-2xl sm:p-4 lg:p-5`}
            >
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/10 transition duration-500 group-hover:scale-125 sm:-right-8 sm:-top-8 sm:h-32 sm:w-32" />
              <div className="absolute -bottom-8 -right-2 h-16 w-16 rounded-full bg-white/5 sm:-bottom-12 sm:h-28 sm:w-28" />

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-medium text-white/80 sm:text-sm">
                      {stat.title}
                    </p>

                    <h2 className="mt-1.5 text-base font-bold leading-tight tracking-tight sm:mt-4 sm:text-2xl lg:text-3xl">
                      {stat.value}
                    </h2>
                  </div>

                  <div className={`shrink-0 rounded-lg p-1.5 sm:rounded-xl sm:p-3 ${stat.color}`}>
                    <Icon className="h-4 w-4 sm:h-[23px] sm:w-[23px]" />
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between border-t border-white/15 pt-2 sm:mt-5 sm:pt-4">
                  <p className="truncate text-[9px] text-white/75 sm:text-xs">
                    {stat.description}
                  </p>

                  <ArrowUpRight
                    size={14}
                    className="hidden shrink-0 text-white/70 transition group-hover:translate-x-1 group-hover:-translate-y-1 sm:block sm:text-[17px]"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment Performance */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:p-5 lg:p-6">
          <div>
            <h2 className="text-base font-bold text-gray-900 sm:text-lg">
              Payment Performance
            </h2>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              Overview of your payment processing activities.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 sm:px-4 sm:py-2.5">
            <ShieldCheck size={16} className="text-emerald-600 sm:h-[18px] sm:w-[18px]" />
            <span className="text-[11px] font-semibold text-emerald-700 sm:text-xs">
              Payment Monitoring
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-4 sm:gap-5 sm:p-5 md:grid-cols-2 lg:gap-6 lg:p-6">
          <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500 sm:text-sm">
                  Successful Payments
                </p>

                <h3 className="mt-1.5 text-2xl font-bold text-gray-900 sm:mt-2 sm:text-3xl">
                  {summary.successfulTransactions}
                </h3>

                <p className="mt-1 text-[11px] font-medium text-emerald-600 sm:text-xs">
                  {successPercentage}% success rate
                </p>
              </div>

              <div className="shrink-0 rounded-xl bg-emerald-100 p-2.5 text-emerald-700 sm:rounded-2xl sm:p-4">
                <CheckCircle2 className="h-5 w-5 sm:h-[27px] sm:w-[27px]" />
              </div>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-emerald-100 sm:mt-5 sm:h-2.5">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                style={{ width: `${successPercentage}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500 sm:text-sm">
                  Failed Payments
                </p>

                <h3 className="mt-1.5 text-2xl font-bold text-gray-900 sm:mt-2 sm:text-3xl">
                  {summary.failedTransactions}
                </h3>

                <p className="mt-1 text-[11px] font-medium text-rose-600 sm:text-xs">
                  {failedPercentage}% failure rate
                </p>
              </div>

              <div className="shrink-0 rounded-xl bg-rose-100 p-2.5 text-rose-600 sm:rounded-2xl sm:p-4">
                <XCircle className="h-5 w-5 sm:h-[27px] sm:w-[27px]" />
              </div>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-rose-100 sm:mt-5 sm:h-2.5">
              <div
                className="h-full rounded-full bg-rose-500 transition-all duration-700"
                style={{ width: `${failedPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Table Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-4 sm:p-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-gray-900 sm:text-lg">
                All Transactions
              </h2>

              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 sm:text-xs">
                {filteredTransactions.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              View and monitor all customer payment records.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search order or customer..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-3 text-xs outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white sm:w-56 sm:py-3 sm:pl-10 sm:pr-4 sm:text-sm lg:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-700 outline-none focus:border-emerald-500 sm:px-4 sm:py-3 sm:text-sm"
            >
              <option value="All">All Status</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>

            <select
              value={methodFilter}
              onChange={(e) => {
                setMethodFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-700 outline-none focus:border-emerald-500 sm:px-4 sm:py-3 sm:text-sm"
            >
              <option value="All">All Methods</option>
              <option value="stripe">Stripe</option>
              <option value="cash">Cash</option>
              <option value="cod">Cash on Delivery</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-4 flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 sm:m-5 sm:flex-row sm:items-center sm:p-4">
            <p className="text-xs text-rose-700 sm:text-sm">{error}</p>

            <button
              onClick={fetchTransactions}
              className="text-xs font-semibold text-rose-700 hover:underline sm:text-sm"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80 text-[10px] font-bold uppercase tracking-wider text-gray-500 sm:text-[11px]">
                <th className="px-4 py-3 sm:px-6 sm:py-4">Order ID</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Customer</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Amount</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Payment Method</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Date</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Status</th>
                <th className="px-4 py-3 text-right sm:px-6 sm:py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center sm:py-20">
                    <Loader2
                      size={26}
                      className="mx-auto animate-spin text-emerald-600 sm:h-[30px] sm:w-[30px]"
                    />

                    <p className="mt-3 text-xs font-medium text-gray-500 sm:text-sm">
                      Loading payment records...
                    </p>
                  </td>
                </tr>
              ) : paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center sm:py-20">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400 sm:h-16 sm:w-16 sm:rounded-2xl">
                      <CreditCard size={22} className="sm:h-[28px] sm:w-[28px]" />
                    </div>

                    <h3 className="mt-3 text-sm font-semibold text-gray-800 sm:mt-4 sm:text-base">
                      No transactions found
                    </h3>

                    <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                      Try adjusting your search or filters.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((transaction) => (
                  <tr
                    id={`txn-${transaction.id}`}
                    key={transaction.id}
                    className={`transition duration-200 hover:bg-emerald-50/30 ${highlightedId === transaction.id ? "border border-orange-300 bg-orange-50" : ""}`}
                  >
                    <td className="px-4 py-3.5 sm:px-6 sm:py-5">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 sm:h-10 sm:w-10 sm:rounded-xl">
                          <ShoppingBag size={15} className="sm:h-[18px] sm:w-[18px]" />
                        </div>

                        <div>
                          <p className="text-xs font-bold text-gray-800 sm:text-sm">
                            {transaction.orderId || "N/A"}
                          </p>
                          <p className="mt-0.5 text-[10px] text-gray-400 sm:mt-1 sm:text-[11px]">
                            Order reference
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 sm:px-6 sm:py-5">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 sm:h-10 sm:w-10">
                          <UserRound size={15} className="sm:h-[18px] sm:w-[18px]" />
                        </div>

                        <div>
                          <p className="text-xs font-semibold text-gray-800 sm:text-sm">
                            {transaction.customerName || "Unknown"}
                          </p>
                          <p className="mt-0.5 text-[10px] text-gray-400 sm:mt-1 sm:text-xs">
                            {transaction.customerEmail || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 sm:px-6 sm:py-5">
                      <p className="text-xs font-bold text-gray-900 sm:text-sm">
                        {formatCurrency(transaction.amount)}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 sm:px-6 sm:py-5">
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-gray-50 px-2.5 py-1.5 sm:gap-2 sm:px-3 sm:py-2">
                        <CreditCard size={13} className="text-gray-400 sm:h-[15px] sm:w-[15px]" />
                        <span className="text-[11px] font-semibold capitalize text-gray-700 sm:text-xs">
                          {transaction.paymentMethod || "Unknown"}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 sm:px-6 sm:py-5">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500 sm:gap-2 sm:text-sm">
                        <CalendarDays size={13} className="shrink-0 text-gray-400 sm:h-[15px] sm:w-[15px]" />
                        {formatDate(transaction.createdAt)}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 sm:px-6 sm:py-5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ring-1 ring-inset sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[11px] ${getStatusStyle(
                          transaction.paymentStatus
                        )}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {transaction.paymentStatus || "Pending"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-right sm:px-6 sm:py-5">
                      <button
                        onClick={() => setSelectedTransaction(transaction)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-[11px] font-semibold text-gray-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 sm:gap-2 sm:rounded-xl sm:px-3.5 sm:py-2.5 sm:text-xs"
                      >
                        <Eye size={13} className="sm:h-[15px] sm:w-[15px]" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && filteredTransactions.length > 0 && (
          <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5">
            <p className="text-xs text-gray-500 sm:text-sm">
              Showing{" "}
              <span className="font-bold text-gray-800">
                {(currentPage - 1) * itemsPerPage + 1}
              </span>{" "}
              to{" "}
              <span className="font-bold text-gray-800">
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredTransactions.length
                )}
              </span>{" "}
              of{" "}
              <span className="font-bold text-gray-800">
                {filteredTransactions.length}
              </span>{" "}
              records
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-emerald-200 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40 sm:rounded-xl sm:p-2.5"
              >
                <ChevronLeft size={15} className="sm:h-[17px] sm:w-[17px]" />
              </button>

              <span className="min-w-16 rounded-lg bg-emerald-600 px-3 py-2 text-center text-[11px] font-bold text-white sm:min-w-20 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-xs">
                {currentPage} / {totalPages}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-emerald-200 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40 sm:rounded-xl sm:p-2.5"
              >
                <ChevronRight size={15} className="sm:h-[17px] sm:w-[17px]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedTransaction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-3 backdrop-blur-sm sm:p-4"
          onClick={() => setSelectedTransaction(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 sm:px-6 sm:py-5">
              <div>
                <h2 className="text-base font-bold text-gray-900 sm:text-lg">
                  Payment Details
                </h2>
                <p className="mt-0.5 text-[11px] text-gray-400 sm:mt-1 sm:text-xs">
                  Complete order payment information
                </p>
              </div>

              <button
                onClick={() => setSelectedTransaction(null)}
                className="rounded-lg bg-gray-100 p-2 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800 sm:rounded-xl sm:p-2.5"
              >
                <X size={17} className="sm:h-[19px] sm:w-[19px]" />
              </button>
            </div>

            <div className="p-4 sm:p-6">
              {/* Amount */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-4 text-center text-white sm:p-6">
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10 sm:h-32 sm:w-32" />
                <div className="absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-white/10 sm:-bottom-12 sm:h-32 sm:w-32" />

                <div className="relative">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 sm:h-14 sm:w-14 sm:rounded-2xl">
                    <Banknote size={22} className="sm:h-[28px] sm:w-[28px]" />
                  </div>

                  <p className="mt-3 text-xs font-medium text-white/75 sm:mt-4 sm:text-sm">
                    Total Payment Amount
                  </p>

                  <h3 className="mt-1.5 text-2xl font-bold sm:mt-2 sm:text-3xl">
                    {formatCurrency(selectedTransaction.amount)}
                  </h3>

                  <span
                    className={`mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold capitalize sm:mt-4 sm:gap-2 sm:px-4 sm:py-2 sm:text-xs ${
                      selectedTransaction.paymentStatus?.toLowerCase() ===
                        "paid" ||
                      selectedTransaction.paymentStatus?.toLowerCase() ===
                        "success"
                        ? "text-emerald-700"
                        : "text-gray-700"
                    }`}
                  >
                    <CheckCircle2 size={13} />
                    {selectedTransaction.paymentStatus || "Pending"}
                  </span>
                </div>
              </div>

              {/* Information */}
              <div className="mt-5 sm:mt-6">
                <h3 className="mb-3 text-xs font-bold text-gray-900 sm:mb-4 sm:text-sm">
                  Order Information
                </h3>

                <div className="space-y-3 sm:space-y-4">
                  {[
                    {
                      label: "Order ID",
                      value: selectedTransaction.orderId,
                      icon: ShoppingBag,
                    },
                    {
                      label: "Customer Name",
                      value: selectedTransaction.customerName,
                      icon: UserRound,
                    },
                    {
                      label: "Customer Email",
                      value: selectedTransaction.customerEmail,
                      icon: UserRound,
                    },
                    {
                      label: "Payment Method",
                      value: selectedTransaction.paymentMethod,
                      icon: CreditCard,
                    },
                    {
                      label: "Payment Date",
                      value: formatDate(selectedTransaction.createdAt),
                      icon: CalendarDays,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-3 border-b border-gray-100 pb-2.5 sm:pb-3"
                      >
                        <div className="flex items-center gap-2.5 sm:gap-3">
                          <div className="rounded-lg bg-gray-100 p-1.5 text-gray-500 sm:p-2">
                            <Icon size={14} className="sm:h-4 sm:w-4" />
                          </div>

                          <span className="text-xs text-gray-500 sm:text-sm">
                            {item.label}
                          </span>
                        </div>

                        <span className="max-w-[55%] break-all text-right text-xs font-semibold capitalize text-gray-800 sm:text-sm">
                          {item.value || "—"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-emerald-50 p-3 sm:mt-6 sm:gap-3 sm:p-4">
                <ShieldCheck
                  size={19}
                  className="shrink-0 text-emerald-600 sm:h-[22px] sm:w-[22px]"
                />

                <p className="text-[11px] leading-relaxed text-emerald-800 sm:text-xs">
                  This payment record is retrieved from GreenBasket order
                  information.
                </p>
              </div>

              <button
                onClick={() => setSelectedTransaction(null)}
                className="mt-5 w-full rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700 sm:mt-6 sm:py-3.5 sm:text-sm"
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

export default function AdminTransactionsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F8F3]" />}>
      <AdminTransactionsPageInner />
    </Suspense>
  );
}

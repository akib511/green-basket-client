"use client";

import { useEffect, useMemo, useState } from "react";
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

export default function AdminTransactionsPage() {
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

      const response = await fetch(`${API_URL}/api/admin/transactions`, {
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

  useEffect(() => {
    fetchTransactions();
  }, []);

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

  useEffect(() => {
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
  }, [highlightId, loading, filteredTransactions, currentPage]);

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
    <div className="min-h-screen space-y-7 bg-[#f7faf7] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm">
            <span className="font-medium text-emerald-700">
              Admin Dashboard
            </span>
            <span className="text-gray-300">/</span>
            <span className="text-gray-500">Transactions</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Wallet size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Transactions
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Track payments, monitor revenue and manage financial records.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchTransactions}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            disabled={filteredTransactions.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowDownToLine size={17} />
            Export Report
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.gradient} p-5 text-white shadow-lg shadow-emerald-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl`}
            >
              <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 transition duration-500 group-hover:scale-125" />
              <div className="absolute -bottom-12 -right-2 h-28 w-28 rounded-full bg-white/5" />

              <div className="relative z-10">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-white/80">
                      {stat.title}
                    </p>

                    <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                      {stat.value}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={23} />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                  <p className="text-xs text-white/75">
                    {stat.description}
                  </p>

                  <ArrowUpRight
                    size={17}
                    className="text-white/70 transition group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment Performance */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Payment Performance
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Overview of your payment processing activities.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5">
            <ShieldCheck size={18} className="text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-700">
              Payment Monitoring
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Successful Payments
                </p>

                <h3 className="mt-2 text-3xl font-bold text-gray-900">
                  {summary.successfulTransactions}
                </h3>

                <p className="mt-1 text-xs font-medium text-emerald-600">
                  {successPercentage}% success rate
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-100 p-4 text-emerald-700">
                <CheckCircle2 size={27} />
              </div>
            </div>

            <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-emerald-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                style={{ width: `${successPercentage}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Failed Payments
                </p>

                <h3 className="mt-2 text-3xl font-bold text-gray-900">
                  {summary.failedTransactions}
                </h3>

                <p className="mt-1 text-xs font-medium text-rose-600">
                  {failedPercentage}% failure rate
                </p>
              </div>

              <div className="rounded-2xl bg-rose-100 p-4 text-rose-600">
                <XCircle size={27} />
              </div>
            </div>

            <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-rose-100">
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
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900">
                All Transactions
              </h2>

              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                {filteredTransactions.length}
              </span>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              View and monitor all customer payment records.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search order or customer..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none focus:border-emerald-500"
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
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none focus:border-emerald-500"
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
          <div className="m-5 flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center">
            <p className="text-sm text-rose-700">{error}</p>

            <button
              onClick={fetchTransactions}
              className="text-sm font-semibold text-rose-700 hover:underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Payment Method</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <Loader2
                      size={30}
                      className="mx-auto animate-spin text-emerald-600"
                    />

                    <p className="mt-3 text-sm font-medium text-gray-500">
                      Loading payment records...
                    </p>
                  </td>
                </tr>
              ) : paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                      <CreditCard size={28} />
                    </div>

                    <h3 className="mt-4 font-semibold text-gray-800">
                      No transactions found
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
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
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                          <ShoppingBag size={18} />
                        </div>

                        <div>
                          <p className="text-sm font-bold text-gray-800">
                            {transaction.orderId || "N/A"}
                          </p>
                          <p className="mt-1 text-[11px] text-gray-400">
                            Order reference
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                          <UserRound size={18} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-gray-800">
                            {transaction.customerName || "Unknown"}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {transaction.customerEmail || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <p className="text-sm font-bold text-gray-900">
                        {formatCurrency(transaction.amount)}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <div className="inline-flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
                        <CreditCard size={15} className="text-gray-400" />
                        <span className="text-xs font-semibold capitalize text-gray-700">
                          {transaction.paymentMethod || "Unknown"}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <CalendarDays size={15} className="text-gray-400" />
                        {formatDate(transaction.createdAt)}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold capitalize ring-1 ring-inset ${getStatusStyle(
                          transaction.paymentStatus
                        )}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {transaction.paymentStatus || "Pending"}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={() => setSelectedTransaction(transaction)}
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-gray-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <Eye size={15} />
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
          <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
            <p className="text-sm text-gray-500">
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
                className="rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:border-emerald-200 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="min-w-20 rounded-xl bg-emerald-600 px-4 py-2.5 text-center text-xs font-bold text-white">
                {currentPage} / {totalPages}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:border-emerald-200 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedTransaction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedTransaction(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Payment Details
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Complete order payment information
                </p>
              </div>

              <button
                onClick={() => setSelectedTransaction(null)}
                className="rounded-xl bg-gray-100 p-2.5 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-6">
              {/* Amount */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-6 text-center text-white">
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
                <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-white/10" />

                <div className="relative">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                    <Banknote size={28} />
                  </div>

                  <p className="mt-4 text-sm font-medium text-white/75">
                    Total Payment Amount
                  </p>

                  <h3 className="mt-2 text-3xl font-bold">
                    {formatCurrency(selectedTransaction.amount)}
                  </h3>

                  <span
                    className={`mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold capitalize ${
                      selectedTransaction.paymentStatus?.toLowerCase() ===
                        "paid" ||
                      selectedTransaction.paymentStatus?.toLowerCase() ===
                        "success"
                        ? "text-emerald-700"
                        : "text-gray-700"
                    }`}
                  >
                    <CheckCircle2 size={14} />
                    {selectedTransaction.paymentStatus || "Pending"}
                  </span>
                </div>
              </div>

              {/* Information */}
              <div className="mt-6">
                <h3 className="mb-4 text-sm font-bold text-gray-900">
                  Order Information
                </h3>

                <div className="space-y-4">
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
                        className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-gray-100 p-2 text-gray-500">
                            <Icon size={16} />
                          </div>

                          <span className="text-sm text-gray-500">
                            {item.label}
                          </span>
                        </div>

                        <span className="max-w-[55%] break-all text-right text-sm font-semibold capitalize text-gray-800">
                          {item.value || "—"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-xl bg-emerald-50 p-4">
                <ShieldCheck
                  size={22}
                  className="shrink-0 text-emerald-600"
                />

                <p className="text-xs leading-relaxed text-emerald-800">
                  This payment record is retrieved from GreenBasket order
                  information.
                </p>
              </div>

              <button
                onClick={() => setSelectedTransaction(null)}
                className="mt-6 w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/15 transition hover:bg-emerald-700"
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
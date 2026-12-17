"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownUp,
  ArrowRight,
  Box,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Loader2,
  Package,
  Plus,
  Search,
  ShoppingBasket,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useManagerToast } from "../layout";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Product {
  _id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  image: string;
  price: number;
  discountPrice: number | null;
  unit: string;
  stock: number;
  status: "available" | "out_of_stock";
  createdAt: string;
}

type StockFilter = "all" | "available" | "out_of_stock";

export default function ManagerProductsPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  const { showToast } = useManagerToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [sortOrder, setSortOrder] = useState("newest");

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/manager/products`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to retrieve products"
        );
      }

      setProducts(result.data.products || []);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const role = (
      session.user as typeof session.user & { role?: string }
    ).role;

    if (role !== "manager") {
      router.replace("/");
      return;
    }

    fetchProducts();
  }, [session, sessionPending, router, fetchProducts]);

  const categories = useMemo(() => {
    return Array.from(
      new Set(products.map((product) => product.categoryName))
    ).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();

      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.categoryName.toLowerCase().includes(query)
      );
    }

    if (categoryFilter !== "all") {
      result = result.filter(
        (product) => product.categoryName === categoryFilter
      );
    }

    if (stockFilter !== "all") {
      result = result.filter(
        (product) => product.status === stockFilter
      );
    }

    if (sortOrder === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
    } else if (sortOrder === "oldest") {
      result.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() -
          new Date(b.createdAt).getTime()
      );
    } else if (sortOrder === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortOrder === "price-high") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [products, searchQuery, categoryFilter, stockFilter, sortOrder]);

  const availableProducts = products.filter(
    (product) => product.status === "available"
  ).length;

  const outOfStockProducts = products.filter(
    (product) => product.status === "out_of_stock"
  ).length;

  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  );

  const formatPrice = (price: number) =>
    `৳${price.toLocaleString("en-BD")}`;

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setStockFilter("all");
    setSortOrder("newest");
  };

  if (sessionPending || loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100">
            <Loader2 className="h-7 w-7 animate-spin text-green-700" />
          </div>
          <p className="text-sm font-medium text-gray-500">
            Loading your products...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
            <CircleAlert className="h-7 w-7 text-red-500" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Unable to Load Products
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {error}
          </p>

          <button
            onClick={fetchProducts}
            className="mt-6 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Page Heading */}

      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-green-700">
            <span className="h-2 w-2 rounded-full bg-green-600" />
            Store Inventory
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            My Products
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your grocery products and monitor your inventory.
          </p>
        </div>

        <Link
          href="/manager/products/add"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-green-700/15 transition hover:-translate-y-0.5 hover:bg-green-800"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </Link>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={products.length}
          icon={<Package className="h-5 w-5" />}
          iconBg="bg-green-50"
          iconColor="text-green-700"
        />

        <StatCard
          title="Available Products"
          value={availableProducts}
          icon={<CheckCircle2 className="h-5 w-5" />}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />

        <StatCard
          title="Out of Stock"
          value={outOfStockProducts}
          icon={<CircleAlert className="h-5 w-5" />}
          iconBg="bg-red-50"
          iconColor="text-red-500"
        />

        <StatCard
          title="Total Stock Units"
          value={totalStock.toLocaleString("en-BD")}
          icon={<ShoppingBasket className="h-5 w-5" />}
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
        />
      </div>

      {/* Product Management */}

      <section className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Product Inventory
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Showing {filteredProducts.length} of {products.length} products
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setStockFilter("all")}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  stockFilter === "all"
                    ? "bg-green-700 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All ({products.length})
              </button>

              <button
                onClick={() => setStockFilter("available")}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  stockFilter === "available"
                    ? "bg-green-700 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Available ({availableProducts})
              </button>

              <button
                onClick={() => setStockFilter("out_of_stock")}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  stockFilter === "out_of_stock"
                    ? "bg-green-700 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Out of Stock ({outOfStockProducts})
              </button>
            </div>
          </div>

          {/* Filters */}

          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search products..."
                className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-10 text-sm text-gray-700 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              >
                <option value="all">All Categories</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>

            <div className="relative">
              <ArrowDownUp className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-10 text-sm text-gray-700 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>

              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Product List */}

        {filteredProducts.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50">
              <Box className="h-9 w-9 text-green-700" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-900">
              {products.length === 0
                ? "Your Store is Waiting for Products"
                : "No Products Found"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
              {products.length === 0
                ? "Start building your grocery inventory by adding your first product."
                : "Try changing your search keyword or filters."}
            </p>

            {products.length === 0 ? (
              <Link
                href="/manager/products/add"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
              >
                <Plus className="h-4 w-4" />
                Add Your First Product
              </Link>
            ) : (
              <button
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-green-700 hover:text-green-900"
              >
                <X className="h-4 w-4" />
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}

            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead className="bg-gray-50/80">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Stock</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="transition hover:bg-green-50/30"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate text-sm font-bold text-gray-900">
                              {product.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {product.unit}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                          {product.categoryName}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-gray-900">
                          {formatPrice(product.discountPrice ?? product.price)}
                        </p>

                        {product.discountPrice !== null && (
                          <p className="text-xs text-gray-400 line-through">
                            {formatPrice(product.price)}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-gray-700">
                          {product.stock}
                        </span>

                        <span className="ml-1 text-xs text-gray-400">
                          {product.unit}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={product.status} />
                      </td>

                      <td className="px-6 py-4">
                        <button
                          onClick={() =>
                            showToast(
                              "Product editing will be available in the next step.",
                              "info"
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 transition hover:text-green-900"
                        >
                          Manage
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Product Cards */}

            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:hidden">
              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:border-green-200 hover:shadow-md"
                >
                  <div className="relative h-48 bg-gray-50">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />

                    <div className="absolute right-3 top-3">
                      <StatusBadge status={product.status} />
                    </div>
                  </div>

                  <div className="space-y-3 p-4">
                    <div>
                      <p className="text-xs font-medium text-green-700">
                        {product.categoryName}
                      </p>

                      <h3 className="mt-1 truncate text-base font-bold text-gray-900">
                        {product.name}
                      </h3>

                      <p className="mt-1 text-xs text-gray-400">
                        {product.unit}
                      </p>
                    </div>

                    <div className="flex items-end justify-between border-t border-gray-100 pt-3">
                      <div>
                        <p className="text-xs text-gray-400">Price</p>

                        <p className="mt-1 text-lg font-bold text-gray-900">
                          {formatPrice(product.discountPrice ?? product.price)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-gray-400">Stock</p>

                        <p className="mt-1 text-sm font-bold text-gray-800">
                          {product.stock}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Footer Note */}

      <div className="flex flex-col gap-2 rounded-2xl border border-green-100 bg-green-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-green-700">
            <Package className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-800">
              Keep your inventory updated
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Accurate stock helps customers shop confidently.
            </p>
          </div>
        </div>

        <button
          onClick={fetchProducts}
          className="text-left text-xs font-bold text-green-700 transition hover:text-green-900 sm:text-right"
        >
          Refresh Inventory
        </button>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  iconBg,
  iconColor,
}: {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg} ${iconColor}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-gray-900">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: Product["status"];
}) {
  const isAvailable = status === "available";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold ${
        isAvailable
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-600"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAvailable ? "bg-green-600" : "bg-red-500"
        }`}
      />

      {isAvailable ? "Available" : "Out of Stock"}
    </span>
  );
}
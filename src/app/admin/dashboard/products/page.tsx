"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";
import { showToast } from "@/lib/toast";

import { Suspense, useCallback,
  useEffect,
  useState,
  type FormEvent, } from "react";
import { useSearchParams } from "next/navigation";
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  SlidersHorizontal,
  Pencil,
  Trash2,
  Eye,
  ArrowUpRight,
  Boxes,
  ShoppingBasket,
  Loader2,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Store,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ProductStatus = "Active" | "Low Stock" | "Out of Stock";

type Product = {
  id: string;
  name: string;
  description?: string;
  category: string;
  categoryId: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  unit: string;
  image: string;
  store: string;
  storeId: string;
  managerId: string;
  status: ProductStatus;
  createdAt?: string;
  updatedAt?: string;
};

type Category = {
  id: string;
  name: string;
};

type StoreOption = {
  _id: string;
  name?: string;
  storeName?: string;
  status?: string;
  registrationStatus?: string;
};

type ProductSummary = {
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
};

type Pagination = {
  currentPage: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

type ProductForm = {
  name: string;
  description: string;
  categoryId: string;
  storeId: string;
  price: string;
  discountPrice: string;
  stock: string;
  unit: string;
  imageUrl: string;
};

const initialSummary: ProductSummary = {
  totalProducts: 0,
  activeProducts: 0,
  lowStockProducts: 0,
  outOfStockProducts: 0,
};

const initialPagination: Pagination = {
  currentPage: 1,
  limit: 10,
  totalProducts: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

const emptyForm: ProductForm = {
  name: "",
  description: "",
  categoryId: "",
  storeId: "",
  price: "",
  discountPrice: "",
  stock: "",
  unit: "kg",
  imageUrl: "",
};

const formatCurrency = (amount: number) =>
  `৳${new Intl.NumberFormat("en-BD").format(amount || 0)}`;

function ProductsPageInner() {
  const searchParams = useSearchParams();
  const highlightId = (searchParams.get("highlight") || "").trim();

  const [highlightedId, setHighlightedId] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stores, setStores] = useState<StoreOption[]>([]);

  const [summary, setSummary] =
    useState<ProductSummary>(initialSummary);

  const [pagination, setPagination] =
    useState<Pagination>(initialPagination);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const [deleteTarget, setDeleteTarget] =
    useState<Product | null>(null);

  const [modal, setModal] = useState<
    "add" | "edit" | "view" | null
  >(null);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [formError, setFormError] = useState("");

  // ============================================
  // Fetch Products
  // ============================================

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(pagination.currentPage),
        limit: String(pagination.limit),
        search,
        category: categoryFilter,
        status: statusFilter,
      });

      const response = await apiFetch(
        `${API_URL}/api/admin/products?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load products"
        );
      }

      setProducts(result.data.products || []);
      setCategories(result.data.categories || []);
      setSummary(result.data.summary || initialSummary);

      setPagination((previous) => ({
        ...previous,
        ...result.data.pagination,
      }));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [
    pagination.currentPage,
    pagination.limit,
    search,
    categoryFilter,
    statusFilter,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchProducts]);

  // ============================================
  // Highlight Product
  // ============================================

  useEffect(() => deferInEffect(() => {
    if (!highlightId || loading || products.length === 0) return;

    const found = products.find((p) => p.id === highlightId);

    if (!found) {
      (async () => {
        const totalPages = Number(pagination.totalPages || 1);

        for (let p = 1; p <= totalPages; p++) {
          if (p === pagination.currentPage) continue;

          const params = new URLSearchParams({
            page: String(p),
            limit: String(pagination.limit),
            search,
            category: categoryFilter,
            status: statusFilter,
          });

          const res = await apiFetch(
            `${API_URL}/api/admin/products?${params.toString()}`,
            {
              credentials: "include",
              cache: "no-store",
            }
          );

          const json = await res.json().catch(() => null);
          const list = (json?.data?.products || []) as Product[];

          if (
            res.ok &&
            json?.success &&
            list.some((x) => x.id === highlightId)
          ) {
            setPagination((prev) => ({
              ...prev,
              currentPage: p,
            }));
            return;
          }
        }
      })();

      return;
    }

    setHighlightedId(highlightId);

    const timer = window.setTimeout(() => {
      document
        .getElementById(`product-${highlightId}`)
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
    }, 150);

    const clear = window.setTimeout(() => {
      setHighlightedId("");
    }, 5000);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clear);
    };
  }), [
    highlightId,
    loading,
    products,
    pagination.totalPages,
    pagination.currentPage,
    pagination.limit,
    search,
    categoryFilter,
    statusFilter,
  ]);

  // ============================================
  // Fetch Approved Stores
  // ============================================

  const fetchStores = useCallback(async () => {
    try {
      const response = await apiFetch(
        `${API_URL}/api/admin/stores`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load stores"
        );
      }

      const approvedStores: StoreOption[] = (
        result.data.stores || []
      ).filter((store: StoreOption) => {
        return (
          store.status?.toLowerCase() === "active" &&
          store.registrationStatus?.toLowerCase() === "approved"
        );
      });

      setStores(approvedStores);
    } catch (err) {
      console.error("Fetch Stores Error:", err);
    }
  }, []);

  useEffect(() => deferInEffect(() => {
    fetchStores();
  }), [fetchStores]);

  // ============================================
  // Filter Handler
  // ============================================

  const resetPage = () => {
    setPagination((previous) => ({
      ...previous,
      currentPage: 1,
    }));
  };

  // ============================================
  // View Product
  // ============================================

  const viewProduct = async (id: string) => {
    try {
      setModal("view");
      setSelectedProduct(null);
      setFormError("");

      const response = await apiFetch(
        `${API_URL}/api/admin/products/${id}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load product details"
        );
      }

      setSelectedProduct(result.data.product);
    } catch (err) {
      setModal(null);

      showToast.error(
        "Unable to load product",
        err instanceof Error
          ? err.message
          : "Unable to load product details"
      );
    }
  };

  // ============================================
  // Open Add Modal
  // ============================================

  const openAddModal = () => {
    setForm(emptyForm);
    setFormError("");
    setSelectedProduct(null);
    setModal("add");
  };

  // ============================================
  // Open Edit Modal
  // ============================================

  const openEditModal = async (id: string) => {
    try {
      setSaving(true);
      setFormError("");

      const response = await apiFetch(
        `${API_URL}/api/admin/products/${id}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load product"
        );
      }

      const product: Product = result.data.product;

      setSelectedProduct(product);

      setForm({
        name: product.name || "",
        description: product.description || "",
        categoryId: product.categoryId || "",
        storeId: product.storeId || "",
        price: String(product.price || ""),
        discountPrice:
          product.discountPrice !== null &&
          product.discountPrice !== undefined
            ? String(product.discountPrice)
            : "",
        stock: String(product.stock ?? ""),
        unit: product.unit || "kg",
        imageUrl: product.image || "",
      });

      setModal("edit");
    } catch (err) {
      showToast.error(
        "Unable to load product",
        err instanceof Error
          ? err.message
          : "Unable to load product"
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // Save Product
  // ============================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormError("");

    if (!form.name.trim()) {
      setFormError("Product name is required");
      return;
    }

    if (!form.description.trim()) {
      setFormError("Product description is required");
      return;
    }

    if (!form.categoryId) {
      setFormError("Please select a category");
      return;
    }

    if (modal === "add" && !form.storeId) {
      setFormError("Please select a store");
      return;
    }

    if (!form.price || Number(form.price) <= 0) {
      setFormError("Please enter a valid price");
      return;
    }

    if (
      form.discountPrice &&
      Number(form.discountPrice) >= Number(form.price)
    ) {
      setFormError(
        "Discount price must be less than regular price"
      );
      return;
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setFormError("Please enter a valid stock quantity");
      return;
    }

    if (!form.unit.trim()) {
      setFormError("Product unit is required");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      storeId: form.storeId,
      price: Number(form.price),
      discountPrice: form.discountPrice
        ? Number(form.discountPrice)
        : null,
      stock: Number(form.stock),
      unit: form.unit.trim(),
      imageUrl: form.imageUrl.trim(),
    };

    try {
      setSaving(true);

      const isEditing = modal === "edit";

      const url = isEditing
        ? `${API_URL}/api/admin/products/${selectedProduct?.id}`
        : `${API_URL}/api/admin/products`;

      const response = await apiFetch(url, {
        method: isEditing ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save product"
        );
      }

      setModal(null);
      setSelectedProduct(null);
      setForm(emptyForm);

      showToast.success(
        isEditing ? "Product Updated" : "Product Created",
        isEditing
          ? `${payload.name} has been updated successfully.`
          : `${payload.name} has been created successfully.`
      );

      if (!isEditing) {
        setPagination((previous) => ({
          ...previous,
          currentPage: 1,
        }));
      }

      await fetchStores();
      await fetchProducts();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to save product"
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================
  // Delete Product - Open Dialog
  // ============================================

  const deleteProduct = (product: Product) => {
    setDeleteTarget(product);
  };

  // ============================================
  // Confirm Delete Product
  // ============================================

  const confirmDeleteProduct = async () => {
    if (!deleteTarget || deletingId) return;

    const product = deleteTarget;

    try {
      setDeletingId(product.id);

      const response = await apiFetch(
        `${API_URL}/api/admin/products/${product.id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete product"
        );
      }

      setDeleteTarget(null);

      showToast.success(
        "Product Deleted",
        `${product.name} has been deleted successfully.`
      );

      await fetchProducts();
    } catch (err) {
      showToast.error(
        "Delete Failed",
        err instanceof Error
          ? err.message
          : "Unable to delete product"
      );
    } finally {
      setDeletingId("");
    }
  };

  // ============================================
  // Status Style
  // ============================================

  const getStatusStyle = (status: ProductStatus) => {
    switch (status) {
      case "Active":
        return "bg-green-50 text-green-700";
      case "Low Stock":
        return "bg-amber-50 text-amber-700";
      case "Out of Stock":
        return "bg-red-50 text-red-600";
    }
  };

  // ============================================
  // Summary Cards
  // ============================================

  const summaryCards = [
    {
      title: "Total Products",
      value: summary.totalProducts,
      change: "All products",
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Products",
      value: summary.activeProducts,
      change: "Healthy inventory",
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Low Stock",
      value: summary.lowStockProducts,
      change: "Needs attention",
      icon: AlertTriangle,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Out of Stock",
      value: summary.outOfStockProducts,
      change: "Requires restocking",
      icon: XCircle,
      color: "bg-red-50 text-red-500",
    },
  ];

  return (
    <div className="space-y-7 pb-8">
      {/* Summary Cards */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon size={21} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-gray-300"
                />
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {card.title}
              </p>

              <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {new Intl.NumberFormat("en-BD").format(card.value)}
                </h2>

                <span className="text-xs font-medium text-green-600">
                  {card.change}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Inventory Alert */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-100 bg-amber-50/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <AlertTriangle size={22} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900">
              Inventory needs attention
            </h3>

            <p className="mt-1 text-sm text-gray-600">
              {summary.lowStockProducts + summary.outOfStockProducts}{" "}
              products have low stock or are currently unavailable.
              Review inventory to avoid missed orders.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setStatusFilter("low_stock");
            resetPage();
          }}
          className="shrink-0 rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
        >
          Review Low Stock
        </button>
      </section>

      {/* Product Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 xl:flex-row xl:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Products
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View and manage all grocery products.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {/* Search */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 sm:w-52"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <SlidersHorizontal
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <select
                value={categoryFilter}
                onChange={(event) => {
                  setCategoryFilter(event.target.value);
                  resetPage();
                }}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-green-600 sm:w-44"
              >
                <option value="all">All Categories</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                resetPage();
              }}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {/* Loading / Error / Product List */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2
              size={30}
              className="animate-spin text-green-600"
            />

            <p className="text-sm text-gray-400">
              Loading products...
            </p>
          </div>
        ) : error ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center p-6 text-center">
            <AlertCircle size={32} className="text-red-500" />

            <p className="mt-3 text-sm font-semibold text-gray-700">
              Unable to load products
            </p>

            <p className="mt-1 text-xs text-gray-400">
              {error}
            </p>

            <button
              onClick={fetchProducts}
              className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-xs font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-gray-50/80">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Store</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Stock</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => (
                    <tr
                      id={`product-${product.id}`}
                      key={product.id}
                      className={`transition hover:bg-gray-50/70 ${
                        highlightedId === product.id
                          ? "border border-orange-300 bg-orange-50"
                          : ""
                      }`}
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-green-50 text-green-700">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ShoppingBasket size={21} />
                            )}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {product.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {product.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                          {product.category}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {product.store}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                        {formatCurrency(product.price)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Boxes
                            size={15}
                            className="text-gray-400"
                          />

                          <span
                            className={`text-sm font-semibold ${
                              product.stock <= 10
                                ? "text-amber-600"
                                : "text-gray-700"
                            }`}
                          >
                            {product.stock} {product.unit || "units"}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                            product.status
                          )}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {product.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => viewProduct(product.id)}
                            title="View Product"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            onClick={() => openEditModal(product.id)}
                            disabled={saving}
                            title="Edit Product"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-green-50 hover:text-green-700 disabled:opacity-50"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            onClick={() => deleteProduct(product)}
                            disabled={!!deletingId}
                            title="Delete Product"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            {deletingId === product.id ? (
                              <Loader2
                                size={15}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {products.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-16 text-center"
                      >
                        <div className="flex flex-col items-center">
                          <Package
                            size={35}
                            className="text-gray-300"
                          />

                          <h3 className="mt-3 font-semibold text-gray-800">
                            No products found
                          </h3>

                          <p className="mt-1 text-sm text-gray-500">
                            Try changing your search or filters.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-gray-500">
                Showing {products.length} of{" "}
                {pagination.totalProducts} products
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={!pagination.hasPreviousPage}
                  onClick={() =>
                    setPagination((previous) => ({
                      ...previous,
                      currentPage: previous.currentPage - 1,
                    }))
                  }
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-500 transition hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <span className="rounded-lg bg-green-700 px-3.5 py-2 text-xs font-semibold text-white">
                  {pagination.currentPage}
                </span>

                <span className="text-xs text-gray-400">
                  of {pagination.totalPages || 1}
                </span>

                <button
                  disabled={!pagination.hasNextPage}
                  onClick={() =>
                    setPagination((previous) => ({
                      ...previous,
                      currentPage: previous.currentPage + 1,
                    }))
                  }
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-500 transition hover:bg-gray-50 disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Product Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white p-5 sm:p-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {modal === "add"
                    ? "Add New Product"
                    : modal === "edit"
                      ? "Edit Product"
                      : "Product Details"}
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  {modal === "add"
                    ? "Add a new grocery product to a store."
                    : modal === "edit"
                      ? "Update existing product information."
                      : "View complete product information."}
                </p>
              </div>

              <button
                onClick={() => {
                  setModal(null);
                  setSelectedProduct(null);
                  setFormError("");
                }}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* View Product */}
            {modal === "view" && (
              <div className="p-5 sm:p-6">
                {!selectedProduct ? (
                  <div className="flex min-h-[250px] items-center justify-center">
                    <Loader2
                      size={30}
                      className="animate-spin text-green-600"
                    />
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex flex-col gap-5 sm:flex-row">
                      <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl bg-green-50 sm:w-36">
                        {selectedProduct.image ? (
                          <img
                            src={selectedProduct.image}
                            alt={selectedProduct.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ShoppingBasket
                            size={40}
                            className="text-green-700"
                          />
                        )}
                      </div>

                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900">
                          {selectedProduct.name}
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                          {selectedProduct.description || "No description"}
                        </p>

                        <div className="mt-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                              selectedProduct.status
                            )}`}
                          >
                            {selectedProduct.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 rounded-xl border border-gray-100 p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-gray-400">
                          Category
                        </p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {selectedProduct.category}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">
                          Store
                        </p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {selectedProduct.store}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">
                          Regular Price
                        </p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {formatCurrency(selectedProduct.price)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">
                          Discount Price
                        </p>
                        <p className="mt-1 text-sm font-semibold text-green-700">
                          {selectedProduct.discountPrice
                            ? formatCurrency(selectedProduct.discountPrice)
                            : "No Discount"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">
                          Available Stock
                        </p>
                        <p className="mt-1 text-sm font-semibold text-gray-800">
                          {selectedProduct.stock} {selectedProduct.unit}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-gray-400">
                          Product ID
                        </p>
                        <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                          {selectedProduct.id}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        onClick={() => openEditModal(selectedProduct.id)}
                        className="flex items-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
                      >
                        <Pencil size={15} />
                        Edit Product
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Add / Edit Form */}
            {(modal === "add" || modal === "edit") && (
              <form
                onSubmit={handleSubmit}
                className="space-y-5 p-5 sm:p-6"
              >
                {formError && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                    <AlertCircle size={17} />
                    {formError}
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Product Name *
                  </label>

                  <input
                    required
                    value={form.name}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                    placeholder="Enter product name"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Description *
                  </label>

                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Enter product description"
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Category *
                    </label>

                    <select
                      required
                      value={form.categoryId}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          categoryId: event.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600"
                    >
                      <option value="">Select Category</option>

                      {categories.map((category) => (
                        <option
                          key={category.id}
                          value={category.id}
                        >
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {modal === "add" ? (
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-700">
                        Store *
                      </label>

                      <select
                        required
                        value={form.storeId}
                        onChange={(event) =>
                          setForm((previous) => ({
                            ...previous,
                            storeId: event.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600"
                      >
                        <option value="">Select Store</option>

                        {stores.map((store) => (
                          <option
                            key={store._id}
                            value={store._id}
                          >
                            {store.name ||
                              store.storeName ||
                              "Unnamed Store"}
                          </option>
                        ))}
                      </select>

                      {stores.length === 0 && (
                        <p className="mt-1 text-xs text-amber-600">
                          No approved and active stores available.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-700">
                        Store
                      </label>

                      <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
                        <Store size={16} />
                        {selectedProduct?.store || "Unknown Store"}
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Regular Price (৳) *
                    </label>

                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.price}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          price: event.target.value,
                        }))
                      }
                      placeholder="250"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Discount Price (৳)
                    </label>

                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.discountPrice}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          discountPrice: event.target.value,
                        }))
                      }
                      placeholder="Optional"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Stock Quantity *
                    </label>

                    <input
                      required
                      type="number"
                      min="0"
                      step="1"
                      value={form.stock}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          stock: event.target.value,
                        }))
                      }
                      placeholder="50"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Unit *
                    </label>

                    <input
                      required
                      value={form.unit}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          unit: event.target.value,
                        }))
                      }
                      placeholder="kg, piece, liter"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Product Image URL
                  </label>

                  <input
                    type="url"
                    value={form.imageUrl}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        imageUrl: event.target.value,
                      }))
                    }
                    placeholder="https://example.com/product.jpg"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600"
                  />

                  <p className="mt-1 text-xs text-gray-400">
                    Enter a valid image URL. This field is optional.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setModal(null);
                      setFormError("");
                    }}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      saving ||
                      (modal === "add" && stores.length === 0)
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={16} />
                        {modal === "add"
                          ? "Create Product"
                          : "Save Changes"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={26} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              Delete Product?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-800">
                {deleteTarget.name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={!!deletingId}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={!!deletingId}
                onClick={confirmDeleteProduct}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete Product
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F8F3]" />}>
      <ProductsPageInner />
    </Suspense>
  );
}

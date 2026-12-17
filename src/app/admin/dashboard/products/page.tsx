"use client";

import { useMemo, useState } from "react";
import {
  Package,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  Plus,
  SlidersHorizontal,
  MoreHorizontal,
  Pencil,
  Trash2,
  Eye,
  ArrowUpRight,
  Boxes,
  ShoppingBasket,
} from "lucide-react";

type ProductStatus = "Active" | "Low Stock" | "Out of Stock";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  store: string;
  status: ProductStatus;
};

const initialProducts: Product[] = [
  {
    id: "PRD-001",
    name: "Fresh Organic Apples",
    category: "Fruits",
    price: 180,
    stock: 45,
    store: "Fresh Mart",
    status: "Active",
  },
  {
    id: "PRD-002",
    name: "Fresh Milk 1L",
    category: "Dairy",
    price: 90,
    stock: 8,
    store: "Green Grocery",
    status: "Low Stock",
  },
  {
    id: "PRD-003",
    name: "Premium Basmati Rice",
    category: "Rice & Grains",
    price: 120,
    stock: 0,
    store: "Daily Needs",
    status: "Out of Stock",
  },
  {
    id: "PRD-004",
    name: "Fresh Red Tomatoes",
    category: "Vegetables",
    price: 60,
    stock: 120,
    store: "Fresh Mart",
    status: "Active",
  },
  {
    id: "PRD-005",
    name: "Farm Fresh Eggs",
    category: "Dairy",
    price: 150,
    stock: 6,
    store: "Nature Basket",
    status: "Low Stock",
  },
  {
    id: "PRD-006",
    name: "Orange Juice",
    category: "Beverages",
    price: 130,
    stock: 75,
    store: "Daily Needs",
    status: "Active",
  },
  {
    id: "PRD-007",
    name: "Fresh Potatoes",
    category: "Vegetables",
    price: 45,
    stock: 0,
    store: "Green Grocery",
    status: "Out of Stock",
  },
];

const summaryCards = [
  {
    title: "Total Products",
    value: "2,450",
    change: "+12.8% this month",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Active Products",
    value: "2,120",
    change: "+8.4% this month",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Low Stock",
    value: "215",
    change: "Needs attention",
    icon: AlertTriangle,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Out of Stock",
    value: "115",
    change: "Requires restocking",
    icon: XCircle,
    color: "bg-red-50 text-red-500",
  },
];

export default function ProductsPage() {
  const [products, setProducts] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const categories = [
    "All",
    "Fruits",
    "Vegetables",
    "Dairy",
    "Rice & Grains",
    "Beverages",
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm) ||
        product.id.toLowerCase().includes(searchTerm) ||
        product.store.toLowerCase().includes(searchTerm);

      const matchesCategory =
        categoryFilter === "All" || product.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || product.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, search, categoryFilter, statusFilter]);

  const deleteProduct = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setProducts((previous) =>
      previous.filter((product) => product.id !== id)
    );
  };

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

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-green-700">Products</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Product Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage grocery products, monitor inventory and control product
            availability.
          </p>
        </div>

        <button className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800">
          <Plus size={18} />
          Add New Product
        </button>
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

                <ArrowUpRight size={18} className="text-gray-300" />
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {card.title}
              </p>

              <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {card.value}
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
              Some products have low stock or are currently unavailable.
              Review inventory to avoid missed orders.
            </p>
          </div>
        </div>

        <button
          onClick={() => setStatusFilter("Low Stock")}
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
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 sm:w-52"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-green-600 sm:w-40"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "All" ? "All Categories" : category}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-600"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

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
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className="transition hover:bg-gray-50/70"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                        <ShoppingBasket size={21} />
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
                    ৳{product.price}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Boxes size={15} className="text-gray-400" />
                      <span
                        className={`text-sm font-semibold ${
                          product.stock <= 10
                            ? "text-amber-600"
                            : "text-gray-700"
                        }`}
                      >
                        {product.stock} units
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
                        title="View Product"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title="Edit Product"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-green-50 hover:text-green-700"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        onClick={() => deleteProduct(product.id)}
                        title="Delete Product"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>

                      <button
                        title="More Options"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100"
                      >
                        <MoreHorizontal size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <Package size={35} className="text-gray-300" />

              <h3 className="mt-3 font-semibold text-gray-800">
                No products found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filters.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            Showing {filteredProducts.length} of {products.length} products
          </p>

          <button
            onClick={() => {
              setSearch("");
              setCategoryFilter("All");
              setStatusFilter("All");
            }}
            className="text-sm font-semibold text-green-700 hover:text-green-800"
          >
            Reset Filters
          </button>
        </div>
      </section>

      <p className="text-xs text-gray-400">
        Demo data is currently being used. Product information will be loaded
        from MongoDB after backend integration.
      </p>
    </div>
  );
}
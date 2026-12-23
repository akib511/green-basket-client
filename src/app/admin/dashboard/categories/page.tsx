
"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";
import { showToast } from "@/lib/toast";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Tags,
  CheckCircle2,
  Package,
  FolderOpen,
  Search,
  Plus,
  SlidersHorizontal,
  Pencil,
  Trash2,
  MoreHorizontal,
  ArrowUpRight,
  Apple,
  Carrot,
  Milk,
  Wheat,
  Coffee,
  Fish,
  X,
  Save,
  Loader2,
  AlertCircle,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  description: string;
  products: number;
  status: "Active" | "Inactive";
  icon: string;
};

type CategoryForm = {
  name: string;
  description: string;
  icon: string;
};

type Summary = {
  totalCategories: number;
  activeCategories: number;
  totalProducts: number;
  emptyCategories: number;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const categoryIcons = [
  { value: "apple", label: "Fruits", Icon: Apple },
  { value: "carrot", label: "Vegetables", Icon: Carrot },
  { value: "milk", label: "Dairy", Icon: Milk },
  { value: "wheat", label: "Grains", Icon: Wheat },
  { value: "coffee", label: "Beverages", Icon: Coffee },
  { value: "fish", label: "Fish & Meat", Icon: Fish },
];

const emptyForm: CategoryForm = {
  name: "",
  description: "",
  icon: "apple",
};

const initialSummary: Summary = {
  totalCategories: 0,
  activeCategories: 0,
  totalProducts: 0,
  emptyCategories: 0,
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [summary, setSummary] = useState<Summary>(initialSummary);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(
    null
  );

  // Delete Confirmation Dialog
  const [categoryToDelete, setCategoryToDelete] =
    useState<Category | null>(null);

  // Fetch Categories
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch(`${API_URL}/api/admin/categories`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch categories.");
      }

      setCategories(data.categories || []);
      setSummary(data.summary || initialSummary);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while fetching categories.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => deferInEffect(() => {
    void fetchCategories();
  }), [fetchCategories]);

  // Filter Categories
  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        category.name.toLowerCase().includes(searchTerm) ||
        category.id.toLowerCase().includes(searchTerm) ||
        category.description.toLowerCase().includes(searchTerm);

      const matchesFilter =
        filter === "All" || category.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [categories, search, filter]);

  // Summary Cards
  const summaryCards = [
    {
      title: "Total Categories",
      value: summary.totalCategories.toLocaleString(),
      subtitle: "Across all stores",
      icon: Tags,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Active Categories",
      value: summary.activeCategories.toLocaleString(),
      subtitle: "Currently available",
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Total Products",
      value: summary.totalProducts.toLocaleString(),
      subtitle: "Across all categories",
      icon: Package,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Empty Categories",
      value: summary.emptyCategories.toLocaleString(),
      subtitle: "No products assigned",
      icon: FolderOpen,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  // Modal
  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingId(category.id);

    setForm({
      name: category.name,
      description: category.description,
      icon: category.icon || "apple",
    });

    setError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  // Create / Update Category
  const saveCategory = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const isEditing = Boolean(editingId);

      const url = isEditing
        ? `${API_URL}/api/admin/categories/${editingId}`
        : `${API_URL}/api/admin/categories`;

      const response = await apiFetch(url, {
        method: isEditing ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
          icon: form.icon,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save category.");
      }

      setIsModalOpen(false);
      setEditingId(null);
      setForm(emptyForm);

      showToast.success(
        isEditing ? "Category updated" : "Category created",
        isEditing
          ? "Category updated successfully."
          : "New category created successfully."
      );

      await fetchCategories();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save category.";

      setError(message);
      showToast.error("Operation failed", message);
    } finally {
      setSaving(false);
    }
  };

  // Open Delete Dialog
  const openDeleteDialog = (category: Category) => {
    setCategoryToDelete(category);
  };

  // Close Delete Dialog
  const closeDeleteDialog = () => {
    if (deletingId) return;

    setCategoryToDelete(null);
  };

  // Confirm Delete Category
  const confirmDeleteCategory = async () => {
    if (!categoryToDelete) return;

    const category = categoryToDelete;

    try {
      setDeletingId(category.id);

      const response = await apiFetch(
        `${API_URL}/api/admin/categories/${category.id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete category.");
      }

      setCategoryToDelete(null);

      showToast.success(
        "Category deleted",
        `${category.name} has been deleted successfully.`
      );

      await fetchCategories();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete category.";

      showToast.error("Delete failed", message);
    } finally {
      setDeletingId(null);
    }
  };

  // Toggle Category Status
  const toggleStatus = async (category: Category) => {
    const newStatus =
      category.status === "Active" ? "Inactive" : "Active";

    try {
      setUpdatingStatusId(category.id);

      const response = await apiFetch(
        `${API_URL}/api/admin/categories/${category.id}/status`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update category status.");
      }

      showToast.success(
        "Status updated",
        `${category.name} is now ${newStatus.toLowerCase()}.`
      );

      await fetchCategories();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update category status.";

      showToast.error("Status update failed", message);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Category Icon
  const getIcon = (icon: string) => {
    const selected = categoryIcons.find((item) => item.value === icon);
    return selected?.Icon || Tags;
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-green-700">Categories</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Category Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Organize grocery products into categories and manage their
            availability.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
        >
          <Plus size={18} />
          Add New Category
        </button>
      </div>

      {/* Fetch Error */}
      {error && !isModalOpen && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p className="flex-1">{error}</p>

          <button
            onClick={() => setError("")}
            className="text-red-500 hover:text-red-700"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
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

              <h2 className="mt-1 text-2xl font-bold text-gray-900">
                {loading ? "..." : card.value}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {card.subtitle}
              </p>
            </div>
          );
        })}
      </section>

      {/* Category Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Categories
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage and organize your grocery categories.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 sm:w-64"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-green-600 sm:w-40"
              >
                <option value="All">All Categories</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button
              onClick={fetchCategories}
              disabled={loading}
              title="Refresh Categories"
              className="flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50/80">
              <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Description</th>
                <th className="px-5 py-4">Products</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-20 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <Loader2
                        size={30}
                        className="animate-spin text-green-700"
                      />

                      <p className="mt-3 text-sm text-gray-500">
                        Loading categories...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : filteredCategories.length > 0 ? (
                filteredCategories.map((category) => {
                  const Icon = getIcon(category.icon);

                  return (
                    <tr
                      key={category.id}
                      className="transition hover:bg-gray-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                            <Icon size={21} />
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {category.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              CAT-{category.id.slice(-6).toUpperCase()}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500">
                        {category.description || "No description"}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
                          <Package size={16} className="text-gray-400" />
                          {category.products}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => toggleStatus(category)}
                          disabled={updatingStatusId === category.id}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            category.status === "Active"
                              ? "bg-green-50 text-green-700 hover:bg-green-100"
                              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                          }`}
                        >
                          {updatingStatusId === category.id ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          )}

                          {category.status}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(category)}
                            title="Edit Category"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-green-50 hover:text-green-700"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            onClick={() => openDeleteDialog(category)}
                            disabled={deletingId === category.id}
                            title="Delete Category"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            {deletingId === category.id ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>

                          <button
                            title="More Options"
                            onClick={() => openEditModal(category)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100"
                          >
                            <MoreHorizontal size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5}>
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                      <Tags size={35} className="text-gray-300" />

                      <h3 className="mt-3 font-semibold text-gray-800">
                        No categories found
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Try changing your search or filter.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            Showing {filteredCategories.length} of {categories.length}{" "}
            categories
          </p>

          <button
            onClick={() => {
              setSearch("");
              setFilter("All");
            }}
            className="text-sm font-semibold text-green-700 hover:text-green-800"
          >
            Reset Filters
          </button>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingId ? "Edit Category" : "Add New Category"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter category information below.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveCategory} className="space-y-5 p-5">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Category Name
                </label>

                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="e.g. Fresh Fruits"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Write a short category description..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-green-600"
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-medium text-gray-700">
                  Choose Category Icon
                </label>

                <div className="grid grid-cols-3 gap-3">
                  {categoryIcons.map(({ value, label, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setForm({ ...form, icon: value })}
                      className={`flex flex-col items-center gap-2 rounded-xl border p-3 transition ${
                        form.icon === value
                          ? "border-green-600 bg-green-50 text-green-700"
                          : "border-gray-200 text-gray-500 hover:border-green-300"
                      }`}
                    >
                      <Icon size={22} />
                      <span className="text-xs font-medium">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {categoryToDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[3px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              closeDeleteDialog();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            className="w-full max-w-[420px] overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertTriangle size={25} />
              </div>

              <h2
                id="delete-dialog-title"
                className="mt-4 text-lg font-bold text-gray-900"
              >
                Delete Category?
              </h2>

              <p
                id="delete-dialog-description"
                className="mt-2 text-sm leading-6 text-gray-500"
              >
                Are you sure you want to delete{" "}
                <span className="font-semibold text-gray-800">
                  {categoryToDelete.name}
                </span>
                ? This action cannot be undone.
              </p>

              {categoryToDelete.products > 0 && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <p>
                    This category currently has {categoryToDelete.products}{" "}
                    products assigned. The server may prevent deletion if
                    products are still associated with it.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 bg-gray-50/70 p-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeDeleteDialog}
                disabled={deletingId !== null}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteCategory}
                disabled={deletingId !== null}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Yes, Delete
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

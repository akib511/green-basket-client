"use client";

import { useMemo, useState } from "react";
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
} from "lucide-react";

type Category = {
  id: string;
  name: string;
  description: string;
  products: number;
  status: "Active" | "Inactive";
  icon: string;
};

const initialCategories: Category[] = [
  {
    id: "CAT-001",
    name: "Fruits",
    description: "Fresh and seasonal fruits",
    products: 145,
    status: "Active",
    icon: "apple",
  },
  {
    id: "CAT-002",
    name: "Vegetables",
    description: "Fresh vegetables and leafy greens",
    products: 210,
    status: "Active",
    icon: "carrot",
  },
  {
    id: "CAT-003",
    name: "Dairy & Eggs",
    description: "Milk, cheese, butter and eggs",
    products: 86,
    status: "Active",
    icon: "milk",
  },
  {
    id: "CAT-004",
    name: "Rice & Grains",
    description: "Rice, flour and other grains",
    products: 0,
    status: "Inactive",
    icon: "wheat",
  },
  {
    id: "CAT-005",
    name: "Beverages",
    description: "Juices, drinks and refreshments",
    products: 75,
    status: "Active",
    icon: "coffee",
  },
  {
    id: "CAT-006",
    name: "Fish & Meat",
    description: "Fresh fish, chicken and meat",
    products: 92,
    status: "Active",
    icon: "fish",
  },
];

const summaryCards = [
  {
    title: "Total Categories",
    value: "24",
    subtitle: "Across all stores",
    icon: Tags,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Active Categories",
    value: "20",
    subtitle: "Currently available",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Total Products",
    value: "2,450",
    subtitle: "Across all categories",
    icon: Package,
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Empty Categories",
    value: "4",
    subtitle: "No products assigned",
    icon: FolderOpen,
    color: "bg-amber-50 text-amber-600",
  },
];

const categoryIcons = [
  { value: "apple", label: "Fruits", Icon: Apple },
  { value: "carrot", label: "Vegetables", Icon: Carrot },
  { value: "milk", label: "Dairy", Icon: Milk },
  { value: "wheat", label: "Grains", Icon: Wheat },
  { value: "coffee", label: "Beverages", Icon: Coffee },
  { value: "fish", label: "Fish & Meat", Icon: Fish },
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState(initialCategories);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    icon: "apple",
  });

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

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      name: "",
      description: "",
      icon: "apple",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingId(category.id);
    setForm({
      name: category.name,
      description: category.description,
      icon: category.icon,
    });
    setIsModalOpen(true);
  };

  const saveCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.name.trim()) return;

    if (editingId) {
      setCategories((previous) =>
        previous.map((category) =>
          category.id === editingId
            ? {
                ...category,
                name: form.name.trim(),
                description: form.description.trim(),
                icon: form.icon,
              }
            : category
        )
      );
    } else {
      const newCategory: Category = {
        id: `CAT-${String(categories.length + 1).padStart(3, "0")}`,
        name: form.name.trim(),
        description: form.description.trim(),
        products: 0,
        status: "Active",
        icon: form.icon,
      };

      setCategories((previous) => [...previous, newCategory]);
    }

    setIsModalOpen(false);
  };

  const deleteCategory = (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    setCategories((previous) =>
      previous.filter((category) => category.id !== id)
    );
  };

  const toggleStatus = (id: string) => {
    setCategories((previous) =>
      previous.map((category) =>
        category.id === id
          ? {
              ...category,
              status:
                category.status === "Active" ? "Inactive" : "Active",
            }
          : category
      )
    );
  };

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

              <h2 className="mt-1 text-2xl font-bold text-gray-900">
                {card.value}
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
              {filteredCategories.map((category) => {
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
                            {category.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500">
                      {category.description}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Package size={16} className="text-gray-400" />
                        {category.products}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => toggleStatus(category.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          category.status === "Active"
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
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
                          onClick={() => deleteCategory(category.id)}
                          title="Delete Category"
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
                );
              })}
            </tbody>
          </table>

          {filteredCategories.length === 0 && (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <Tags size={35} className="text-gray-300" />

              <h3 className="mt-3 font-semibold text-gray-800">
                No categories found
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filter.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            Showing {filteredCategories.length} of {categories.length} categories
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

      <p className="text-xs text-gray-400">
        Demo data is currently being used. Category information will be
        connected to MongoDB during backend integration.
      </p>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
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
                onClick={() => setIsModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveCategory} className="space-y-5 p-5">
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
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
                >
                  <Save size={16} />
                  {editingId ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
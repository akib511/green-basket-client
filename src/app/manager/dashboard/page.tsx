"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";
import {
  fetchManagerDashboardStats,
  type ManagerDashboardStats,
} from "@/lib/api";
import {
  Store,
  Package,
  Plus,
  ShoppingBag,
  CheckCircle2,
  CircleAlert,
  Boxes,
  Clock3,
  ArrowUpRight,
  ArrowRight,
  ChartNoAxesCombined,
  RefreshCw,
  MapPin,
  Phone,
  Image as ImageIcon,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface StoreInfo {
  id?: string;
  name: string;
  description: string;
  logoURL: string;
  address: string;
  contactNumber: string;
  category: string;
  status: string;
  registrationStatus: string;
  rejectionReason: string;
}

const initialStoreForm = {
  name: "",
  description: "",
  logoURL: "",
  address: "",
  contactNumber: "",
  category: "",
};

const categories = [
  "Fruits & Vegetables",
  "Dairy & Eggs",
  "Meat & Fish",
  "Grocery & Essentials",
  "Snacks & Beverages",
  "Bakery",
  "Other",
];

const metrics = [
  {
    title: "Total Products",
    key: "total",
    description: "Products in your store",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Available Products",
    key: "available",
    description: "Currently available",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Low Stock",
    key: "lowStock",
    description: "Need restocking (1–10)",
    icon: CircleAlert,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Out of Stock",
    key: "outOfStock",
    description: "Currently unavailable",
    icon: Boxes,
    color: "bg-red-50 text-red-600",
  },
] as const;

const orderMetrics = [
  {
    title: "Total Orders",
    icon: ShoppingBag,
    color: "text-blue-600 bg-blue-50",
  },
  {
    title: "Pending Orders",
    icon: Clock3,
    color: "text-amber-600 bg-amber-50",
  },
  {
    title: "Completed Orders",
    icon: CheckCircle2,
    color: "text-green-600 bg-green-50",
  },
];

export default function ManagerDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [store, setStore] = useState<StoreInfo | null>(null);
  const [dashboardStats, setDashboardStats] =
    useState<ManagerDashboardStats | null>(null);

  const [formData, setFormData] = useState(initialStoreForm);

  const [isLoadingStore, setIsLoadingStore] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [storeError, setStoreError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  const role = normalizeRole(
    (session?.user as { role?: string } | undefined)?.role
  );

  const isApproved =
    store?.status === "active" &&
    (store?.registrationStatus === "approved" || !store?.registrationStatus);

  const isPendingApproval =
    store?.registrationStatus === "pending";

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (role !== "manager") {
      router.replace(getDashboardPathForRole(role));
    }
  }, [isPending, session, role, router]);

  // Load manager store information
  useEffect(() => {
    if (!session?.user || role !== "manager") return;

    let isMounted = true;

    const loadStore = async () => {
      setIsLoadingStore(true);
      setStoreError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/manager/store`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load store information."
          );
        }

        if (!isMounted) return;

        const storeData = result.data?.store as StoreInfo | null;

        setStore(storeData);

        if (storeData) {
          setFormData({
            name: storeData.name || "",
            description: storeData.description || "",
            logoURL: storeData.logoURL || "",
            address: storeData.address || "",
            contactNumber: storeData.contactNumber || "",
            category: storeData.category || "",
          });
        }
      } catch (error) {
        if (!isMounted) return;

        setStoreError(
          error instanceof Error
            ? error.message
            : "Failed to load store information."
        );
      } finally {
        if (isMounted) {
          setIsLoadingStore(false);
        }
      }
    };

    loadStore();

    return () => {
      isMounted = false;
    };
  }, [session?.user, role]);

  // Load dashboard statistics only after store approval
  useEffect(() => {
    if (!isApproved) return;

    let isMounted = true;

    const loadStats = async () => {
      setIsLoadingStats(true);
      setStatsError("");

      const result = await fetchManagerDashboardStats();

      if (!isMounted) return;

      if (result.success && result.data) {
        setDashboardStats(result.data);
      } else {
        setStatsError(
          result.message || "Failed to load product statistics."
        );
      }

      setIsLoadingStats(false);
    };

    loadStats();

    return () => {
      isMounted = false;
    };
  }, [isApproved]);

  const handleInputChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Submit store registration
  const handleStoreSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSubmitError("");
    setSubmitSuccess("");

    if (
      !formData.name.trim() ||
      !formData.description.trim() ||
      !formData.address.trim() ||
      !formData.contactNumber.trim() ||
      !formData.category
    ) {
      setSubmitError("Please complete all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/manager/store`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            description: formData.description.trim(),
            logoURL: formData.logoURL.trim(),
            address: formData.address.trim(),
            contactNumber: formData.contactNumber.trim(),
            category: formData.category,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Store registration failed."
        );
      }

      setStore((previous) => ({
        id: previous?.id,
        ...formData,
        status: "pending",
        registrationStatus: "pending",
        rejectionReason: "",
      }));

      setSubmitSuccess(
        "Your store registration has been submitted successfully!"
      );
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isPending || !session?.user || role !== "manager") {
    return (
      <div className="flex min-h-[calc(100vh-76px)] items-center justify-center">
        <div className="text-sm font-medium text-gray-500">
          Loading your dashboard...
        </div>
      </div>
    );
  }

  const user = session.user as { name?: string | null };

  // Loading store information
  if (isLoadingStore) {
    return (
      <div className="flex min-h-[calc(100vh-76px)] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-gray-500">
          <Loader2 size={20} className="animate-spin text-green-700" />
          Loading your store information...
        </div>
      </div>
    );
  }

  if (storeError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto text-red-600" size={32} />
          <h2 className="mt-4 text-lg font-bold text-red-800">
            Unable to Load Store
          </h2>
          <p className="mt-2 text-sm text-red-700">{storeError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-green-800"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Store registration and approval screen
  if (!isApproved) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-7 lg:px-9">
        <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-green-800 via-green-700 to-green-600 p-7 text-white shadow-lg shadow-green-900/10 sm:p-9">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-green-50">
            <Store size={14} />
            GreenBasket Store Registration
          </div>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Welcome, {user.name?.split(" ")[0] || "Manager"}!
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-green-100">
            Set up your grocery store and start selling on GreenBasket.
            Store registration is completely free. Your store will be
            available after admin approval.
          </p>
        </section>

        {isPendingApproval ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-7 sm:p-9">
            <div className="flex flex-col items-center text-center">
              <div className="rounded-2xl bg-amber-100 p-4 text-amber-700">
                <Clock3 size={35} />
              </div>

              <h2 className="mt-5 text-xl font-extrabold text-gray-900">
                Registration Under Review
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-gray-600">
                Your store registration has been submitted successfully.
                Our admin team will review your information. You will be
                able to manage products after approval.
              </p>

              <span className="mt-5 rounded-full bg-amber-100 px-5 py-2 text-xs font-bold uppercase tracking-wide text-amber-800">
                Pending Approval
              </span>

              <div className="mt-7 w-full max-w-md rounded-xl border border-amber-200 bg-white p-5 text-left">
                <p className="text-xs font-semibold text-gray-400">
                  STORE NAME
                </p>
                <p className="mt-1 font-bold text-gray-900">
                  {store?.name}
                </p>

                <p className="mt-4 text-xs font-semibold text-gray-400">
                  BUSINESS CATEGORY
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-700">
                  {store?.category}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            {store?.registrationStatus === "rejected" && (
              <div className="mb-7 rounded-xl border border-red-200 bg-red-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-red-800">
                  <AlertCircle size={18} />
                  Store Registration Rejected
                </div>

                <p className="mt-2 text-sm leading-6 text-red-700">
                  {store.rejectionReason ||
                    "Your store registration was rejected. Please update your information and submit again."}
                </p>

                <p className="mt-3 text-xs font-medium text-red-600">
                  Update the information below and resubmit your
                  registration.
                </p>
              </div>
            )}

            <div className="mb-7">
              <h2 className="text-xl font-extrabold text-gray-900">
                Register Your Store
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Fill in your business information to register your store.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">
                <CheckCircle2 size={15} />
                100% Free Store Registration
              </div>
            </div>

            <form onSubmit={handleStoreSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Store Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Store
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your store name"
                      required
                      maxLength={100}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="category"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Business Category{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  >
                    <option value="">Select business category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Store Description{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <FileText
                      size={18}
                      className="absolute left-3 top-4 text-gray-400"
                    />
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe your grocery store and the products you offer..."
                      required
                      rows={4}
                      maxLength={1000}
                      className="w-full resize-none rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="logoURL"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Store Logo URL{" "}
                    <span className="text-xs font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>
                  <div className="relative">
                    <ImageIcon
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="logoURL"
                      name="logoURL"
                      type="url"
                      value={formData.logoURL}
                      onChange={handleInputChange}
                      placeholder="https://example.com/store-logo.png"
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Store Address{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter your complete store address"
                      required
                      maxLength={300}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="contactNumber"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Contact Number{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="contactNumber"
                      name="contactNumber"
                      type="tel"
                      value={formData.contactNumber}
                      onChange={handleInputChange}
                      placeholder="01XXXXXXXXX"
                      required
                      maxLength={20}
                      className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>
              </div>

              {submitError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {submitError}
                </div>
              )}

              {submitSuccess && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                  {submitSuccess}
                </div>
              )}

              <div className="flex flex-col justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
                <p className="max-w-md text-xs leading-5 text-gray-400">
                  Your store will be reviewed by the GreenBasket admin.
                  You can manage products after your store is approved.
                </p>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-7 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={18} />
                      Submit Store Registration
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // Approved manager dashboard
  return (
    <div className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 lg:px-9">
      <section className="mb-8 flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-green-800 via-green-700 to-green-600 p-6 text-white shadow-lg shadow-green-900/10 sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-green-50">
            <span className="h-1.5 w-1.5 rounded-full bg-green-300" />
            Store Management Portal
          </div>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Welcome back, {user.name?.split(" ")[0] || "Manager"}!
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-green-100">
            Here's what's happening with your store today. Keep track of
            products, orders and store performance.
          </p>
        </div>

        <Link
          href="/manager/products/add"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-green-800 shadow-sm transition hover:bg-green-50"
        >
          <Plus size={18} />
          Add New Product
        </Link>
      </section>

      <section className="mb-9">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">
              Products Overview
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Monitor your store inventory
            </p>
          </div>

          <Link
            href="/manager/products"
            className="flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-900"
          >
            View Products <ArrowUpRight size={15} />
          </Link>
        </div>

        {statsError && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{statsError}</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex shrink-0 items-center gap-1 font-bold"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            const value = dashboardStats?.products[metric.key];

            return (
              <div
                key={metric.title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${metric.color}`}>
                    <Icon size={21} />
                  </div>
                  <ArrowUpRight size={17} className="text-gray-300" />
                </div>

                <p className="mt-5 text-2xl font-extrabold text-gray-900">
                  {isLoadingStats ? (
                    <span className="text-gray-300">...</span>
                  ) : (
                    value ?? "-"
                  )}
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-700">
                  {metric.title}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {metric.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-9">
        <div className="mb-5">
          <h2 className="text-lg font-extrabold text-gray-900">
            Orders Overview
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Track your customer orders
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {orderMetrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <div
                key={metric.title}
                className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className={`rounded-xl p-3 ${metric.color}`}>
                  <Icon size={23} />
                </div>

                <div>
                  <p className="text-2xl font-extrabold text-gray-400">—</p>
                  <p className="mt-1 text-sm font-semibold text-gray-500">
                    {metric.title}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    Orders API not connected
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-9 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-gray-900">
                Sales Overview
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Your store revenue performance
              </p>
            </div>

            <select
              disabled
              aria-label="Sales period"
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-500 outline-none"
            >
              <option>Last 7 Days</option>
            </select>
          </div>

          <div className="mt-8 flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/70 text-center">
            <div className="mb-3 rounded-xl bg-green-50 p-3 text-green-700">
              <ChartNoAxesCombined size={26} />
            </div>
            <p className="text-sm font-bold text-gray-700">
              Sales Analytics
            </p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-gray-400">
              Sales analytics will be available after the Orders and
              Payment APIs are connected.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-gray-900">
              My Store
            </h2>
            <Store size={20} className="text-green-700" />
          </div>

          <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">
            <Store size={27} />
          </div>

          <h3 className="mt-4 text-lg font-bold text-gray-900">
            {store?.name || "My Store"}
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Your approved grocery store
          </p>

          <div className="mt-5 border-t border-gray-100 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Store Status</span>
              <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-bold capitalize text-green-700">
                {store?.status}
              </span>
            </div>
          </div>

          <Link
            href="/manager/store"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-green-800"
          >
            Manage My Store <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">
              Recent Orders
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Latest orders from your store
            </p>
          </div>

          <Link
            href="/manager/orders"
            className="flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-900"
          >
            View All Orders <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="mt-6 flex min-h-[190px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/70 px-4 text-center">
          <div className="mb-3 rounded-xl bg-white p-3 text-gray-400 shadow-sm">
            <ShoppingBag size={25} />
          </div>

          <p className="text-sm font-bold text-gray-700">
            Recent orders will appear here
          </p>

          <p className="mt-1 max-w-sm text-xs leading-5 text-gray-400">
            Recent orders will appear after the Orders API is implemented.
          </p>
        </div>
      </section>
    </div>
  );
}
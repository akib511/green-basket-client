"use client";

import { useEffect, useState } from "react";
import {
  Store,
  Loader2,
  Clock3,
  CheckCircle2,
  XCircle,
  MapPin,
  Phone,
  Tag,
  ShieldCheck,
  Image as ImageIcon,
} from "lucide-react";

type StoreInfo = {
  id: string;
  name: string;
  description: string;
  logoURL: string;
  address: string;
  contactNumber: string;
  category: string;
  status: string;
  registrationStatus?: string;
  rejectionReason?: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const categories = [
  "Grocery",
  "Vegetables & Fruits",
  "Meat & Fish",
  "Dairy & Bakery",
  "Organic Store",
  "Supermarket",
  "Household Essentials",
  "Other",
];

export default function ManagerStorePage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    logoURL: "",
    address: "",
    contactNumber: "",
    category: "",
  });

  const loadStore = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`${API_BASE_URL}/api/manager/store`, {
        credentials: "include",
        cache: "no-store",
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Failed to load store");
      }

      const s = result.data?.store || null;

      setStore(s);
      setEditing(false);

      if (s) {
        setForm({
          name: s.name || "",
          description: s.description || "",
          logoURL: s.logoURL || "",
          address: s.address || "",
          contactNumber: s.contactNumber || "",
          category: s.category || "",
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load store");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStore();
  }, []);

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.address.trim() ||
      !form.contactNumber.trim() ||
      !form.category.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      setSubmitting(true);

      const isUpdate =
        !!store &&
        store.status === "active" &&
        (store.registrationStatus || "approved") === "approved";

      const res = await fetch(`${API_BASE_URL}/api/manager/store`, {
        method: isUpdate ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(
          result.message ||
            (isUpdate
              ? "Failed to update store"
              : "Failed to submit store application"),
        );
      }

      setSuccess(
        result.message ||
          (isUpdate
            ? "Store details updated."
            : "Store application submitted."),
      );

      await loadStore();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  const status = store?.status || (store ? "pending" : "none");

  const registrationStatus =
    store?.registrationStatus ||
    (status === "active"
      ? "approved"
      : status === "pending"
        ? "pending"
        : "pending");

  const isPending =
    status === "pending" || registrationStatus === "pending";

  const isApproved =
    status === "active" &&
    (registrationStatus === "approved" || !store?.registrationStatus);

  const isRejected =
    status === "rejected" ||
    status === "suspended" ||
    registrationStatus === "rejected";

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-green-700">
            Store
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-gray-900">
            My Store
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Apply for your store and track approval status. Once admin approves,
            you can manage products and orders.
          </p>
        </div>

        {store && (
          <div
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
              isApproved
                ? "bg-green-50 text-green-700 ring-1 ring-green-200"
                : isPending
                  ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                  : "bg-red-50 text-red-600 ring-1 ring-red-200"
            }`}
          >
            {isApproved ? (
              <CheckCircle2 size={15} />
            ) : isPending ? (
              <Clock3 size={15} />
            ) : (
              <XCircle size={15} />
            )}

            {isApproved
              ? "Approved"
              : isPending
                ? "Pending Approval"
                : "Action Needed"}
          </div>
        )}
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-gray-100 bg-white shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-green-700" />
        </div>
      ) : isPending && store ? (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Clock3 size={28} />
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-amber-600">
                  Application Submitted
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
                  Your store is pending approval
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-7 text-gray-500">
                  Your store application has been submitted successfully. An
                  admin will review it. Until approval, store management
                  features (like adding products) will remain locked.
                </p>
              </div>
            </div>

            <StoreLogo
              logoURL={store.logoURL}
              storeName={store.name}
            />

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <InfoRow icon={Store} label="Store Name" value={store.name} />
              <InfoRow icon={Tag} label="Category" value={store.category} />
              <InfoRow icon={Phone} label="Contact" value={store.contactNumber} />
              <InfoRow icon={MapPin} label="Address" value={store.address} />
            </div>

            <div className="mt-5 rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                Description
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {store.description || "—"}
              </p>
            </div>

            <p className="mt-6 text-xs text-gray-400">
              You can leave this page or close the browser. Your pending status
              will remain saved.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-gradient-to-b from-green-50 to-white p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-green-700 shadow-sm ring-1 ring-green-100">
              <ShieldCheck size={24} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-gray-900">
              What happens next?
            </h3>

            <ul className="mt-4 space-y-4 text-sm text-gray-600">
              <li className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-700 text-[11px] font-bold text-white">
                  1
                </span>
                <span>Admin reviews your store details.</span>
              </li>

              <li className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-[11px] font-bold text-green-700">
                  2
                </span>
                <span>After approval, your store becomes active.</span>
              </li>

              <li className="flex gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-[11px] font-bold text-green-700">
                  3
                </span>
                <span>You can add products and manage orders.</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={loadStore}
              className="mt-8 w-full rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-green-800 transition hover:bg-green-50"
            >
              Refresh Status
            </button>
          </div>
        </div>
      ) : isApproved && store ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                  <CheckCircle2 size={28} />
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-green-700">
                    Store Approved
                  </p>

                  <h2 className="mt-2 text-2xl font-extrabold text-gray-900">
                    {store.name}
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-gray-500">
                    Your store is active. You can update your store details
                    anytime.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditing((v) => !v);
                  setError("");
                  setSuccess("");
                }}
                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                {editing ? "Cancel Edit" : "Edit Store Details"}
              </button>
            </div>

            <StoreLogo
              logoURL={store.logoURL}
              storeName={store.name}
            />

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <InfoRow icon={Tag} label="Category" value={store.category} />
              <InfoRow icon={Phone} label="Contact" value={store.contactNumber} />
              <InfoRow icon={MapPin} label="Address" value={store.address} />
            </div>

            <div className="mt-5 rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                Description
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {store.description || "—"}
              </p>
            </div>
          </div>

          {editing && (
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-900">
                  Update Store Details
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Change your store name, image/logo URL, contact, address,
                  category, or description.
                </p>
              </div>

              <form onSubmit={submit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Store Name *">
                    <input
                      name="name"
                      value={form.name}
                      onChange={onChange}
                      placeholder="e.g. Green Fresh Mart"
                      className="input"
                    />
                  </Field>

                  <Field label="Category *">
                    <select
                      name="category"
                      value={form.category}
                      onChange={onChange}
                      className="input"
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field label="Store Description *">
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={onChange}
                    rows={4}
                    placeholder="Describe what your store sells..."
                    className="input resize-none"
                  />
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Contact Number *">
                    <input
                      name="contactNumber"
                      value={form.contactNumber}
                      onChange={onChange}
                      placeholder="01XXXXXXXXX"
                      className="input"
                    />
                  </Field>

                  <Field label="Logo / Image URL (optional)">
                    <input
                      name="logoURL"
                      value={form.logoURL}
                      onChange={onChange}
                      placeholder="https://..."
                      className="input"
                    />
                  </Field>
                </div>

                <Field label="Store Address *">
                  <input
                    name="address"
                    value={form.address}
                    onChange={onChange}
                    placeholder="Shop address, city"
                    className="input"
                  />
                </Field>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-800 disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Store size={17} />
                    )}
                    {submitting ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);

                      setForm({
                        name: store.name || "",
                        description: store.description || "",
                        logoURL: store.logoURL || "",
                        address: store.address || "",
                        contactNumber: store.contactNumber || "",
                        category: store.category || "",
                      });
                    }}
                    className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                <Store size={24} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {isRejected
                    ? "Resubmit Store Application"
                    : "Apply for a Store"}
                </h2>

                <p className="text-sm text-gray-500">
                  {isRejected
                    ? "Update your details and submit again for admin review."
                    : "Submit your store details for admin approval."}
                </p>
              </div>
            </div>

            {isRejected && store?.rejectionReason && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                <span className="font-semibold">Previous issue: </span>
                {store.rejectionReason}
              </div>
            )}

            <form onSubmit={submit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Store Name *">
                  <input
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    placeholder="e.g. Green Fresh Mart"
                    className="input"
                  />
                </Field>

                <Field label="Category *">
                  <select
                    name="category"
                    value={form.category}
                    onChange={onChange}
                    className="input"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Store Description *">
                <textarea
                  name="description"
                  value={form.description}
                  onChange={onChange}
                  rows={4}
                  placeholder="Describe what your store sells..."
                  className="input resize-none"
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Contact Number *">
                  <input
                    name="contactNumber"
                    value={form.contactNumber}
                    onChange={onChange}
                    placeholder="01XXXXXXXXX"
                    className="input"
                  />
                </Field>

                <Field label="Logo URL (optional)">
                  <input
                    name="logoURL"
                    value={form.logoURL}
                    onChange={onChange}
                    placeholder="https://..."
                    className="input"
                  />
                </Field>
              </div>

              <Field label="Store Address *">
                <input
                  name="address"
                  value={form.address}
                  onChange={onChange}
                  placeholder="Shop address, city"
                  className="input"
                />
              </Field>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-800 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Store size={17} />
                )}

                {submitting
                  ? "Submitting..."
                  : isRejected
                    ? "Resubmit for Approval"
                    : "Submit for Approval"}
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-[#F7FAF7] p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900">
              Before you apply
            </h3>

            <div className="mt-5 space-y-4 text-sm text-gray-600">
              <p className="flex gap-3">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-700" />
                Provide real store name, contact number, and address.
              </p>

              <p className="flex gap-3">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-700" />
                After submit, status will show as{" "}
                <span className="font-semibold text-amber-700">Pending</span>.
              </p>

              <p className="flex gap-3">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-700" />
                Admin approval is required before adding products.
              </p>

              <p className="flex gap-3">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green-700" />
                Your pending status stays saved even if you leave or reload.
              </p>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid #e5e7eb;
          background: #fff;
          padding: 0.8rem 0.95rem;
          font-size: 0.875rem;
          outline: none;
          transition: all 0.15s ease;
        }

        .input:focus {
          border-color: #15803d;
          box-shadow: 0 0 0 4px rgba(21, 128, 61, 0.08);
        }
      `}</style>
    </div>
  );
}

function StoreLogo({
  logoURL,
  storeName,
}: {
  logoURL?: string;
  storeName: string;
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
      <div className="mb-3 flex items-center gap-2 text-gray-400">
        <ImageIcon size={15} />
        <span className="text-[11px] font-bold uppercase tracking-wide">
          Store Logo
        </span>
      </div>

      {logoURL && !imageError ? (
        <img
          src={logoURL}
          alt={`${storeName} logo`}
          onError={() => setImageError(true)}
          className="h-32 w-32 rounded-xl border border-gray-200 bg-white object-contain p-2"
        />
      ) : (
        <div className="flex h-32 w-32 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white text-green-700">
          <Store size={42} />
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </span>
      {children}
    </label>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
      <div className="flex items-center gap-2 text-gray-400">
        <Icon size={15} />
        <span className="text-[11px] font-bold uppercase tracking-wide">
          {label}
        </span>
      </div>

      <p className="mt-2 break-words text-sm font-semibold text-gray-800">
        {value || "—"}
      </p>
    </div>
  );
}

"use client";

import { apiFetch } from "@/lib/api-fetch";

import {
  useState,
  type FormEvent,
  type ChangeEvent,
  Suspense,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  LockKeyhole,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/auth-utils";
import { showToast } from "@/lib/toast";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { data: session } = authClient.useSession();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cancelled = searchParams.get("payment") === "cancelled";
  const role = normalizeRole((session?.user as { role?: string } | undefined)?.role);
  const isManager = role === "manager";
  const isAdmin = role === "admin";
  const isBlocked = isManager || isAdmin;
  const productId = searchParams.get("productId");
  const qtyParam = Number(searchParams.get("qty") || "1");
  const quantity =
    Number.isInteger(qtyParam) && qtyParam > 0 ? qtyParam : 1;

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    area: "",
    note: "",
  });

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCheckout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (isBlocked) {
      const message = "Admins and store managers cannot buy products.";
      setError(message);
      showToast.error("Checkout unavailable", message);
      return;
    }

    if (
      !formData.name.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.area.trim()
    ) {
      const message = "Please complete all required delivery information.";
      setError(message);
      showToast.warning("Missing delivery details", message);
      return;
    }

    try {
      setLoading(true);

      const response = await apiFetch(
        `${API_URL}/api/payments/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            deliveryInfo: {
              name: formData.name.trim(),
              phone: formData.phone.trim(),
              address: formData.address.trim(),
              city: formData.city.trim(),
              area: formData.area.trim(),
              instructions: formData.note.trim(),
            },
            // Buy Now checks out only this product; cart checkout sends no items.
            ...(productId
              ? { items: [{ productId, quantity }] }
              : {}),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to start payment."
        );
      }

      // Backend returns checkoutUrl inside result.data
      const checkoutUrl =
        result.data?.checkoutUrl || result.checkoutUrl;

      if (!checkoutUrl) {
        console.error("Stripe response:", result);
        throw new Error("Stripe checkout URL was not returned.");
      }

      showToast.info("Redirecting to payment", "Secure Stripe checkout is opening.");
      window.location.href = checkoutUrl;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setError(message);
      showToast.error("Checkout failed", message);

      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F4F7F1] px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href={productId ? `/shop/${productId}` : "/cart"}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#315C37] hover:text-[#173D23]"
        >
          <ArrowLeft size={17} />
          {productId ? "Back to Product" : "Back to Cart"}
        </Link>

        <div className="mb-8">
          <span className="text-sm font-bold uppercase tracking-widest text-[#5B8C50]">
            GreenBasket Checkout
          </span>

          <h1 className="mt-2 text-3xl font-black text-[#173D23] sm:text-4xl">
            Delivery Information
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Enter your delivery details before proceeding to secure payment.
          </p>
        </div>

        {cancelled && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />

            <div>
              <p className="font-bold">Payment was cancelled.</p>
              <p className="mt-1">
                Your payment was not completed. You can try again whenever
                you are ready.
              </p>
            </div>
          </div>
        )}

        {isBlocked && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Purchasing is not available for {isAdmin ? "admins" : "managers"}.</p>
              <p className="mt-1">
                {isAdmin ? "Administrators" : "Store managers"} can browse products, but cannot add
                items to cart or buy products.
              </p>
            </div>
          </div>
        )}

        {productId && !isBlocked && (
          <div className="mb-6 rounded-xl border border-[#D7E8D0] bg-[#F2F9EF] p-4 text-sm text-[#315C37]">
            <p className="font-bold">Buying this product directly</p>
            <p className="mt-1">
              Quantity: {quantity}. Your cart will not be changed by this
              purchase.
            </p>
          </div>
        )}

        <form onSubmit={handleCheckout} className="space-y-6">
          <section className="rounded-2xl border border-[#E2EBDD] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-xl font-bold text-[#173D23]">
              Delivery Address
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Name *
                </label>

                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#477B43] focus:ring-2 focus:ring-[#477B43]/10"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Phone Number *
                </label>

                <input
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#477B43] focus:ring-2 focus:ring-[#477B43]/10"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Street Address *
                </label>

                <input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="House, road, village or street"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#477B43] focus:ring-2 focus:ring-[#477B43]/10"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  City / District *
                </label>

                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city or district"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#477B43] focus:ring-2 focus:ring-[#477B43]/10"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Area *
                </label>

                <input
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  placeholder="Enter your area"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#477B43] focus:ring-2 focus:ring-[#477B43]/10"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Delivery Note (Optional)
                </label>

                <textarea
                  name="note"
                  value={formData.note}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Any special delivery instructions?"
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#477B43] focus:ring-2 focus:ring-[#477B43]/10"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E2EBDD] bg-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF4E6] text-[#315C37]">
                <LockKeyhole size={23} />
              </div>

              <div>
                <h3 className="font-bold text-[#173D23]">
                  Secure Stripe Payment
                </h3>

                <p className="mt-1 text-sm leading-6 text-gray-500">
                  You will be redirected to Stripe&apos;s secure checkout page
                  to complete your payment.
                </p>

                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#477B43]">
                  <ShieldCheck size={15} />
                  Secure payment processing
                </div>
              </div>
            </div>
          </section>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || isBlocked}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#285C32] px-6 py-4 text-sm font-bold text-white shadow-lg transition hover:bg-[#1C4625] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Redirecting to Stripe...
              </>
            ) : (
              <>
                <LockKeyhole size={18} />
                Continue to Secure Payment
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}

function CheckoutPageInner() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F7F1] text-sm text-gray-500">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <CheckoutPageInner />
    </Suspense>
  );
}

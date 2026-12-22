"use client";

import { apiFetch } from "@/lib/api-fetch";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, ShoppingBag, ArrowRight, ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { showToast } from "@/lib/toast";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Confirming your payment...");

  useEffect(() => {
    let active = true;

    const confirmPayment = async () => {
      if (!sessionId) {
        setStatus("error");
        setMessage("Missing payment session. If you just paid, please check My Orders.");
        showToast.error("Payment session missing", "Please check My Orders for the latest status.");
        return;
      }

      try {
        const response = await apiFetch(`${API_BASE_URL}/api/payments/confirm`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId }),
        });

        const result = await response.json().catch(() => null);

        if (!active) return;

        if (response.ok && result?.success) {
          setStatus("success");
          setMessage(result?.message || "Payment confirmed successfully.");
          showToast.success("Payment confirmed", "Your order has been updated successfully.");
          // Update navbar cart badge etc.
          window.dispatchEvent(new Event("cart-updated"));
          return;
        }

        // If not paid yet (rare) or another issue, still guide user to orders.
        const errorMessage =
          result?.message || "Payment confirmation could not be completed. Please check My Orders.";
        setStatus("error");
        setMessage(errorMessage);
        showToast.error("Payment confirmation pending", errorMessage);
      } catch (err) {
        if (!active) return;
        const errorMessage = err instanceof Error ? err.message : "Failed to confirm payment.";
        setStatus("error");
        setMessage(errorMessage);
        showToast.error("Payment confirmation failed", errorMessage);
      }
    };

    confirmPayment();
    return () => {
      active = false;
    };
  }, [sessionId]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7F1] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-[#E2EBDD] bg-white p-8 text-center shadow-xl sm:p-10">
        <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${
          status === "error" ? "bg-amber-100" : "bg-green-100"
        }`}>
          {status === "loading" ? (
            <Loader2 size={40} className="animate-spin text-green-600" />
          ) : status === "error" ? (
            <AlertCircle size={42} className="text-amber-600" />
          ) : (
            <CheckCircle2 size={44} className="text-green-600" />
          )}
        </div>

        <span className={`mt-7 inline-block rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider ${
          status === "error" ? "bg-amber-50 text-amber-700" : "bg-green-50 text-green-700"
        }`}>
          {status === "loading" ? "Confirming Payment" : status === "error" ? "Payment Received" : "Payment Confirmed"}
        </span>

        <h1 className="mt-5 text-3xl font-black text-[#173D23]">
          {status === "loading" ? "Please wait..." : status === "error" ? "Almost there" : "Thank You!"}
        </h1>

        <p className="mt-3 text-sm leading-7 text-gray-500">
          {status === "loading"
            ? "We are confirming your Stripe payment and updating your order."
            : status === "success"
              ? "Your payment was confirmed and your order has been updated. You can view the order details from your dashboard."
              : `${message} Your Stripe payment may already be successful; the order status will update once confirmation completes.`}
        </p>

        {sessionId && (
          <div className="mt-6 rounded-xl bg-gray-50 p-4 text-left">
            <p className="text-xs font-semibold text-gray-400">PAYMENT SESSION</p>
            <p className="mt-1 break-all text-xs font-medium text-gray-600">{sessionId}</p>
          </div>
        )}

        <div className="mt-7 flex items-center justify-center gap-2 text-xs font-medium text-green-700">
          <ShieldCheck size={16} />
          Securely processed by Stripe
        </div>

        <div className="mt-8 grid gap-3">
          <Link
            href="/customer/orders"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#285C32] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#1C4625]"
          >
            View My Orders
            <ArrowRight size={18} />
          </Link>

          <Link
            href="/shop"
            className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-6 py-4 text-sm font-bold text-gray-700 transition hover:bg-gray-50"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F7F1] text-sm text-gray-500">
          Loading payment information...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}

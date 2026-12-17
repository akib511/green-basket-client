"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7F1] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-[#E2EBDD] bg-white p-8 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 size={44} className="text-green-600" />
        </div>

        <span className="mt-7 inline-block rounded-full bg-green-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-700">
          Payment Submitted
        </span>

        <h1 className="mt-5 text-3xl font-black text-[#173D23]">
          Thank You!
        </h1>

        <p className="mt-3 text-sm leading-7 text-gray-500">
          Your payment process has been completed. Stripe is notifying
          GreenBasket to confirm your order. You can check your order status
          from your customer dashboard.
        </p>

        {sessionId && (
          <div className="mt-6 rounded-xl bg-gray-50 p-4 text-left">
            <p className="text-xs font-semibold text-gray-400">
              PAYMENT SESSION
            </p>
            <p className="mt-1 break-all text-xs font-medium text-gray-600">
              {sessionId}
            </p>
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
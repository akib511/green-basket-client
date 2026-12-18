"use client";

import Link from "next/link";
import { useLayoutEffect } from "react";
import {
  Home,
  Search,
  ArrowLeft,
  ShoppingBasket,
  Leaf,
  ShoppingCart,
  Sparkles,
} from "lucide-react";

export default function NotFound() {
  useLayoutEffect(() => {
    document.body.dataset.notFound = "true";

    return () => {
      delete document.body.dataset.notFound;
    };
  }, []);

  return (
    <main
      data-hide-chrome="true"
      className="fixed inset-0 z-[200] flex min-h-screen items-center justify-center overflow-y-auto overflow-x-hidden bg-[#f7faf7] px-4"
    >
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-green-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-100/70 blur-3xl" />

      <div className="pointer-events-none absolute left-[10%] top-[18%] hidden h-3 w-3 rounded-full bg-green-300 sm:block" />
      <div className="pointer-events-none absolute right-[15%] top-[25%] hidden h-5 w-5 rounded-full border-2 border-green-200 sm:block" />
      <div className="pointer-events-none absolute bottom-[20%] left-[18%] hidden h-4 w-4 rounded-full bg-emerald-200 sm:block" />

      {/* Main Content */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-2xl py-10 text-center">

        {/* Brand */}
        <Link
          href="/"
          className="mb-12 inline-flex items-center gap-2.5"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-600 text-white shadow-lg shadow-green-600/20">
            <ShoppingBasket size={24} />
          </div>

          <span className="text-2xl font-extrabold tracking-tight text-gray-900">
            Green<span className="text-green-600">Basket</span>
          </span>
        </Link>

        {/* 404 Illustration */}
        <div className="relative mx-auto mb-9 flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">

          {/* Animated Circles */}
          <div className="absolute inset-0 animate-pulse rounded-full bg-green-100/80" />

          <div className="absolute inset-7 rounded-full border border-dashed border-green-300" />

          <div className="absolute inset-12 rounded-full bg-gradient-to-br from-green-100 to-emerald-200 shadow-inner" />

          {/* Floating Leaf */}
          <div className="absolute right-3 top-8 flex h-12 w-12 rotate-12 items-center justify-center rounded-2xl bg-white text-green-600 shadow-lg animate-bounce">
            <Leaf size={25} />
          </div>

          <div className="absolute bottom-9 left-2 flex h-10 w-10 -rotate-12 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-lg">
            <Sparkles size={20} />
          </div>

          {/* Main 404 */}
          <div className="relative flex flex-col items-center">
            <span className="bg-gradient-to-br from-green-700 via-green-600 to-emerald-400 bg-clip-text text-8xl font-black tracking-tighter text-transparent sm:text-9xl">
              404
            </span>

            <div className="mt-1 flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-md shadow-green-900/5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-green-700">
                Lost in the garden
              </span>
            </div>
          </div>
        </div>

        {/* Text */}
        <div className="mx-auto max-w-lg">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Oops! Page Not Found
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500 sm:text-base">
            Looks like this page has gone missing! The link may be broken,
            or the page might have been moved to another location.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-green-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition-all duration-300 hover:-translate-y-1 hover:bg-green-700 hover:shadow-xl sm:w-auto"
          >
            <Home size={18} />
            Back to Home
            <ArrowLeft
              size={16}
              className="rotate-180 transition-transform group-hover:translate-x-1"
            />
          </Link>

          <Link
            href="/shop"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-green-200 bg-white px-7 py-3.5 text-sm font-bold text-green-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-400 hover:bg-green-50 sm:w-auto"
          >
            <Search size={18} />
            Explore Products
          </Link>
        </div>

        {/* Quick Links */}
        <div className="mx-auto mt-12 max-w-md border-t border-green-100 pt-7">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
            Maybe you're looking for
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-green-50 hover:text-green-700"
            >
              <ShoppingBasket size={16} />
              Shop
            </Link>

            <Link
              href="/cart"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-green-50 hover:text-green-700"
            >
              <ShoppingCart size={16} />
              My Cart
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-green-50 hover:text-green-700"
            >
              <Home size={16} />
              Login
            </Link>
          </div>
        </div>

        {/* Support */}
        <p className="mt-10 text-sm text-gray-400">
          Need a little help?{" "}
          <a
            href="mailto:support@greenbasket.com"
            className="font-semibold text-green-700 underline decoration-green-300 underline-offset-4 transition hover:text-green-800"
          >
            Contact Support
          </a>
        </p>

        {/* Bottom Branding */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-400">
          <Leaf size={13} className="text-green-500" />
          Freshness starts with GreenBasket
        </div>
      </div>
    </main>
  );
}
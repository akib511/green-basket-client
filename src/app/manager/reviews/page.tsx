"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";
import { showToast } from "@/lib/toast";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MessageSquare, RefreshCw, Search, Star } from "lucide-react";

type Review = {
  _id: string;
  productId: string;
  productName: string;
  rating: number;
  comment?: string;
  userName?: string;
  createdAt?: string;
};

type ProductRow = { _id: string; name: string };

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function ManagerReviewsPageInner() {
  const searchParams = useSearchParams();
  const highlightId = (searchParams.get("highlight") || "").trim();
  const productIdParam = (searchParams.get("productId") || "").trim();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [activeHighlightId, setActiveHighlightId] = useState("");
  const reviewRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const loadReviews = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true);
    try {
      const productsResponse = await apiFetch(`${API_BASE_URL}/api/manager/products`, {
        credentials: "include",
        cache: "no-store",
      });
      const productsResult = await productsResponse.json();
      if (!productsResponse.ok || !productsResult.success) {
        throw new Error(productsResult.message || "Failed to load products");
      }

      const products = (productsResult.data?.products || []) as ProductRow[];
      const relevant = productIdParam
        ? products.filter((p) => p._id === productIdParam)
        : products;

      const groups = await Promise.all(
        relevant.map(async (product) => {
          const response = await apiFetch(
            `${API_BASE_URL}/api/product-details/${encodeURIComponent(product._id)}`,
            { credentials: "include", cache: "no-store" },
          );
          const result = await response.json().catch(() => null);
          const list = (result?.data?.reviews || []) as Omit<Review, "productName">[];
          return list.map((review) => ({
            ...review,
            productId: product._id,
            productName: product.name,
          }));
        }),
      );

      setReviews(
        groups
          .flat()
          .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()),
      );

      if (showLoader) {
        showToast.success("Reviews refreshed");
      }
    } catch (err) {
      showToast.error(
        "Failed to load reviews",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [productIdParam]);

  useEffect(() => deferInEffect(() => {
    loadReviews();
  }), [loadReviews]);

  useEffect(() => deferInEffect(() => {
    if (!highlightId || loading || reviews.length === 0) return;
    if (!reviews.some((r) => r._id === highlightId)) return;
    setActiveHighlightId(highlightId);
    const timer = window.setTimeout(() => {
      reviewRefs.current[highlightId]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
    const clear = window.setTimeout(() => setActiveHighlightId(""), 5000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clear);
    };
  }), [highlightId, loading, reviews]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter(
      (r) =>
        r.productName?.toLowerCase().includes(q) ||
        r.userName?.toLowerCase().includes(q) ||
        r.comment?.toLowerCase().includes(q),
    );
  }, [reviews, search]);

  return (
    <main className="min-h-screen w-full bg-[#F7F9F8] px-1 py-4 sm:px-2 lg:px-2">
  <div className="w-full space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#19372B]">Product Reviews</h1>
            <p className="mt-1 text-sm text-gray-500">Reviews left by customers on your products.</p>
          </div>
          <button
            onClick={() => loadReviews(true)}
            disabled={refreshing}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reviews..."
            className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-green-600"
          />
        </div>

        <section className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-gray-100 bg-white py-20 text-center text-sm text-gray-500">
              Loading reviews...
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white py-20 text-center">
              <MessageSquare className="h-10 w-10 text-gray-300" />
              <h2 className="mt-4 text-base font-bold text-gray-800">No reviews yet</h2>
              <p className="mt-1 text-sm text-gray-500">Customer reviews for your products will appear here.</p>
            </div>
          ) : (
            filtered.map((review) => (
              <div
                key={review._id}
                ref={(el) => {
                  reviewRefs.current[review._id] = el;
                }}
                className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
                  activeHighlightId === review._id
                    ? "border-orange-300 bg-orange-50 ring-2 ring-orange-200"
                    : "border-gray-100"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{review.productName || "Product"}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      {review.userName || "Customer"} · {review.createdAt ? new Date(review.createdAt).toLocaleDateString("en-BD") : "Recently"}
                    </p>
                  </div>
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={15}
                        className={n <= Number(review.rating || 0) ? "fill-amber-400 text-amber-400" : "text-gray-300"}
                      />
                    ))}
                  </div>
                </div>
                {review.comment && <p className="mt-3 text-sm leading-relaxed text-gray-600">{review.comment}</p>}
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}

export default function ManagerReviewsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F8F3]" />}>
      <ManagerReviewsPageInner />
    </Suspense>
  );
}

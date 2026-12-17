"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingCart,
  Trash2,
  Loader2,
  RefreshCw,
  ShoppingBag,
  ArrowRight,
  Store,
  PackageSearch,
  X,
  Check,
  Leaf,
} from "lucide-react";
import { addToCart } from "@/lib/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface WishlistProduct {
  _id: string;
  name: string;
  description?: string;
  categoryName?: string;
  image?: string;
  images?: string[];
  price: number;
  discountPrice?: number | null;
  unit?: string;
  stock?: number;
  storeName?: string;
}

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

export default function CustomerWishlistPage() {
  const [items, setItems] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [cartBusyId, setCartBusyId] = useState("");
  const [notice, setNotice] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showNotice = (message: string, type: "success" | "error" = "success") => {
    setNotice({ message, type });
    window.setTimeout(() => {
      setNotice((current) => (current?.message === message ? null : current));
    }, 2800);
  };

  const loadWishlist = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(`${API_BASE_URL}/api/wishlist`, {
        credentials: "include",
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load wishlist.");
      }
      setItems(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load wishlist.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const handleRemove = async (productId: string) => {
    if (busyId) return;
    try {
      setBusyId(productId);
      const response = await fetch(`${API_BASE_URL}/api/wishlist/${productId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        showNotice(result.message || "Could not remove item.", "error");
        return;
      }
      setItems((prev) => prev.filter((item) => item._id !== productId));
      showNotice("Removed from wishlist.");
    } catch {
      showNotice("Something went wrong. Please try again.", "error");
    } finally {
      setBusyId("");
    }
  };

  const handleAddToCart = async (product: WishlistProduct) => {
    if (cartBusyId) return;
    try {
      setCartBusyId(product._id);
      const result = await addToCart(product._id, 1);
      if (!result.success) {
        showNotice(result.message || "Failed to add to cart.", "error");
        return;
      }
      showNotice(`${product.name} added to your cart.`);
    } catch {
      showNotice("Something went wrong. Please try again.", "error");
    } finally {
      setCartBusyId("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl bg-white p-6 shadow-sm border border-gray-100 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#247A35]">
            <Heart size={24} className="fill-[#247A35]" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[1.6px] text-[#247A35]">My Saved Items</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#174D27] sm:text-3xl">My Wishlist</h1>
            <p className="mt-1.5 text-sm text-gray-500">
              Keep your favorite groceries in one place and add them to cart whenever you&apos;re ready.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="rounded-2xl bg-[#F3F8F2] px-4 py-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Saved</p>
            <p className="mt-0.5 text-xl font-extrabold text-[#174D27]">{items.length}</p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-xl bg-[#247A35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#195D29]"
          >
            <ShoppingBag size={17} />
            Browse Shop
          </Link>
        </div>
      </section>

      {/* Notice */}
      {notice && (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            notice.type === "error"
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-green-200 bg-green-50 text-green-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {notice.type === "error" ? <X size={16} /> : <Check size={16} />}
            <span>{notice.message}</span>
          </div>
          <button type="button" onClick={() => setNotice(null)} className="text-current/70 hover:text-current">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <PackageSearch size={38} className="mx-auto text-red-400" />
          <h2 className="mt-4 text-lg font-bold text-gray-800">Couldn&apos;t load your wishlist</h2>
          <p className="mt-2 text-sm text-gray-500">{error}</p>
          <button
            type="button"
            onClick={loadWishlist}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#247A35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#195D29]"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="h-48 animate-pulse bg-gray-100" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
                <div className="h-5 w-3/4 animate-pulse rounded bg-gray-100" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
                <div className="h-10 animate-pulse rounded-xl bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && items.length === 0 && (
        <div className="rounded-3xl border border-dashed border-green-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F0F8F1] text-[#247A35]">
            <Leaf size={36} />
          </div>
          <h2 className="mt-6 text-xl font-extrabold text-[#174D27]">Your wishlist is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Save fresh picks you love while browsing the shop. They&apos;ll be waiting here for your next order.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#247A35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#195D29]"
          >
            Explore Fresh Products
            <ArrowRight size={17} />
          </Link>
        </div>
      )}

      {/* Wishlist Grid */}
      {!loading && !error && items.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-800">Saved products</h2>
              <p className="mt-1 text-xs text-gray-400">{items.length} item{items.length === 1 ? "" : "s"} in your wishlist</p>
            </div>
            <button
              type="button"
              onClick={loadWishlist}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-green-300 hover:text-[#247A35]"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((product) => {
              const imageUrl = product.image || product.images?.[0] || "";
              const hasDiscount =
                typeof product.discountPrice === "number" &&
                product.discountPrice > 0 &&
                product.discountPrice < product.price;
              const displayPrice = hasDiscount ? (product.discountPrice as number) : product.price;
              const outOfStock = (product.stock ?? 0) <= 0;
              const lowStock = !outOfStock && (product.stock ?? 0) <= 10;
              const isRemoving = busyId === product._id;
              const isAddingCart = cartBusyId === product._id;

              return (
                <article
                  key={product._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative h-52 overflow-hidden bg-[#F3F7F1]">
                    {imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#A7C99C]">
                        <ShoppingBasketIcon />
                      </div>
                    )}

                    <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                      {hasDiscount && (
                        <span className="rounded-full bg-[#E85D3F] px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
                          Save ৳{(product.price - (product.discountPrice as number)).toLocaleString("en-BD")}
                        </span>
                      )}
                      {outOfStock ? (
                        <span className="rounded-full bg-gray-800/85 px-2.5 py-1 text-[10px] font-semibold text-white">Out of stock</span>
                      ) : lowStock ? (
                        <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[10px] font-semibold text-white">Only {product.stock} left</span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemove(product._id)}
                      disabled={isRemoving}
                      aria-label="Remove from wishlist"
                      title="Remove from wishlist"
                      className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-red-500 shadow-md transition hover:scale-105 hover:bg-red-50 disabled:opacity-60"
                    >
                      {isRemoving ? <Loader2 size={17} className="animate-spin" /> : <Trash2 size={17} />}
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5A8C63]">
                          {product.categoryName || "Grocery"}
                        </p>
                        <h3 className="mt-1 truncate text-lg font-bold text-[#173B20]" title={product.name}>
                          {product.name}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                      <Store size={14} className="shrink-0 text-[#39834A]" />
                      <span className="truncate">{product.storeName || "GreenBasket Store"}</span>
                    </p>

                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-extrabold text-[#1F6E37]">{formatPrice(displayPrice)}</span>
                          {hasDiscount && (
                            <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-gray-400">per {product.unit || "item"}</p>
                      </div>

                      <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${outOfStock ? "bg-gray-100 text-gray-500" : "bg-[#ECF6EE] text-[#247A35]"}`}>
                        {outOfStock ? "Unavailable" : "In stock"}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={isAddingCart || outOfStock}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#247A35] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#195D29] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isAddingCart ? <Loader2 size={17} className="animate-spin" /> : <ShoppingCart size={17} />}
                        {isAddingCart ? "Adding..." : "Add to Cart"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(product._id)}
                        disabled={isRemoving}
                        className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                        title="Remove"
                      >
                        <Heart size={17} className="fill-red-500 text-red-500" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function ShoppingBasketIcon() {
  return (
    <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 11-1 9" />
      <path d="m19 11-4-7" />
      <path d="M2 11h20" />
      <path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4" />
      <path d="M4.5 15.5h15" />
      <path d="m5 11 4-7" />
      <path d="m9 11 1 9" />
    </svg>
  );
}

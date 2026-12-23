"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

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
  Leaf,
  AlertTriangle,
} from "lucide-react";
import { addToCart } from "@/lib/api";
import { showToast } from "@/lib/toast";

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
  const [pendingRemoval, setPendingRemoval] =
    useState<WishlistProduct | null>(null);

  const loadWishlist = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch(`${API_BASE_URL}/api/wishlist`, {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load wishlist.");
      }

      setItems(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load wishlist.";

      setError(message);
      showToast.error("Could not load wishlist", message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => deferInEffect(() => {
    loadWishlist();
  }), [loadWishlist]);

  // Remove Wishlist Item After Confirmation
  const handleRemove = async (productId: string) => {
    if (busyId) return;

    try {
      setBusyId(productId);

      const response = await apiFetch(
        `${API_BASE_URL}/api/wishlist/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        showToast.error(
          "Could not remove item",
          result.message || "Please try again.",
        );
        return;
      }

      setItems((prev) =>
        prev.filter((item) => item._id !== productId),
      );

      setPendingRemoval(null);

      showToast.success(
        "Item removed",
        "The item was removed from your wishlist.",
      );
    } catch {
      showToast.error(
        "Something went wrong",
        "Please try again.",
      );
    } finally {
      setBusyId("");
    }
  };

  // Add Wishlist Product to Cart
  const handleAddToCart = async (product: WishlistProduct) => {
    if (cartBusyId) return;

    try {
      setCartBusyId(product._id);

      const result = await addToCart(product._id, 1);

      if (!result.success) {
        showToast.error(
          "Could not add to cart",
          result.message || "Please try again.",
        );
        return;
      }

      showToast.success(
        "Added to cart",
        `${product.name} added to your cart.`,
      );
    } catch {
      showToast.error(
        "Something went wrong",
        "Please try again.",
      );
    } finally {
      setCartBusyId("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF5EC] text-[#247A35]">
            <Heart size={24} className="fill-[#247A35]" />
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[1.6px] text-[#247A35]">
              My Saved Items
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#174D27] sm:text-3xl">
              My Wishlist
            </h1>

            <p className="mt-1.5 text-sm text-gray-500">
              Keep your favorite groceries in one place and add them to cart
              whenever you&apos;re ready.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="rounded-2xl bg-[#F3F8F2] px-4 py-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Saved
            </p>
            <p className="mt-0.5 text-xl font-extrabold text-[#174D27]">
              {items.length}
            </p>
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

      {/* Error */}
      {error && !loading && (
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <PackageSearch size={38} className="mx-auto text-red-400" />

          <h2 className="mt-4 text-lg font-bold text-gray-800">
            Couldn&apos;t load your wishlist
          </h2>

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
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              <div className="h-32 animate-pulse bg-gray-100 sm:h-36" />

              <div className="space-y-2 p-3 sm:p-4">
                <div className="h-2.5 w-1/3 animate-pulse rounded bg-gray-100" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
                <div className="h-9 animate-pulse rounded-lg bg-gray-100" />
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

          <h2 className="mt-6 text-xl font-extrabold text-[#174D27]">
            Your wishlist is empty
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Save fresh picks you love while browsing the shop. They&apos;ll be
            waiting here for your next order.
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
              <h2 className="text-lg font-bold text-gray-800">
                Saved products
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {items.length} item{items.length === 1 ? "" : "s"} in your
                wishlist
              </p>
            </div>

            <button
              type="button"
              onClick={loadWishlist}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-green-300 hover:text-[#247A35]"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
            {items.map((product) => {
              const imageUrl = product.image || product.images?.[0] || "";

              const hasDiscount =
                typeof product.discountPrice === "number" &&
                product.discountPrice > 0 &&
                product.discountPrice < product.price;

              const displayPrice = hasDiscount
                ? product.discountPrice as number
                : product.price;

              const outOfStock = (product.stock ?? 0) <= 0;
              const lowStock = !outOfStock && (product.stock ?? 0) <= 10;

              const isAddingCart = cartBusyId === product._id;
              const isRemoving = busyId === product._id;

              return (
                <article
                  key={product._id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:rounded-2xl"
                >
                  <div className="relative h-28 overflow-hidden bg-[#F3F7F1] sm:h-36 xl:h-40">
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

                    <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                      {hasDiscount && (
                        <span className="rounded-full bg-[#E85D3F] px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm sm:px-2 sm:py-1 sm:text-[10px]">
                          Save ৳
                          {(product.price - (product.discountPrice as number)).toLocaleString("en-BD")}
                        </span>
                      )}

                      {outOfStock ? (
                        <span className="rounded-full bg-gray-800/85 px-1.5 py-0.5 text-[9px] font-semibold text-white sm:px-2 sm:py-1 sm:text-[10px]">
                          Out of stock
                        </span>
                      ) : lowStock ? (
                        <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[9px] font-semibold text-white sm:px-2 sm:py-1 sm:text-[10px]">
                          Only {product.stock} left
                        </span>
                      ) : null}
                    </div>

                    {/* Remove Button */}
                    <button
                      type="button"
                      onClick={() => setPendingRemoval(product)}
                      disabled={isRemoving || Boolean(busyId)}
                      aria-label="Remove from wishlist"
                      title="Remove from wishlist"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-red-500 shadow-md transition hover:scale-105 hover:bg-red-50 disabled:opacity-60 sm:h-8 sm:w-8"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-2.5 sm:p-3.5">
                    <p className="truncate text-[9px] font-semibold uppercase tracking-wide text-[#5A8C63] sm:text-[10px]">
                      {product.categoryName || "Grocery"}
                    </p>

                    <h3
                      className="mt-0.5 truncate text-xs font-bold text-[#173B20] sm:mt-1 sm:text-sm"
                      title={product.name}
                    >
                      {product.name}
                    </h3>

                    <p className="mt-1 flex items-center gap-1 text-[10px] text-gray-500 sm:mt-1.5 sm:text-[11px]">
                      <Store size={12} className="shrink-0 text-[#39834A]" />
                      <span className="truncate">
                        {product.storeName || "GreenBasket Store"}
                      </span>
                    </p>

                    <div className="mt-2 flex items-end justify-between gap-2 sm:mt-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="text-base font-extrabold text-[#1F6E37] sm:text-lg">
                            {formatPrice(displayPrice)}
                          </span>

                          {hasDiscount && (
                            <span className="text-[10px] text-gray-400 line-through sm:text-xs">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </div>

                        <p className="text-[10px] text-gray-400">
                          per {product.unit || "item"}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold sm:px-2 sm:py-1 sm:text-[10px] ${
                          outOfStock
                            ? "bg-gray-100 text-gray-500"
                            : "bg-[#ECF6EE] text-[#247A35]"
                        }`}
                      >
                        {outOfStock ? "Unavailable" : "In stock"}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center gap-1.5 sm:mt-4 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={isAddingCart || outOfStock}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#247A35] px-2.5 py-2 text-[11px] font-semibold text-white transition hover:bg-[#195D29] disabled:cursor-not-allowed disabled:opacity-50 sm:gap-2 sm:rounded-xl sm:px-3 sm:py-2.5 sm:text-xs"
                      >
                        {isAddingCart ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <ShoppingCart size={13} />
                        )}

                        {isAddingCart ? "Adding..." : "Add to Cart"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setPendingRemoval(product)}
                        disabled={isRemoving || Boolean(busyId)}
                        className="inline-flex shrink-0 items-center justify-center rounded-lg border border-red-200 bg-white px-2.5 py-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50 sm:rounded-xl sm:px-3 sm:py-2.5"
                        title="Remove"
                      >
                        <Heart
                          size={13}
                          className="fill-red-500 text-red-500"
                        />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Delete Confirmation Dialog */}
      {pendingRemoval && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busyId) {
              setPendingRemoval(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            className="w-full max-w-md animate-in fade-in zoom-in-95 rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl duration-200 sm:p-7"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <AlertTriangle size={30} />
            </div>

            <div className="mt-5 text-center">
              <h2
                id="delete-dialog-title"
                className="text-xl font-extrabold text-gray-900"
              >
                Remove from Wishlist?
              </h2>

              <p
                id="delete-dialog-description"
                className="mt-2 text-sm leading-6 text-gray-500"
              >
                Are you sure you want to remove{" "}
                <span className="font-bold text-gray-800">
                  {pendingRemoval.name}
                </span>{" "}
                from your wishlist? This action cannot be undone.
              </p>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setPendingRemoval(null)}
                disabled={Boolean(busyId)}
                className="flex-1 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleRemove(pendingRemoval._id)}
                disabled={Boolean(busyId)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busyId === pendingRemoval._id ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete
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

function ShoppingBasketIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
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
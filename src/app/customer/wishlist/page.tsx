"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  Package,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { addToCart } from "@/lib/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Product {
  _id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  discountPrice?: number;
  stock?: number;
  unit?: string;
  status?: string;
}

export default function CustomerWishlistPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState("");
  const [addingId, setAddingId] = useState("");

  const formatPrice = (price: number) =>
    `৳${Number(price || 0).toLocaleString("en-BD")}`;

  const fetchWishlist = async () => {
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

      setProducts(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeFromWishlist = async (productId: string) => {
    try {
      setRemovingId(productId);

      const response = await fetch(
        `${API_BASE_URL}/api/wishlist/${productId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to remove product.");
      }

      setProducts((current) =>
        current.filter((product) => product._id !== productId)
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setRemovingId("");
    }
  };

  const handleAddToCart = async (product: Product) => {
    try {
      setAddingId(product._id);

      await addToCart(product._id, 1);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Unable to add to cart."
      );
    } finally {
      setAddingId("");
    }
  };

  const getProductPrice = (product: Product) =>
    product.discountPrice && product.discountPrice > 0
      ? product.discountPrice
      : product.price;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-medium text-green-700">
            Your Favorites
          </p>

          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
            <Heart className="text-red-500" size={26} />
            My Wishlist
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Keep your favorite grocery products in one place.
          </p>
        </div>

        <button
          onClick={fetchWishlist}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Wishlist Stats */}
      <div className="rounded-2xl bg-gradient-to-r from-green-800 to-green-600 p-6 text-white">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-green-100">
              Saved Products
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              {products.length}
            </h2>

            <p className="mt-2 text-sm text-green-100">
              Your favorite products are waiting for you.
            </p>
          </div>

          <div className="rounded-2xl bg-white/15 p-4">
            <Heart size={35} />
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex min-h-[300px] items-center justify-center">
          <LoaderCircle className="h-10 w-10 animate-spin text-green-700" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-10 text-center">
          <p className="font-semibold text-red-700">{error}</p>

          <button
            onClick={fetchWishlist}
            className="mt-4 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
          >
            Try Again
          </button>
        </div>
      ) : products.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-400">
            <Heart size={36} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Your Wishlist is Empty
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
            You haven't saved any products yet. Explore our shop and add
            your favorite groceries.
          </p>

          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            <ShoppingBag size={18} />
            Explore Products
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        /* Product Grid */
        <div>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-bold text-gray-900">
              Saved Products ({products.length})
            </h2>

            <Link
              href="/shop"
              className="text-sm font-semibold text-green-700 hover:underline"
            >
              Explore More
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => {
              const price = getProductPrice(product);
              const isOutOfStock =
                product.status !== "available" ||
                (product.stock !== undefined && product.stock <= 0);

              return (
                <div
                  key={product._id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden bg-gray-50">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-300">
                        <Package size={45} />
                      </div>
                    )}

                    <button
                      onClick={() => removeFromWishlist(product._id)}
                      disabled={removingId === product._id}
                      aria-label="Remove from wishlist"
                      className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-500 shadow-md transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {removingId === product._id ? (
                        <LoaderCircle
                          size={18}
                          className="animate-spin"
                        />
                      ) : (
                        <Heart size={19} fill="currentColor" />
                      )}
                    </button>

                    {isOutOfStock && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-5">
                    <h3 className="truncate font-bold text-gray-900">
                      {product.name}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm text-gray-500">
                      {product.description || "Fresh quality grocery product."}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <p className="text-xl font-bold text-green-700">
                          {formatPrice(price)}
                        </p>

                        {product.discountPrice &&
                          product.discountPrice > 0 &&
                          product.discountPrice < product.price && (
                            <p className="text-xs text-gray-400 line-through">
                              {formatPrice(product.price)}
                            </p>
                          )}
                      </div>

                      {product.unit && (
                        <span className="text-xs text-gray-500">
                          / {product.unit}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-5 flex gap-2">
                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={
                          isOutOfStock || addingId === product._id
                        }
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 px-3 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        {addingId === product._id ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <ShoppingCart size={17} />
                        )}

                        {isOutOfStock
                          ? "Unavailable"
                          : addingId === product._id
                            ? "Adding..."
                            : "Add to Cart"}
                      </button>

                      <button
                        onClick={() => removeFromWishlist(product._id)}
                        disabled={removingId === product._id}
                        aria-label="Remove product"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Check, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

import {
  API_BASE_URL,
  addToCart,
  fetchFeaturedProducts,
  type FeaturedProduct,
} from "@/lib/api";

const Featuredproducts = () => {
  const [products, setProducts] = useState<FeaturedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingProduct, setAddingProduct] = useState<string | null>(null);
  const [addedProduct, setAddedProduct] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);

      const result = await fetchFeaturedProducts();

      if (result.success && result.data) {
        setProducts(result.data.products.slice(0, 5));
      }

      setLoading(false);
    };

    loadProducts();
  }, []);

  const handleAddToCart = async (productId: string) => {
    setAddingProduct(productId);
    setMessage("");

    const result = await addToCart(productId);

    if (result.success) {
      setAddedProduct(productId);
      setTimeout(() => setAddedProduct(null), 1500);
    }

    setMessage(result.message);
    setAddingProduct(null);

    setTimeout(() => setMessage(""), 2500);
  };

  const getProductImage = (product: FeaturedProduct) => {
    const image = product.imageUrl || product.image || product.images?.[0];

    if (!image) return "/placeholder.png";

    if (image.startsWith("http")) return image;

    return `${API_BASE_URL}${image}`;
  };

  const getProductPrice = (product: FeaturedProduct) => {
    if (
      product.discountPrice &&
      product.discountPrice > 0 &&
      product.discountPrice < product.price
    ) {
      return product.discountPrice;
    }

    return product.price;
  };

  const hasDiscount = (product: FeaturedProduct) =>
    Boolean(
      product.discountPrice &&
        product.discountPrice > 0 &&
        product.discountPrice < product.price,
    );

  const getDiscountPercentage = (product: FeaturedProduct) => {
    if (!hasDiscount(product)) return 0;

    return Math.round(
      ((product.price - product.discountPrice!) / product.price) * 100,
    );
  };

  const formatPrice = (price: number) => {
    return `à§³${price.toLocaleString("en-BD")}`;
  };

  return (
    <motion.section className="mx-auto w-full max-w-7xl bg-white px-4 py-2 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-1.5">
            <Sparkles size={15} className="text-green-600" />
            <span className="text-xs font-semibold uppercase tracking-wide text-green-600">
              Manager's Choice
            </span>
          </div>

          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Featured Products
          </h2>
        </div>

        <Link
          href="/shop"
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-green-600 transition hover:text-green-700"
        >
          View All
          <span aria-hidden="true">â†’</span>
        </Link>
      </div>

      {/* Feedback Message */}
      {message && (
        <div className="mb-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-xl border border-gray-100 bg-white p-2.5"
            >
              <div className="aspect-[4/3] rounded-lg bg-gray-100" />
              <div className="mt-2.5 h-3 w-3/4 rounded bg-gray-100" />
              <div className="mt-2 h-3.5 w-1/2 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-lg border border-gray-100 py-12 text-center">
          <Sparkles size={28} className="mx-auto mb-3 text-green-500" />

          <p className="text-sm font-medium text-gray-700">
            No featured products available right now.
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Our managers will feature special products soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {products.map((product) => {
            const discountPct = getDiscountPercentage(product);
            const isAdded = addedProduct === product._id;
            const isAdding = addingProduct === product._id;

            return (
              <div
                key={product._id}
                className="group relative flex min-w-0 flex-col justify-between rounded-2xl bg-white p-2.5 transition-shadow duration-200 hover:shadow-sm sm:p-3"
              >
                {/* Product Image */}
                <Link
                  href={`/shop/${product._id}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F7F9F6]"
                >
                  {/* Featured Tag */}
                  <span className="absolute left-2.5 top-2.5 z-10 flex items-center gap-1 rounded-[6px] bg-[#00B207] px-2 py-1 text-[11px] font-semibold text-white shadow-sm">
                    <Sparkles size={11} />
                    Featured
                  </span>

                  {/* Sale Tag */}
                  {hasDiscount(product) && (
                    <span className="absolute right-2.5 top-2.5 z-10 rounded-[6px] bg-[#EA4B48] px-2 py-0.5 text-[11px] font-medium text-white shadow-xs">
                      Sale {discountPct}%
                    </span>
                  )}

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getProductImage(product)}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>

                {/* Product Info & Cart Button */}
                <div className="mt-2.5 flex items-end justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/shop/${product._id}`}
                      className="block truncate text-[13px] font-normal text-[#4D4D4D] transition-colors group-hover:text-[#00B207]"
                    >
                      {product.name}
                    </Link>

                    <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
                      <span className="text-[15px] font-semibold text-[#1A1A1A]">
                        {formatPrice(getProductPrice(product))}
                      </span>

                      {hasDiscount(product) && (
                        <span className="text-[13px] text-[#999999] line-through">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Add to Cart */}
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product._id)}
                    disabled={isAdding || product.stock <= 0}
                    aria-label={`Add ${product.name} to cart`}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isAdded
                        ? "bg-[#00B207] text-white"
                        : "bg-[#F2F2F2] text-[#1A1A1A] hover:bg-[#00B207] hover:text-white"
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    {isAdding ? (
                      <span className="text-xs">...</span>
                    ) : isAdded ? (
                      <Check size={16} />
                    ) : (
                      <ShoppingBag size={16} />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.section>
  );
};

export default Featuredproducts;


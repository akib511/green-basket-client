"use client";

import { apiFetch } from "@/lib/api-fetch";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Eye, Heart, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import {
  API_BASE_URL,
  addToCart,
  fetchSpecialOffers,
  type SpecialOfferProduct,
} from "@/lib/api";
import { useAuthGuard } from "@/lib/auth-guard";
import { showToast } from "@/lib/toast";
import ProductLink from "@/components/shared/product-link";

type OfferItem = SpecialOfferProduct & {
  discountPercentage: number;
};

function getDiscountPercentage(product: SpecialOfferProduct) {
  if (
    typeof product.discountPercentage === "number" &&
    product.discountPercentage > 0
  ) {
    return Math.round(product.discountPercentage);
  }

  if (
    typeof product.discountPrice === "number" &&
    product.price > 0 &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.price
  ) {
    return Math.round(
      ((product.price - product.discountPrice) / product.price) * 100,
    );
  }

  return 0;
}

function getEffectivePrice(product: OfferItem) {
  if (
    typeof product.discountPrice === "number" &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product.price;
}

function getProductImage(product: SpecialOfferProduct) {
  return product.imageUrl || product.image || "";
}

function formatPrice(price: number) {
  return `৳${price.toLocaleString("en-BD")}`;
}

function ProductCard({
  product,
  isAdded,
  isAdding,
  onAddToCart,
}: {
  product: OfferItem;
  isAdded: boolean;
  isAdding: boolean;
  onAddToCart: (productId: string) => void;
}) {
  const image = getProductImage(product);
  const currentPrice = getEffectivePrice(product);
  const hasDiscount =
    currentPrice < product.price && product.discountPercentage > 0;

  return (
    <div className="group relative flex h-full min-w-0 flex-col justify-between bg-white p-2 transition-colors duration-200 hover:bg-[#FCFDFC] sm:p-3 lg:p-4">
      {/* Mobile e height kom, Desktop e স্বাভাবিক aspect ratio */}
      <ProductLink
        href={`/shop/${product._id}`}
        className="relative block aspect-[4/3] w-full max-h-[110px] overflow-hidden rounded-lg bg-[#F7F9F6] sm:max-h-[140px] lg:max-h-[165px]"
      >
        {hasDiscount && (
          <span className="absolute left-1.5 top-1.5 z-10 rounded-[4px] bg-[#EA4B48] px-1.5 py-0.5 text-[10px] font-medium text-white shadow-xs sm:left-2 sm:top-2 sm:px-2 sm:text-[11px]">
            Sale {product.discountPercentage}%
          </span>
        )}

        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F5F8F3] text-[10px] text-gray-400">
            No image
          </div>
        )}
      </ProductLink>

      <div className="mt-2 flex items-end justify-between gap-1.5 sm:mt-2.5 sm:gap-2">
        <div className="min-w-0 flex-1">
          <ProductLink
            href={`/shop/${product._id}`}
            className="block truncate text-[11px] font-normal text-[#4D4D4D] transition-colors group-hover:text-[#00B207] sm:text-[13px]"
          >
            {product.name}
          </ProductLink>

          <div className="mt-0.5 flex min-h-[18px] flex-wrap items-baseline gap-1 sm:min-h-[22px] sm:gap-1.5">
            <span className="text-[12px] font-semibold text-[#1A1A1A] sm:text-[15px]">
              {formatPrice(currentPrice)}
            </span>
            {hasDiscount && (
              <span className="text-[10px] text-[#999999] line-through sm:text-[13px]">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAddToCart(product._id)}
          disabled={isAdding}
          aria-label={`Add ${product.name} to cart`}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors sm:h-8 sm:w-8 lg:h-9 lg:w-9 ${
            isAdded
              ? "bg-[#00B207] text-white"
              : "bg-[#F2F2F2] text-[#1A1A1A] hover:bg-[#00B207] hover:text-white"
          }`}
        >
          {isAdded ? (
            <Check size={13} className="sm:h-4 sm:w-4" />
          ) : (
            <ShoppingBag size={13} className="sm:h-4 sm:w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

function FeaturedProduct({
  product,
  isWishlisted,
  isAdded,
  isAdding,
  onToggleWishlist,
  onAddToCart,
}: {
  product: OfferItem;
  isWishlisted: boolean;
  isAdded: boolean;
  isAdding: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string) => void;
}) {
  const image = getProductImage(product);
  const currentPrice = getEffectivePrice(product);
  const hasDiscount =
    currentPrice < product.price && product.discountPercentage > 0;

  return (
    <div className="group relative flex h-full flex-col justify-between border-b border-r border-[#E6E6E6] bg-white p-3 sm:p-4 lg:p-5">
      {/* Mobile e min-h[140px], Desktop e flex-1 niye 3 ro er sathe match korbe */}
      <ProductLink
        href={`/shop/${product._id}`}
        className="relative block min-h-[150px] w-full flex-1 overflow-hidden rounded-xl bg-[#F7F9F6] sm:min-h-[200px] lg:min-h-[260px]"
      >
        <div className="absolute left-2 top-2 z-10 flex items-center gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {hasDiscount && (
            <span className="rounded-[4px] bg-[#EA4B48] px-1.5 py-0.5 text-[10px] font-medium text-white shadow-xs sm:px-2.5 sm:py-1 sm:text-xs">
              Sale {product.discountPercentage}%
            </span>
          )}
          <span className="rounded-[4px] bg-[#2388FF] px-1.5 py-0.5 text-[10px] font-medium text-white shadow-xs sm:px-2.5 sm:py-1 sm:text-xs">
            Best Sale
          </span>
        </div>

        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full min-h-[150px] w-full items-center justify-center bg-[#F5F8F3] text-xs text-gray-400 sm:min-h-[200px] sm:text-sm">
            No image available
          </div>
        )}
      </ProductLink>

      {/* Action Buttons Row */}
      <div className="mt-2.5 flex items-center gap-1.5 sm:mt-3.5 sm:gap-2.5">
        <button
          type="button"
          onClick={() => onToggleWishlist(product._id)}
          aria-label={
            isWishlisted ? "Remove from wishlist" : "Add to wishlist"
          }
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition sm:h-9 sm:w-9 lg:h-10 lg:w-10 ${
            isWishlisted
              ? "bg-rose-50 text-[#EA4B48]"
              : "bg-[#F2F2F2] text-[#1A1A1A] hover:bg-rose-50 hover:text-[#EA4B48]"
          }`}
        >
          <Heart
            size={15}
            className={`sm:h-[16px] sm:w-[16px] lg:h-[17px] lg:w-[17px] ${
              isWishlisted ? "fill-[#EA4B48]" : ""
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => onAddToCart(product._id)}
          disabled={isAdding}
          className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#00B207] px-2 text-[11px] font-semibold text-white transition hover:bg-[#009906] disabled:opacity-70 sm:h-9 sm:gap-2 sm:px-3 sm:text-xs lg:h-10 lg:px-4 lg:text-sm"
        >
          {isAdded ? (
            <>
              <span>Added</span>
              <Check size={14} className="sm:h-4 sm:w-4" />
            </>
          ) : (
            <>
              <span>{isAdding ? "Adding..." : "Add to Cart"}</span>
              <ShoppingBag size={14} className="sm:h-4 sm:w-4" />
            </>
          )}
        </button>

        <ProductLink
          href={`/shop/${product._id}`}
          aria-label={`View ${product.name}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F2F2] text-[#1A1A1A] transition hover:bg-[#00B207] hover:text-white sm:h-9 sm:w-9 lg:h-10 lg:w-10"
        >
          <Eye size={15} className="sm:h-[16px] sm:w-[16px] lg:h-[17px] lg:w-[17px]" />
        </ProductLink>
      </div>

      {/* Product Title & Price */}
      <div className="mt-2.5 pb-0.5 text-center sm:mt-3.5 sm:pb-1">
        <ProductLink
          href={`/shop/${product._id}`}
          className="block truncate text-[13px] font-medium text-[#1A1A1A] transition hover:text-[#00B207] sm:text-base lg:text-lg"
        >
          {product.name}
        </ProductLink>

        <div className="mt-0.5 flex items-center justify-center gap-1.5 sm:mt-1 sm:gap-2">
          <span className="text-[13px] font-semibold text-[#1A1A1A] sm:text-base lg:text-xl">
            {formatPrice(currentPrice)}
          </span>
          {hasDiscount && (
            <span className="text-[11px] text-[#999999] line-through sm:text-sm lg:text-lg">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="border-b border-r border-[#E6E6E6] bg-white p-2 sm:p-4">
      <div className="h-[100px] animate-pulse rounded-lg bg-[#F3F5F2] sm:h-[145px]" />
      <div className="mt-2 h-3 w-3/4 animate-pulse rounded bg-[#EEEEEE] sm:mt-3 sm:h-3.5" />
      <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-[#EEEEEE] sm:mt-2 sm:h-3.5" />
    </div>
  );
}

export default function SpecialOffers() {
  const { requireLogin, session } = useAuthGuard();
  const userRole = (session?.user as { role?: string } | undefined)?.role;
  const [products, setProducts] = useState<OfferItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [addingIds, setAddingIds] = useState<string[]>([]);
  const [addedIds, setAddedIds] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadSpecialOffers() {
      try {
        const response = await fetchSpecialOffers();

        if (!isMounted) return;

        const offerList: OfferItem[] =
          response.success && response.data?.products
            ? response.data.products
                .filter(
                  (product) =>
                    product.status === "available" &&
                    product.stock > 0 &&
                    product.price > 0 &&
                    product.discountPrice >= 0 &&
                    product.discountPrice < product.price,
                )
                .map((product) => ({
                  ...product,
                  discountPercentage: getDiscountPercentage(product),
                }))
                .filter((product) => product.discountPercentage > 0)
                .sort((a, b) => b.discountPercentage - a.discountPercentage)
            : [];

        if (offerList.length < 15) {
          try {
            const shopRes = await apiFetch(
              `${API_BASE_URL}/api/shop/products?limit=20`,
              { credentials: "include", cache: "no-store" },
            );
            if (shopRes.ok) {
              const shopJson = await shopRes.json();
              const shopProducts: SpecialOfferProduct[] =
                shopJson?.data?.products || [];
              const existingIds = new Set(offerList.map((p) => p._id));

              for (const item of shopProducts) {
                if (offerList.length >= 15) break;
                if (
                  !existingIds.has(item._id) &&
                  item.status === "available" &&
                  item.stock > 0 &&
                  item.price > 0
                ) {
                  existingIds.add(item._id);
                  offerList.push({
                    ...item,
                    discountPercentage: getDiscountPercentage(item),
                  });
                }
              }
            }
          } catch {
            // Keep special offers list as-is if secondary shop fetch fails.
          }
        }

        if (isMounted) {
          setProducts(offerList.slice(0, 15));
        }
      } catch (error) {
        console.error("Failed to load special offers:", error);

        if (isMounted) {
          setProducts([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadSpecialOffers();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggleWishlist = (productId: string) => {
    if (!requireLogin("Please log in to save items to your wishlist.")) return;
    if (userRole === "manager" || userRole === "admin") {
      showToast.error("Unavailable", "Managers and admins cannot use wishlist/favorites.");
      return;
    }

    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const handleAddToCart = async (productId: string) => {
    if (addingIds.includes(productId)) return;
    if (!requireLogin("Please log in to add products to your cart.")) return;
    if (userRole === "manager" || userRole === "admin") {
      showToast.error("Unavailable", "Managers and admins cannot buy or add products to the cart.");
      return;
    }

    setAddingIds((prev) => [...prev, productId]);
    try {
      const result = await addToCart(productId, 1);
      if (result.success) {
        setAddedIds((prev) =>
          prev.includes(productId) ? prev : [...prev, productId],
        );
        showToast.success("Added to cart", "Product added to your cart.");
        window.setTimeout(() => {
          setAddedIds((prev) => prev.filter((id) => id !== productId));
        }, 1800);
      } else if (result.code !== "LOGIN_REQUIRED") {
        showToast.error("Could not add to cart", result.message);
      }
    } finally {
      setAddingIds((prev) => prev.filter((id) => id !== productId));
    }
  };

  const featuredProduct = products[0];
  const remainingProducts = products.slice(1, 15);

  return (
    <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.5, ease: "easeOut" }} className="w-full bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">
            Hot Deals
          </h2>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00B207] transition hover:gap-2.5"
          >
            <span>View All</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-2 items-stretch auto-rows-fr border-l border-t border-[#E6E6E6] sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && products.length === 0 && (
          <div className="flex min-h-[220px] flex-col items-center justify-center border border-[#E6E6E6] bg-white text-center">
            <ShoppingBag size={34} className="text-[#00B207]" />

            <h3 className="mt-3 text-lg font-bold text-[#1A1A1A]">
              No Hot Deals Available
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Check back later for exciting discounts.
            </p>

            <Link
              href="/shop"
              className="mt-4 rounded-full bg-[#00B207] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#009906]"
            >
              Explore Shop
            </Link>
          </div>
        )}

        {/* Hot Deals Grid: Desktop e auto-rows-fr + row-span-3, Mobile e auto-rows-min */}
        {!isLoading && products.length > 0 && (
          <div className="grid grid-cols-2 auto-rows-min items-stretch border-l border-t border-[#E6E6E6] sm:grid-cols-3 lg:grid-cols-5 lg:auto-rows-fr">
            {/* Featured Large Card: 2x2 on mobile/tablet, 2x3 on desktop */}
            <div className="col-span-2 row-span-2 min-w-0 lg:row-span-3">
              <FeaturedProduct
                product={featuredProduct}
                isWishlisted={wishlistIds.includes(featuredProduct._id)}
                isAdded={addedIds.includes(featuredProduct._id)}
                isAdding={addingIds.includes(featuredProduct._id)}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
              />
            </div>

            {remainingProducts.map((product) => (
              <div
                key={product._id}
                className="min-w-0 border-b border-r border-[#E6E6E6] bg-white"
              >
                <ProductCard
                  product={product}
                  isAdded={addedIds.includes(product._id)}
                  isAdding={addingIds.includes(product._id)}
                  onAddToCart={handleAddToCart}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}

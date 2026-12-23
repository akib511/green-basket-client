"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  ShoppingBag,
  Star,
  Store,
  Truck,
  ShieldCheck,
  RefreshCw,
  Package,
  MessageCircle,
} from "lucide-react";
import { addToCart } from "@/lib/api";
import { useAuthGuard } from "@/lib/auth-guard";
import { showLoginRequired, showToast } from "@/lib/toast";
import ProductLink from "@/components/shared/product-link";

const API_URL = "http://localhost:5000";

type Product = {
  _id: string;
  name?: string;
  productName?: string;
  description?: string;
  price: number;
  discountPrice?: number;
  originalPrice?: number;
  stock: number;
  unit?: string;
  imageUrl?: string;
  images?: string[];
  categoryId?: string;
  storeId?: string;
  status?: string;
  store?: {
    name?: string;
    storeName?: string;
    businessName?: string;
  };
  category?: {
    name?: string;
  };
  reviews?: Review[];
  reviewStats?: {
    averageRating: number;
    totalReviews: number;
  };
};

type Review = {
  _id: string;
  rating: number;
  comment?: string;
  createdAt?: string;
  userName?: string;
  customerName?: string;
  user?: {
    name?: string;
  };
};

type RelatedProduct = {
  _id: string;
  name?: string;
  productName?: string;
  price: number;
  discountPrice?: number;
  imageUrl?: string;
  stock: number;
  unit?: string;
};

function ProductDetailsPageInner() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { requireLogin, isLoggedIn, isPending, session } = useAuthGuard();
  const userRole = (session?.user as { role?: string } | undefined)?.role;
  const isManager = userRole === "manager";
  const isAdmin = userRole === "admin";
  const canShop = !isManager && !isAdmin;

  const productId = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    if (!isPending && !isLoggedIn && productId) {
      showLoginRequired(
        "Please log in to view product details.",
        `/shop/${productId}`,
      );
    }
  }, [isPending, isLoggedIn, productId]);

  const fetchProduct = useCallback(async () => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await apiFetch(
        `${API_URL}/api/product-details/${productId}`,
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Product not found");
      }

      const data: Product = result.data;

      setProduct(data);
      setSelectedImage(data.imageUrl || data.images?.[0] || "");

      // Fetch related products
      if (data.categoryId) {
        try {
          const relatedResponse = await apiFetch(
            `${API_URL}/api/shop/products?categoryId=${data.categoryId}&limit=9`,
            { cache: "no-store" }
          );

          const relatedResult = await relatedResponse.json();

          const products =
            relatedResult.data?.products ||
            relatedResult.products ||
            relatedResult.data ||
            [];

          if (Array.isArray(products)) {
            setRelatedProducts(
              products.filter(
                (item: RelatedProduct) =>
                  item._id !== data._id && item.stock > 0
              ).slice(0, 8)
            );
          }
        } catch {
          setRelatedProducts([]);
        }
      }

      // Check wishlist (customers only)
      if (canShop && isLoggedIn) {
        try {
          const wishlistResponse = await apiFetch(
            `${API_URL}/api/wishlist`,
            { credentials: "include" }
          );

          if (wishlistResponse.ok) {
            const wishlistResult = await wishlistResponse.json();

            const wishlistItems =
              wishlistResult.data?.products ||
              wishlistResult.products ||
              wishlistResult.data ||
              [];

            if (Array.isArray(wishlistItems)) {
              setIsWishlisted(
                wishlistItems.some(
                  (item: RelatedProduct) => item._id === data._id
                )
              );
            }
          }
        } catch {
          // Wishlist is optional for product details.
        }
      } else {
        setIsWishlisted(false);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load product"
      );
    } finally {
      setLoading(false);
    }
  }, [productId, canShop, isLoggedIn]);

  useEffect(() => deferInEffect(() => {
    if (!isPending && isLoggedIn && productId) {
      fetchProduct();
    } else if (!isPending) {
      setLoading(false);
    }
  }), [productId, fetchProduct, isPending, isLoggedIn]);

  const productName =
    product?.name || product?.productName || "Grocery Product";

  const currentPrice =
    product?.discountPrice && product.discountPrice > 0
      ? product.discountPrice
      : product?.price || 0;

  const originalPrice =
    product?.originalPrice && product.originalPrice > currentPrice
      ? product.originalPrice
      : product?.discountPrice && product.discountPrice > 0
        ? product.price
        : 0;

  const discountPercentage =
    originalPrice > currentPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

  const handleAddToCart = async (buyNow = false) => {
    if (!product) return;
    if (!requireLogin(
      buyNow
        ? "Please log in to continue to checkout."
        : "Please log in to add products to your cart.",
      buyNow ? `/checkout?productId=${encodeURIComponent(product._id)}&qty=${quantity}` : undefined,
    )) return;
    if (!canShop) {
      showToast.error("Unavailable", "Admins and store managers cannot buy or add products to the cart.");
      return;
    }

    if (buyNow) {
      // Buy now goes directly to checkout for this product only (cart items remain unchanged).
      router.push(`/checkout?productId=${encodeURIComponent(product._id)}&qty=${quantity}`);
      return;
    }

    try {
      setCartLoading(true);

      const result = await addToCart(product._id, quantity);
      if (result.code === "LOGIN_REQUIRED") return;
      if (!result?.success) {
        throw new Error(result?.message || "Unable to add product to cart");
      }

      showToast.success("Added to cart", "Product added to cart successfully!");
    } catch (err) {
      showToast.error("Could not add to cart", err instanceof Error ? err.message : "Unable to add product to cart");
    } finally {
      setCartLoading(false);
    }
  };

  const handleWishlist = async () => {
    if (!product) return;
    if (!requireLogin("Please log in to save items to your wishlist.")) return;
    if (!canShop) {
      showToast.error("Unavailable", "Admins and store managers cannot use wishlist/favorites.");
      return;
    }

    try {
      setWishlistLoading(true);

      const method = isWishlisted ? "DELETE" : "POST";

      const response = await apiFetch(
        `${API_URL}/api/wishlist/${product._id}`,
        {
          method,
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Wishlist update failed");
      }

      setIsWishlisted(!isWishlisted);
      showToast.success(
        isWishlisted ? "Removed from wishlist" : "Added to wishlist",
      );
    } catch (err) {
      showToast.error("Wishlist update failed", err instanceof Error ? err.message : "Please try again.");
    } finally {
      setWishlistLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F9F5]">
        <div className="text-center">
          <RefreshCw className="mx-auto mb-3 h-9 w-9 animate-spin text-green-700" />
          <p className="text-sm font-medium text-gray-500">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#F7F9F5] px-4">
        <div className="max-w-md text-center">
          <Package className="mx-auto mb-4 h-14 w-14 text-gray-300" />
          <h2 className="text-2xl font-bold text-gray-900">
            Product Not Found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            {error || "This product may no longer be available."}
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            <ArrowLeft size={17} />
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const galleryImages = Array.from(
    new Set(
      [product.imageUrl, ...(product.images || [])].filter(
        (image): image is string => Boolean(image)
      )
    )
  );

  const storeName =
    product.store?.storeName ||
    product.store?.businessName ||
    product.store?.name ||
    "GreenBasket Store";

  if (!isPending && !isLoggedIn) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4 text-center">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-700">
            <ShoppingBag size={26} />
          </div>
          <h1 className="mt-5 text-xl font-bold text-gray-900">Login to view product details</h1>
          <p className="mt-2 text-sm text-gray-600">
            Please log in to view product details, add items to your cart, and save favorites.
          </p>
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(`/shop/${productId}`)}`}
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#1F4D33] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#0F2A1C]"
          >
            Log in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F9F5] pb-16">
      {/* Breadcrumb */}
      <div className="border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-green-700">
              Home
            </Link>
            <ChevronRight size={15} />
            <Link href="/shop" className="hover:text-green-700">
              Shop
            </Link>
            <ChevronRight size={15} />
            <span className="font-medium text-green-800">
              {productName}
            </span>
          </div>
        </div>
      </div>

      {/* Product Details */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-green-700"
        >
          <ArrowLeft size={17} />
          Back to Shop
        </Link>

        <div className="grid gap-8 rounded-3xl bg-white p-5 shadow-sm md:grid-cols-2 md:p-8 lg:gap-12">
          {/* Product Gallery */}
          <div>
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-[#F5F7F2]">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={productName}
                  className="h-full w-full object-contain p-8"
                />
              ) : (
                <Package size={80} className="text-gray-300" />
              )}

              {discountPercentage > 0 && (
                <span className="absolute left-5 top-5 rounded-full bg-red-500 px-4 py-2 text-sm font-bold text-white">
                  {discountPercentage}% OFF
                </span>
              )}

              <button
                onClick={handleWishlist}
                disabled={wishlistLoading}
                className={`absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-105 ${
                  isWishlisted ? "text-red-500" : "text-gray-500"
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart
                  size={21}
                  fill={isWishlisted ? "currentColor" : "none"}
                />
              </button>
            </div>

            {galleryImages.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {galleryImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(image)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-[#F5F7F2] p-2 transition ${
                      selectedImage === image
                        ? "border-green-700"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${productName} ${index + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col">
            <span className="mb-3 w-fit rounded-full bg-green-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-green-700">
              {product.category?.name || "Grocery"}
            </span>

            <h1 className="text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl">
              {productName}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5 text-amber-500">
                <Star size={18} fill="currentColor" />
                <span className="text-sm font-bold text-gray-800">
                  {product.reviewStats?.averageRating?.toFixed(1) || "0.0"}
                </span>
              </div>

              <span className="text-sm text-gray-400">
                {product.reviewStats?.totalReviews || 0} Customer Reviews
              </span>

              <span className="h-4 w-px bg-gray-200" />

              <span
                className={`text-sm font-semibold ${
                  product.stock > 0 ? "text-green-700" : "text-red-500"
                }`}
              >
                {product.stock > 0
                  ? `In Stock (${product.stock} available)`
                  : "Out of Stock"}
              </span>
            </div>

            {/* Price */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-extrabold text-green-800">
                ৳{currentPrice.toLocaleString("en-BD")}
              </span>

              {originalPrice > currentPrice && (
                <span className="text-lg text-gray-400 line-through">
                  ৳{originalPrice.toLocaleString("en-BD")}
                </span>
              )}

              {discountPercentage > 0 && (
                <span className="rounded-lg bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                  Save {discountPercentage}%
                </span>
              )}

              {product.unit && (
                <span className="text-sm text-gray-400">
                  / {product.unit}
                </span>
              )}
            </div>

            <div className="my-7 h-px bg-gray-100" />

            {/* Description */}
            <div>
              <h3 className="mb-2 font-bold text-gray-900">
                Product Description
              </h3>
              <p className="whitespace-pre-line text-sm leading-7 text-gray-500">
                {product.description ||
                  "Fresh and quality grocery product, carefully selected for your everyday needs."}
              </p>
            </div>

            {/* Store */}
            <div className="mt-6 flex items-center gap-3 rounded-xl bg-[#F7F9F5] p-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
                <Store size={21} />
              </div>
              <div>
                <p className="text-xs text-gray-400">Sold by</p>
                <p className="font-bold text-gray-800">{storeName}</p>
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-7">
              <p className="mb-3 text-sm font-bold text-gray-800">
                Quantity
              </p>

              <div className="flex items-center gap-4">
                <div className="flex items-center rounded-xl border border-gray-200">
                  <button
                    onClick={() =>
                      setQuantity((previous) => Math.max(1, previous - 1))
                    }
                    disabled={quantity <= 1}
                    className="flex h-11 w-11 items-center justify-center text-gray-600 transition hover:text-green-700 disabled:opacity-30"
                  >
                    <Minus size={17} />
                  </button>

                  <span className="w-12 text-center font-bold text-gray-900">
                    {quantity}
                  </span>

                  <button
                    onClick={() =>
                      setQuantity((previous) =>
                        Math.min(product.stock, previous + 1)
                      )
                    }
                    disabled={quantity >= product.stock}
                    className="flex h-11 w-11 items-center justify-center text-gray-600 transition hover:text-green-700 disabled:opacity-30"
                  >
                    <Plus size={17} />
                  </button>
                </div>

                <span className="text-sm text-gray-400">
                  {product.unit || "Unit"}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => handleAddToCart(false)}
                disabled={cartLoading || product.stock <= 0}
                className="flex h-13 items-center justify-center gap-2 rounded-xl border-2 border-green-700 px-5 py-3 text-sm font-bold text-green-800 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart size={19} />
                {cartLoading ? "Adding..." : "Add to Cart"}
              </button>

              <button
                onClick={() => handleAddToCart(true)}
                disabled={cartLoading || product.stock <= 0}
                className="flex h-13 items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag size={19} />
                Buy Now
                <ArrowRight size={17} />
              </button>
            </div>

            {/* Benefits */}
            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-gray-100 pt-6">
              <div className="flex items-center gap-2">
                <Truck size={20} className="shrink-0 text-green-700" />
                <span className="text-xs font-medium text-gray-500">
                  Fast Delivery
                </span>
              </div>

              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="shrink-0 text-green-700" />
                <span className="text-xs font-medium text-gray-500">
                  Quality Guaranteed
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900">
                Customer Reviews
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                What customers say about this product
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3">
              <Star size={20} fill="currentColor" className="text-amber-500" />
              <span className="font-bold text-gray-900">
                {product.reviewStats?.averageRating?.toFixed(1) || "0.0"}
              </span>
              <span className="text-xs text-gray-500">
                ({product.reviewStats?.totalReviews || 0})
              </span>
            </div>
          </div>

          {product.reviews && product.reviews.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {product.reviews.map((review) => (
                <div
                  key={review._id}
                  className="rounded-2xl border border-gray-100 p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-gray-800">
                      {review.userName ||
                        review.customerName ||
                        review.user?.name ||
                        "Customer"}
                    </p>

                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          size={14}
                          fill={
                            index < review.rating
                              ? "currentColor"
                              : "none"
                          }
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-gray-500">
                    {review.comment || "Great product!"}
                  </p>

                  {review.createdAt && (
                    <p className="mt-3 text-xs text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F7F9F5] py-10 text-center">
              <MessageCircle className="mx-auto mb-3 h-9 w-9 text-gray-300" />
              <p className="font-semibold text-gray-700">
                No reviews yet
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Be the first to share your experience.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <span className="text-sm font-bold uppercase tracking-wider text-green-700">
                You May Also Like
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Related Products
              </h2>
            </div>

            <Link
              href="/shop"
              className="flex items-center gap-2 text-sm font-bold text-green-700 hover:text-green-900"
            >
              View All <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {relatedProducts.map((item) => {
              const name = item.name || item.productName || "Product";
              const price =
                item.discountPrice && item.discountPrice > 0
                  ? item.discountPrice
                  : item.price;

              return (
                <ProductLink
                  key={item._id}
                  href={`/shop/${item._id}`}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex aspect-square items-center justify-center overflow-hidden bg-[#F5F7F2] p-5">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={name}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <Package size={40} className="text-gray-300" />
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="line-clamp-2 min-h-10 text-sm font-bold text-gray-800 group-hover:text-green-700">
                      {name}
                    </h3>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="font-extrabold text-green-800">
                        ৳{price}
                      </span>
                      <span className="text-xs text-gray-400">
                        {item.unit || ""}
                      </span>
                    </div>
                  </div>
                </ProductLink>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}

export default function ProductDetailsPage() {
  return (<Suspense fallback={<main className="min-h-screen bg-[#F7F9F5]" />}>{<ProductDetailsPageInner />}</Suspense>);
}

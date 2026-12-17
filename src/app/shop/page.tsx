"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBasket,
  Store,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  PackageSearch,
  X,
  ShoppingCart,
  Zap,
  Check,
  Heart,
} from "lucide-react";
import { addToCart } from "@/lib/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ShopProduct {
  _id: string;
  name: string;
  description?: string;
  categoryId: string;
  categoryName: string;
  image?: string;
  images?: string[];
  price: number;
  discountPrice?: number | null;
  unit: string;
  stock: number;
  storeName: string;
  createdAt: string;
}

interface Category {
  _id: string;
  name: string;
}

interface Pagination {
  currentPage: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

interface ShopResponse {
  success: boolean;
  message: string;
  data?: {
    products: ShopProduct[];
    pagination: Pagination;
  };
}

interface CategoryResponse {
  success: boolean;
  data?: Category[];
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);

export default function ShopPage() {
  const router = useRouter();

  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "error">("success");

  const [addingProductId, setAddingProductId] = useState("");
  const [buyingProductId, setBuyingProductId] = useState("");

  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistBusyId, setWishlistBusyId] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const showNotice = (
    message: string,
    type: "success" | "error" = "success"
  ) => {
    setNotice(message);
    setNoticeType(type);
  };

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories`);
      const result: CategoryResponse = await response.json();

      if (result.success && result.data) {
        setCategories(result.data);
      }
    } catch (error) {
      console.error("Category Fetch Error:", error);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "15",
        sort,
      });

      if (search.trim()) params.set("search", search.trim());
      if (categoryId) params.set("categoryId", categoryId);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);

      const response = await fetch(
        `${API_BASE_URL}/api/shop/products?${params.toString()}`,
        { cache: "no-store" }
      );

      const result: ShopResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Failed to load products");
      }

      setProducts(result.data.products);
      setPagination(result.data.pagination);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryId, minPrice, maxPrice, sort]);

  const fetchWishlist = useCallback(async () => {
    try {
      setWishlistLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/wishlist`, {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) return;

      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setWishlistIds(
          result.data.map((product: { _id: string }) => product._id)
        );
      }
    } catch (error) {
      console.error("Wishlist Fetch Error:", error);
    } finally {
      setWishlistLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
    fetchWishlist();
  }, [fetchCategories, fetchWishlist]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const clearFilters = () => {
    setSearch("");
    setSearchInput("");
    setCategoryId("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
    setPage(1);
  };

  const handleWishlist = async (product: ShopProduct) => {
    if (wishlistBusyId || wishlistLoading) return;

    const isWishlisted = wishlistIds.includes(product._id);

    try {
      setWishlistBusyId(product._id);

      const response = await fetch(
        `${API_BASE_URL}/api/wishlist/${product._id}`,
        {
          method: isWishlisted ? "DELETE" : "POST",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        showNotice(
          result.message || "Unable to update wishlist.",
          "error"
        );
        return;
      }

      setWishlistIds((current) =>
        isWishlisted
          ? current.filter((id) => id !== product._id)
          : [...current, product._id]
      );

      showNotice(
        isWishlisted
          ? `${product.name} removed from wishlist.`
          : `${product.name} added to wishlist.`
      );
    } catch {
      showNotice("Something went wrong. Please try again.", "error");
    } finally {
      setWishlistBusyId("");
    }
  };

  const handleCartClick = async (product: ShopProduct) => {
    if (addingProductId || buyingProductId) return;

    try {
      setAddingProductId(product._id);

      const result = await addToCart(product._id, 1);

      if (!result.success) {
        showNotice(result.message || "Failed to add product to cart.", "error");
        return;
      }

      showNotice(`${product.name} added to your cart successfully.`);
    } catch {
      showNotice("Something went wrong. Please try again.", "error");
    } finally {
      setAddingProductId("");
    }
  };

  const handleBuyNow = async (product: ShopProduct) => {
    if (addingProductId || buyingProductId) return;

    try {
      setBuyingProductId(product._id);

      const result = await addToCart(product._id, 1);

      if (!result.success) {
        showNotice(
          result.message || "Unable to proceed with this product.",
          "error"
        );
        return;
      }

      router.push("/cart");
    } catch {
      showNotice("Something went wrong. Please try again.", "error");
    } finally {
      setBuyingProductId("");
    }
  };

  const hasFilters =
    search !== "" ||
    categoryId !== "" ||
    minPrice !== "" ||
    maxPrice !== "";

  return (
    <div className="min-h-screen bg-[#F7F9F5]">
      <main className="mx-auto max-w-[1500px] px-4 py-4 sm:py-9">
        {/* Search & Categories */}
        <div className="mb-6 rounded-2xl border border-[#E8EDE4] bg-white p-4 shadow-sm">
          <form
            onSubmit={handleSearch}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-[#FAFBF9] p-1.5 focus-within:border-[#39834A]"
          >
            <Search size={19} className="ml-2 shrink-0 text-gray-400" />

            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search fruits, vegetables, dairy products..."
              className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-gray-700 outline-none placeholder:text-gray-400"
            />

            <button
              type="submit"
              className="rounded-lg bg-[#267A3D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1D6330]"
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-[#173B20]">
              Browse Categories
            </h2>
            <span className="text-xs text-gray-400">
              {categories.length} Categories
            </span>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => {
                setCategoryId("");
                setPage(1);
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                !categoryId
                  ? "border-[#267A3D] bg-[#267A3D] text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-[#39834A]"
              }`}
            >
              All Products
            </button>

            {categories.map((category) => (
              <button
                key={category._id}
                onClick={() => {
                  setCategoryId(category._id);
                  setPage(1);
                }}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  categoryId === category._id
                    ? "border-[#267A3D] bg-[#267A3D] text-white"
                    : "border-gray-200 bg-white text-gray-600 hover:border-[#39834A]"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {/* Toolbar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#173B20]">
              All Products
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {pagination?.totalProducts ?? 0} products available
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                showFilters || hasFilters
                  ? "border-[#39834A] bg-[#EDF5E9] text-[#267A3D]"
                  : "border-gray-200 bg-white text-gray-600"
              }`}
            >
              <SlidersHorizontal size={15} />
              Filters
            </button>

            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs font-semibold text-gray-600 outline-none focus:border-[#39834A]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>

            <button
              onClick={fetchProducts}
              disabled={loading}
              className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-500 transition hover:text-[#267A3D] disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {/* Price Filters */}
        {showFilters && (
          <div className="mb-5 flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                Minimum Price
              </label>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder="৳ 0"
                className="w-36 rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#39834A]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-600">
                Maximum Price
              </label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder="৳ 1000"
                className="w-36 rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#39834A]"
              />
            </div>

            <button
              onClick={() => {
                setPage(1);
                setShowFilters(false);
              }}
              disabled={
                (minPrice !== "" && Number(minPrice) < 0) ||
                (maxPrice !== "" && Number(maxPrice) < 0) ||
                (minPrice !== "" &&
                  maxPrice !== "" &&
                  Number(maxPrice) < Number(minPrice))
              }
              className="rounded-lg bg-[#267A3D] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1D6330] disabled:opacity-50"
            >
              Apply Price
            </button>

            <button
              onClick={clearFilters}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Active Filters */}
        {hasFilters && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {search && (
              <span className="rounded-full bg-[#EDF5E9] px-3 py-1.5 text-xs text-[#267A3D]">
                Search: {search}
              </span>
            )}

            {categoryId && (
              <span className="rounded-full bg-[#EDF5E9] px-3 py-1.5 text-xs text-[#267A3D]">
                {categories.find((item) => item._id === categoryId)?.name}
              </span>
            )}

            {(minPrice || maxPrice) && (
              <span className="rounded-full bg-[#EDF5E9] px-3 py-1.5 text-xs text-[#267A3D]">
                ৳{minPrice || "0"} – ৳{maxPrice || "Any"}
              </span>
            )}

            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs font-semibold text-red-500"
            >
              <X size={13} />
              Clear
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-xl border border-gray-100 bg-white"
              >
                <div className="h-36 animate-pulse bg-gray-100" />
                <div className="space-y-3 p-3">
                  <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                  <div className="h-5 w-1/2 animate-pulse rounded bg-gray-100" />
                  <div className="h-8 animate-pulse rounded-lg bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-white px-5 py-14 text-center">
            <PackageSearch size={38} className="mx-auto text-red-400" />
            <h3 className="mt-4 font-bold text-gray-800">
              Unable to Load Products
            </h3>
            <p className="mt-2 text-sm text-gray-500">{error}</p>
            <button
              onClick={fetchProducts}
              className="mt-5 rounded-lg bg-[#267A3D] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && products.length === 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center">
            <PackageSearch size={42} className="mx-auto text-[#39834A]" />
            <h3 className="mt-4 text-lg font-bold text-[#173B20]">
              No Products Found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or filters.
            </p>
            <button
              onClick={clearFilters}
              className="mt-5 rounded-lg bg-[#267A3D] px-5 py-2.5 text-sm font-semibold text-white"
            >
              View All Products
            </button>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {products.map((product) => {
              const imageUrl = product.image || product.images?.[0] || "";

              const discounted =
                typeof product.discountPrice === "number" &&
                product.discountPrice > 0 &&
                product.discountPrice < product.price;

              const discountPercentage = discounted
                ? Math.round(
                    ((product.price - product.discountPrice!) /
                      product.price) *
                      100
                  )
                : 0;

              const isAdding = addingProductId === product._id;
              const isBuying = buyingProductId === product._id;
              const isBusy = Boolean(addingProductId || buyingProductId);

              const isWishlisted = wishlistIds.includes(product._id);
              const isWishlistBusy = wishlistBusyId === product._id;

              return (
                <article
                  key={product._id}
                  className="group min-w-0 overflow-hidden rounded-xl border border-[#E9EEE6] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#B9D5AF] hover:shadow-lg hover:shadow-green-900/[0.06]"
                >
                  <div className="relative flex h-36 items-center justify-center overflow-hidden bg-[#F1F5ED] sm:h-40">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <ShoppingBasket size={42} className="text-[#A7C99C]" />
                    )}

                    {/* Discount Badge */}
                    {discounted && (
                      <span className="absolute left-2 top-2 rounded-md bg-[#E85D3F] px-2 py-1 text-[10px] font-bold text-white">
                        {discountPercentage}% OFF
                      </span>
                    )}

                    {/* Wishlist Button */}
                    <button
                      type="button"
                      onClick={() => handleWishlist(product)}
                      disabled={Boolean(wishlistBusyId) || wishlistLoading}
                      aria-label={
                        isWishlisted
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                      title={
                        isWishlisted
                          ? "Remove from Wishlist"
                          : "Add to Wishlist"
                      }
                      className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-gray-500 shadow-md transition hover:scale-110 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isWishlistBusy ? (
                        <RefreshCw size={17} className="animate-spin" />
                      ) : (
                        <Heart
                          size={18}
                          fill={isWishlisted ? "currentColor" : "none"}
                          className={
                            isWishlisted ? "text-red-500" : "text-gray-500"
                          }
                        />
                      )}
                    </button>

                    {/* Stock Badge */}
                    {product.stock <= 10 && (
                      <span className="absolute bottom-2 left-2 rounded-md bg-white/95 px-2 py-1 text-[10px] font-semibold text-orange-600">
                        Only {product.stock} left
                      </span>
                    )}
                  </div>

                  <div className="p-3">
                    <p className="mb-1 flex items-center gap-1 text-[10px] text-gray-400">
                      <Store size={11} className="shrink-0 text-[#39834A]" />
                      <span className="truncate">
                        {product.storeName || "GreenBasket Store"}
                      </span>
                    </p>

                    <h3 className="truncate text-sm font-bold text-[#173B20]">
                      {product.name}
                    </h3>

                    <p className="mt-1 truncate text-[10px] text-gray-400">
                      {product.categoryName}
                    </p>

                    <div className="mt-3">
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        <span className="text-base font-extrabold text-[#267A3D]">
                          {formatPrice(
                            discounted ? product.discountPrice! : product.price
                          )}
                        </span>

                        {discounted && (
                          <span className="text-[10px] text-gray-400 line-through">
                            {formatPrice(product.price)}
                          </span>
                        )}
                      </div>

                      <p className="mt-0.5 text-[10px] text-gray-400">
                        per {product.unit}
                      </p>
                    </div>

                    {/* Functional Action Buttons */}
                    <div className="mt-3 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCartClick(product)}
                        disabled={isBusy}
                        className="flex items-center justify-center gap-1 rounded-lg border border-[#267A3D] px-1.5 py-2 text-[10px] font-bold text-[#267A3D] transition hover:bg-[#EDF5E9] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isAdding ? (
                          <RefreshCw size={13} className="animate-spin" />
                        ) : (
                          <ShoppingCart size={13} />
                        )}
                        {isAdding ? "Adding..." : "Add Cart"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBuyNow(product)}
                        disabled={isBusy}
                        className="flex items-center justify-center gap-1 rounded-lg bg-[#267A3D] px-1.5 py-2 text-[10px] font-bold text-white transition hover:bg-[#1D6330] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isBuying ? (
                          <RefreshCw size={13} className="animate-spin" />
                        ) : (
                          <Zap size={13} />
                        )}
                        {isBuying ? "Please wait..." : "Buy Now"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading &&
          !error &&
          pagination &&
          pagination.totalPages > 1 && (
            <div className="mt-9 flex items-center justify-center gap-3">
              <button
                disabled={!pagination.hasPrevPage}
                onClick={() => setPage((current) => current - 1)}
                className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 hover:border-[#39834A] disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              <span className="rounded-lg bg-[#267A3D] px-4 py-2.5 text-xs font-bold text-white">
                {pagination.currentPage} / {pagination.totalPages}
              </span>

              <button
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((current) => current + 1)}
                className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-600 hover:border-[#39834A] disabled:opacity-40"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          )}
      </main>

      {/* Feedback Toast */}
      {notice && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-xl px-4 py-3.5 text-sm text-white shadow-2xl ${
            noticeType === "success" ? "bg-[#173B20]" : "bg-red-600"
          }`}
        >
          <Check size={18} className="mt-0.5 shrink-0 text-white" />
          <p>{notice}</p>
          <button
            onClick={() => setNotice("")}
            className="ml-2 text-white/70 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
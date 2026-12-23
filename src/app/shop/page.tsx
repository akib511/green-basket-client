"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search, ShoppingBasket, Store, SlidersHorizontal, ChevronLeft, ChevronRight,
  RefreshCw, PackageSearch, X, ShoppingCart, Zap, Check, Heart, ArrowRight,
} from "lucide-react";
import { addToCart } from "@/lib/api";
import { useAuthGuard } from "@/lib/auth-guard";
import { showToast } from "@/lib/toast";
import ProductLink from "@/components/shared/product-link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Product {
  _id: string;
  name: string;
  categoryName: string;
  image?: string;
  images?: string[];
  price: number;
  discountPrice?: number | null;
  unit: string;
  stock: number;
  storeName: string;
}
interface Category { _id: string; name: string }
interface Pagination {
  currentPage: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

const taka = (n: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency", currency: "BDT", maximumFractionDigits: 0,
  }).format(n);

const solid = "rounded-full bg-[#1F4D33] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#0F2A1C] disabled:cursor-not-allowed disabled:opacity-40 sm:px-6 sm:py-3 sm:text-sm";
const ghost = "rounded-full border border-[#DDE2D6] bg-white px-4 py-2.5 text-xs font-semibold text-[#3D5244] transition hover:border-[#B8924A] disabled:opacity-40 sm:px-5 sm:py-3 sm:text-sm";
const grid = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";

export default function ShopPage() {
  const router = useRouter();
  const { requireLogin, session } = useAuthGuard();
  const sessionRole = (session?.user as { role?: string } | undefined)?.role;
  const isManager = sessionRole === "manager";
  const isAdmin = sessionRole === "admin";
  const canShop = !isManager && !isAdmin;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<{ id: string; type: "add" } | null>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [wishBusy, setWishBusy] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [draft, setDraft] = useState({ min: "", max: "" });
  const [price, setPrice] = useState({ min: "", max: "" });
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => deferInEffect(() => {
    const id = new URLSearchParams(window.location.search).get("categoryId");
    if (id) {
      setCategoryId(id);
      setPage(1);
    }
  }), []);

  const say = (text: string, ok = true, title?: string) =>
    ok
      ? showToast.success(title || "Success", text)
      : showToast.error(title || "Action failed", text);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "15", sort });
      if (search.trim()) params.set("search", search.trim());
      if (categoryId) params.set("categoryId", categoryId);
      if (price.min) params.set("minPrice", price.min);
      if (price.max) params.set("maxPrice", price.max);

      const res = await apiFetch(`${API}/api/shop/products?${params}`, { cache: "no-store" });
      const result = await res.json();

      if (!res.ok || !result.success || !result.data)
        throw new Error(result.message || "Failed to load products");

      setProducts(result.data.products);
      setPagination(result.data.pagination);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load products.");
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryId, price, sort]);

  useEffect(() => deferInEffect(() => { fetchProducts(); }), [fetchProducts]);

  useEffect(() => {
    apiFetch(`${API}/api/categories`)
      .then((r) => r.json())
      .then((r) => r.success && r.data && setCategories(r.data))
      .catch(console.error);

    if (!canShop || !session?.user) return;

    apiFetch(`${API}/api/wishlist`, { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((r) => r?.success && Array.isArray(r.data) &&
        setWishlist(r.data.map((p: { _id: string }) => p._id)))
      .catch(console.error);
  }, [canShop, session?.user]);

  const clearFilters = () => {
    setSearch("");
    setSearchInput("");
    setCategoryId("");
    setDraft({ min: "", max: "" });
    setPrice({ min: "", max: "" });
    setSort("newest");
    setPage(1);
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const toggleWishlist = async (p: Product) => {
    if (wishBusy) return;
    if (!requireLogin("Please log in to save items to your wishlist.")) return;
    if (!canShop) return say("Admins and store managers cannot use wishlist/favorites.", false, "Unavailable");

    const saved = wishlist.includes(p._id);

    try {
      setWishBusy(p._id);
      const res = await apiFetch(`${API}/api/wishlist/${p._id}`, {
        method: saved ? "DELETE" : "POST",
        credentials: "include",
      });
      const result = await res.json();

      if (!res.ok || !result.success)
        return say(result.message || "Unable to update wishlist.", false, "Wishlist update failed");

      setWishlist((ids) =>
        saved ? ids.filter((id) => id !== p._id) : [...ids, p._id]
      );
      say(
        `${p.name} ${saved ? "removed from" : "added to"} wishlist.`,
        true,
        saved ? "Removed from wishlist" : "Added to wishlist",
      );
    } catch {
      say("Something went wrong. Please try again.", false, "Wishlist update failed");
    } finally {
      setWishBusy("");
    }
  };

  const handleAddToCart = async (p: Product) => {
    if (busy) return;
    if (!requireLogin("Please log in to add products to your cart.")) return;
    if (!canShop) return say("Admins and store managers cannot buy or add products to the cart.", false, "Unavailable");

    try {
      setBusy({ id: p._id, type: "add" });
      const result = await addToCart(p._id, 1);
      if (result.code === "LOGIN_REQUIRED") return;
      if (!result.success) return say(result.message || "Failed to add product to cart.", false, "Could not add to cart");
      say(`${p.name} added to your cart.`, true, "Added to cart");
    } catch {
      say("Something went wrong. Please try again.", false, "Could not add to cart");
    } finally {
      setBusy(null);
    }
  };

  const handleBuyNow = (productId: string) => {
    if (!requireLogin("Please log in to continue to checkout.", `/checkout?productId=${encodeURIComponent(productId)}&qty=1`)) return;
    if (!canShop) return say("Admins and store managers cannot buy products.", false, "Unavailable");
    router.push(`/checkout?productId=${encodeURIComponent(productId)}&qty=1`);
  };

  const goTo = (n: number) => {
    setPage(n);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  };

  const badRange = !!draft.min && !!draft.max && Number(draft.max) < Number(draft.min);
  const hasFilters = !!(search || categoryId || price.min || price.max);

  return (
    <div className="min-h-screen bg-[#F7F7F2] text-[#14241A]">
      <style>{`
        @import url("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap");
        .font-display { font-family: "Fraunces", Georgia, serif; }
      `}</style>

      <main className="mx-auto max-w-[1500px] px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
        {/* Compact Hero Banner */}
        {/* Compact Hero Banner — Mobile even smaller */}
<section className="mb-4 grid items-center gap-4 rounded-2xl bg-[#0F2A1C] px-4 py-4 text-[#F6F1E3] sm:mb-5 sm:gap-6 sm:rounded-[24px] sm:px-8 sm:py-8 md:grid-cols-[1.5fr_0.5fr]">
  <div>
    <h1 className="font-display max-w-xl text-xl font-medium leading-tight sm:text-4xl lg:text-5xl">
      Fresh from your local market
    </h1>
    <p className="mt-1.5 max-w-md text-[11px] leading-4 text-[#F6F1E3]/70 sm:mt-3 sm:text-sm sm:leading-6">
      Groceries and everyday essentials from trusted local stores, delivered with care.
    </p>
    <a
      href="#products"
      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#D9B86C] px-4 py-2 text-[11px] font-bold text-[#0F2A1C] hover:bg-[#EBD097] sm:mt-5 sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
    >
      Shop now <ArrowRight size={13} className="sm:hidden" />
      <ArrowRight size={15} className="hidden sm:block" />
    </a>
  </div>

  <div
    aria-hidden="true"
    className="mx-auto hidden h-36 w-32 rounded-t-full border border-[#D9B86C]/50 p-2 md:block lg:h-40 lg:w-36"
  >
    <div className="flex h-full items-center justify-center rounded-t-full bg-gradient-to-b from-[#2C5A3D] to-[#173B28]">
      <ShoppingBasket size={56} strokeWidth={1} className="text-[#D9B86C]" />
    </div>
  </div>
</section>

        {/* Search */}
        <form onSubmit={handleSearch} className="mb-4 flex items-center gap-2 rounded-full border border-[#DDE2D6] bg-white p-1.5 pl-4 focus-within:border-[#B8924A] sm:mb-5 sm:gap-3 sm:p-2 sm:pl-6">
          <Search size={18} className="shrink-0 text-[#1F4D33]" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="What are you looking for today?"
            className="min-w-0 flex-1 bg-transparent text-xs outline-none sm:text-sm"
          />
          <button type="submit" className={solid}>Search</button>
        </form>

        {/* Categories */}
        <nav aria-label="Product categories" className="mb-6 flex gap-2 overflow-x-auto pb-1.5 sm:mb-8">
          {[{ _id: "", name: "All products" }, ...categories].map((c) => (
            <button
              key={c._id || "all"}
              aria-pressed={categoryId === c._id}
              onClick={() => { setCategoryId(c._id); setPage(1); }}
              className={`shrink-0 whitespace-nowrap ${categoryId === c._id ? solid : ghost}`}
            >
              {c.name}
            </button>
          ))}
        </nav>

        <section id="products" className="scroll-mt-20">
          {/* Toolbar */}
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-5">
            <div>
              <h2 className="font-display text-2xl font-medium sm:text-3xl">Discover products</h2>
              <p className="mt-1 text-xs text-gray-500 sm:text-sm">{pagination?.totalProducts ?? 0} products available</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-1.5 ${ghost}`}>
                <SlidersHorizontal size={14} /> Filters
              </button>

              <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className={ghost}>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="price-low">Price: Low-High</option>
                <option value="price-high">Price: High-Low</option>
                <option value="name">Name: A-Z</option>
              </select>

              <button onClick={fetchProducts} disabled={loading} aria-label="Refresh" className={ghost}>
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              </button>

              {hasFilters && (
                <button onClick={clearFilters} className="flex items-center gap-1 text-xs font-bold text-red-600">
                  <X size={13} /> Clear
                </button>
              )}
            </div>
          </div>

          {showFilters && (
            <div className="mb-5 flex flex-wrap items-end gap-3 rounded-2xl border border-[#E4E6DC] bg-white p-4">
              {(["min", "max"] as const).map((key) => (
                <label key={key} className="min-w-[120px] flex-1 text-[11px] font-bold text-gray-600">
                  {key === "min" ? "Min" : "Max"} price (৳)
                  <input
                    type="number"
                    min="0"
                    value={draft[key]}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                    className="mt-1.5 block w-full rounded-full border border-[#DDE2D6] px-3.5 py-2 text-xs outline-none focus:border-[#B8924A]"
                  />
                </label>
              ))}

              <button
                disabled={badRange || Number(draft.min) < 0 || Number(draft.max) < 0}
                onClick={() => { setPrice(draft); setPage(1); setShowFilters(false); }}
                className={solid}
              >
                Apply
              </button>
            </div>
          )}

          {loading ? (
            <div className={grid}>
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-[#E9ECE2]" />
              ))}
            </div>
          ) : error || products.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E6DC] bg-white px-4 py-14 text-center">
              <PackageSearch size={38} className="mx-auto text-[#B8924A]" />
              <h3 className="font-display mt-3 text-xl sm:text-2xl">{error ? "Unable to load products" : "No products found"}</h3>
              <p className="mt-1.5 text-xs text-gray-500 sm:text-sm">{error || "Try changing your search or filters."}</p>
              <button onClick={error ? fetchProducts : clearFilters} className={`mt-4 ${solid}`}>
                {error ? "Try again" : "View all products"}
              </button>
            </div>
          ) : (
            <div className={grid}>
              {products.map((p) => {
                const image = p.image || p.images?.[0];
                const sale = !!p.discountPrice && p.discountPrice < p.price ? p.discountPrice : null;
                const saved = wishlist.includes(p._id);

                return (
                  <article
                    key={p._id}
                    className="group relative flex flex-col rounded-[18px] border border-[#E4E6DC] bg-white p-2.5 transition duration-300 hover:border-[#B8924A] hover:shadow-[0_16px_30px_-18px_rgba(15,42,28,0.3)]"
                  >
                    <ProductLink
                      href={`/shop/${p._id}`}
                      className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[#F0F2EA]"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={p.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <ShoppingBasket size={44} strokeWidth={1} className="text-[#9DB093]" />
                      )}
                    </ProductLink>

                    {sale !== null && (
                      <span className="absolute left-4 top-4 rounded-full bg-[#B4432F] px-2 py-0.5 text-[9px] font-bold text-white sm:px-2.5 sm:py-1 sm:text-[10px]">
                        {Math.round((1 - sale / p.price) * 100)}% off
                      </span>
                    )}

                    <button
                      onClick={() => toggleWishlist(p)}
                      disabled={!!wishBusy}
                      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                      className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow sm:h-8 sm:w-8"
                    >
                      <Heart
                        size={14}
                        fill={saved ? "currentColor" : "none"}
                        className={saved ? "text-red-500" : "text-gray-500"}
                      />
                    </button>

                    <div className="flex flex-1 flex-col px-0.5 pt-2">
                      <p className="flex items-center gap-1 text-[10px] text-gray-500">
                        <Store size={10} className="shrink-0" />
                        <span className="truncate">{p.storeName || "GreenBasket Store"}</span>
                      </p>

                      <ProductLink href={`/shop/${p._id}`}>
                        <h3 className="font-display mt-1 line-clamp-2 min-h-[36px] text-[13px] font-semibold leading-tight sm:text-sm">
                          {p.name}
                        </h3>
                      </ProductLink>

                      <p className="mt-0.5 text-[10px] text-[#5B7A4E]">{p.categoryName}</p>

                      <p className="mt-2 flex flex-wrap items-baseline gap-1.5">
                        <span className="text-sm font-extrabold sm:text-base">{taka(sale ?? p.price)}</span>
                        {sale !== null && <s className="text-[10px] text-gray-400">{taka(p.price)}</s>}
                      </p>

                      <p className="text-[10px] text-gray-400">
                        per {p.unit}
                        {p.stock <= 10 && (
                          <span className="ml-1.5 font-bold text-orange-600">
                            {p.stock <= 0 ? "Out of stock" : `Only ${p.stock} left`}
                          </span>
                        )}
                      </p>

                      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                        <button
                          onClick={() => handleAddToCart(p)}
                          disabled={!!busy || p.stock <= 0}
                          className="flex items-center justify-center gap-1 rounded-full border border-[#1F4D33] py-1.5 text-[10px] font-bold text-[#1F4D33] transition hover:bg-[#1F4D33]/5 disabled:opacity-40 sm:py-2 sm:text-[11px]"
                        >
                          {busy?.id === p._id ? (
                            <RefreshCw size={12} className="animate-spin" />
                          ) : (
                            <ShoppingCart size={12} />
                          )}
                          Add
                        </button>

                        <button
                          onClick={() => handleBuyNow(p._id)}
                          disabled={p.stock <= 0}
                          className="flex items-center justify-center gap-1 rounded-full border border-[#1F4D33] bg-[#1F4D33] py-1.5 text-[10px] font-bold text-white transition hover:bg-[#0F2A1C] disabled:opacity-40 sm:py-2 sm:text-[11px]"
                        >
                          <Zap size={12} />
                          Buy
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && !error && pagination && pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3 sm:mt-10">
              <button disabled={!pagination.hasPrevPage} onClick={() => goTo(page - 1)} aria-label="Previous page" className={ghost}>
                <ChevronLeft size={16} />
              </button>

              <span className="text-xs font-bold sm:text-sm">{pagination.currentPage} / {pagination.totalPages}</span>

              <button disabled={!pagination.hasNextPage} onClick={() => goTo(page + 1)} aria-label="Next page" className={ghost}>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>
      </main>

    </div>
  );
}
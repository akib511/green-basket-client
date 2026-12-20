"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search, ShoppingBasket, Store, SlidersHorizontal, ChevronLeft, ChevronRight,
  RefreshCw, PackageSearch, X, ShoppingCart, Zap, Check, Heart, ArrowRight,
} from "lucide-react";
import { addToCart } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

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

const solid = "rounded-full bg-[#1F4D33] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0F2A1C] disabled:cursor-not-allowed disabled:opacity-40";
const ghost = "rounded-full border border-[#DDE2D6] bg-white px-5 py-3 text-sm font-semibold text-[#3D5244] transition hover:border-[#B8924A] disabled:opacity-40";
const grid = "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5";

export default function ShopPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const sessionRole = (session?.user as { role?: string } | undefined)?.role;
  const isManager = sessionRole === "manager";
  const isAdmin = sessionRole === "admin";
  const canShop = !isManager && !isAdmin;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);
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

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("categoryId");
    if (id) {
      setCategoryId(id);
      setPage(1);
    }
  }, []);

  const say = (text: string, ok = true) => setNotice({ text, ok });

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "15", sort });
      if (search.trim()) params.set("search", search.trim());
      if (categoryId) params.set("categoryId", categoryId);
      if (price.min) params.set("minPrice", price.min);
      if (price.max) params.set("maxPrice", price.max);

      const res = await fetch(`${API}/api/shop/products?${params}`, { cache: "no-store" });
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

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    fetch(`${API}/api/categories`)
      .then((r) => r.json())
      .then((r) => r.success && r.data && setCategories(r.data))
      .catch(console.error);

    if (!canShop) {
      return;
    }

    fetch(`${API}/api/wishlist`, { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((r) => r?.success && Array.isArray(r.data) &&
        setWishlist(r.data.map((p: { _id: string }) => p._id)))
      .catch(console.error);
  }, [canShop]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(t);
  }, [notice]);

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
    if (!canShop) {
      say("Admins and store managers cannot use wishlist/favorites.", false);
      return;
    }

    const saved = wishlist.includes(p._id);

    try {
      setWishBusy(p._id);

      const res = await fetch(`${API}/api/wishlist/${p._id}`, {
        method: saved ? "DELETE" : "POST",
        credentials: "include",
      });

      const result = await res.json();

      if (!res.ok || !result.success)
        return say(result.message || "Unable to update wishlist.", false);

      setWishlist((ids) =>
        saved ? ids.filter((id) => id !== p._id) : [...ids, p._id]
      );

      say(`${p.name} ${saved ? "removed from" : "added to"} wishlist.`);
    } catch {
      say("Something went wrong. Please try again.", false);
    } finally {
      setWishBusy("");
    }
  };

  // Add to Cart: শুধু Cart-এ product যোগ করবে।
  const handleAddToCart = async (p: Product) => {
    if (busy) return;
    if (!canShop) {
      say("Admins and store managers cannot buy or add products to the cart.", false);
      return;
    }

    try {
      setBusy({ id: p._id, type: "add" });

      const result = await addToCart(p._id, 1);

      if (!result.success)
        return say(result.message || "Failed to add product to cart.", false);

      say(`${p.name} added to your cart.`);
    } catch {
      say("Something went wrong. Please try again.", false);
    } finally {
      setBusy(null);
    }
  };

  // Buy Now: checkout this product directly without changing the cart.
  const handleBuyNow = (productId: string) => {
    if (!canShop) {
      say("Admins and store managers cannot buy products.", false);
      return;
    }
    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/shop/${productId}`)}`);
      return;
    }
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

      <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="mb-6 grid items-center gap-10 rounded-[32px] bg-[#0F2A1C] px-6 py-12 text-[#F6F1E3] sm:px-12 sm:py-16 md:grid-cols-[1.4fr_0.6fr]">
          <div>
            <h1 className="font-display max-w-2xl text-4xl font-medium leading-[1.05] sm:text-6xl lg:text-7xl">
              Fresh from your local market
            </h1>
            <p className="mt-6 max-w-md leading-7 text-[#F6F1E3]/70">
              Groceries and everyday essentials from trusted local stores, delivered with care.
            </p>
            <a href="#products" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#D9B86C] px-7 py-3.5 text-sm font-bold text-[#0F2A1C] hover:bg-[#EBD097]">
              Shop now <ArrowRight size={17} />
            </a>
          </div>

          <div aria-hidden="true" className="mx-auto hidden h-72 w-56 rounded-t-full border border-[#D9B86C]/50 p-3 md:block">
            <div className="flex h-full items-center justify-center rounded-t-full bg-gradient-to-b from-[#2C5A3D] to-[#173B28]">
              <ShoppingBasket size={100} strokeWidth={0.8} className="text-[#D9B86C]" />
            </div>
          </div>
        </section>

        {/* Search */}
        <form onSubmit={handleSearch} className="mb-6 flex items-center gap-3 rounded-full border border-[#DDE2D6] bg-white p-2 pl-6 focus-within:border-[#B8924A]">
          <Search size={20} className="shrink-0 text-[#1F4D33]" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="What are you looking for today?"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          <button type="submit" className={solid}>Search</button>
        </form>

        {/* Categories */}
        <nav aria-label="Product categories" className="mb-12 flex gap-2 overflow-x-auto pb-2">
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

        <section id="products" className="scroll-mt-24">
          {/* Toolbar */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-medium sm:text-4xl">Discover products</h2>
              <p className="mt-2 text-sm text-gray-500">{pagination?.totalProducts ?? 0} products available</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 ${ghost}`}>
                <SlidersHorizontal size={16} /> Filters
              </button>

              <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className={ghost}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>

              <button onClick={fetchProducts} disabled={loading} aria-label="Refresh" className={ghost}>
                <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              </button>

              {hasFilters && (
                <button onClick={clearFilters} className="flex items-center gap-1 text-sm font-bold text-red-600">
                  <X size={14} /> Clear all
                </button>
              )}
            </div>
          </div>

          {showFilters && (
            <div className="mb-6 flex flex-wrap items-end gap-4 rounded-3xl border border-[#E4E6DC] bg-white p-5">
              {(["min", "max"] as const).map((key) => (
                <label key={key} className="flex-1 text-xs font-bold text-gray-600">
                  {key === "min" ? "Minimum" : "Maximum"} price (৳)
                  <input
                    type="number"
                    min="0"
                    value={draft[key]}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                    className="mt-2 block w-full rounded-full border border-[#DDE2D6] px-4 py-3 text-sm outline-none focus:border-[#B8924A]"
                  />
                </label>
              ))}

              <button
                disabled={badRange || Number(draft.min) < 0 || Number(draft.max) < 0}
                onClick={() => { setPrice(draft); setPage(1); setShowFilters(false); }}
                className={solid}
              >
                Apply filters
              </button>
            </div>
          )}

          {loading ? (
            <div className={grid}>
              {Array.from({ length: 10 }, (_, i) => (
                <div key={i} className="aspect-[3/5] animate-pulse rounded-[22px] bg-[#E9ECE2]" />
              ))}
            </div>
          ) : error || products.length === 0 ? (
            <div className="rounded-3xl border border-[#E4E6DC] bg-white px-5 py-20 text-center">
              <PackageSearch size={44} className="mx-auto text-[#B8924A]" />
              <h3 className="font-display mt-4 text-2xl">{error ? "Unable to load products" : "No products found"}</h3>
              <p className="mt-2 text-sm text-gray-500">{error || "Try changing your search or filters."}</p>
              <button onClick={error ? fetchProducts : clearFilters} className={`mt-6 ${solid}`}>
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
                  <article key={p._id} className="group relative flex flex-col rounded-[22px] border border-[#E4E6DC] bg-white p-3 transition duration-300 hover:border-[#B8924A] hover:shadow-[0_20px_40px_-20px_rgba(15,42,28,0.3)]">
                    <Link href={`/shop/${p._id}`} className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-[#F0F2EA]">
                      {image ? (
                        <img src={image} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                      ) : (
                        <ShoppingBasket size={60} strokeWidth={1} className="text-[#9DB093]" />
                      )}
                    </Link>

                    {sale !== null && (
                      <span className="absolute left-5 top-5 rounded-full bg-[#B4432F] px-2.5 py-1 text-[10px] font-bold text-white">
                        {Math.round((1 - sale / p.price) * 100)}% off
                      </span>
                    )}

                    <button
                      onClick={() => toggleWishlist(p)}
                      disabled={!!wishBusy}
                      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                      className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow"
                    >
                      <Heart size={16} fill={saved ? "currentColor" : "none"} className={saved ? "text-red-500" : "text-gray-500"} />
                    </button>

                    <div className="flex flex-1 flex-col px-1 pt-3">
                      <p className="flex items-center gap-1.5 text-[11px] text-gray-500">
                        <Store size={11} className="shrink-0" />
                        <span className="truncate">{p.storeName || "GreenBasket Store"}</span>
                      </p>

                      <Link href={`/shop/${p._id}`}>
                        <h3 className="font-display mt-2 line-clamp-2 min-h-[42px] text-[15px] font-semibold leading-snug">{p.name}</h3>
                      </Link>

                      <p className="mt-1 text-[11px] text-[#5B7A4E]">{p.categoryName}</p>

                      <p className="mt-3 flex flex-wrap items-baseline gap-2">
                        <span className="text-lg font-extrabold">{taka(sale ?? p.price)}</span>
                        {sale !== null && <s className="text-xs text-gray-400">{taka(p.price)}</s>}
                      </p>

                      <p className="text-[11px] text-gray-400">
                        per {p.unit}
                        {p.stock <= 10 && (
                          <span className="ml-2 font-bold text-orange-600">
                            {p.stock <= 0 ? "Out of stock" : `Only ${p.stock} left`}
                          </span>
                        )}
                      </p>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          onClick={() => handleAddToCart(p)}
                          disabled={!!busy || p.stock <= 0}
                          className="flex items-center justify-center gap-1 rounded-full border border-[#1F4D33] py-2.5 text-[11px] font-bold text-[#1F4D33] disabled:opacity-40"
                        >
                          {busy?.id === p._id ? (
                            <RefreshCw size={13} className="animate-spin" />
                          ) : (
                            <ShoppingCart size={13} />
                          )}
                          Add
                        </button>

                        <button
                          onClick={() => handleBuyNow(p._id)}
                          disabled={p.stock <= 0}
                          className="flex items-center justify-center gap-1 rounded-full border border-[#1F4D33] bg-[#1F4D33] py-2.5 text-[11px] font-bold text-white disabled:opacity-40"
                        >
                          <Zap size={13} />
                          Buy now
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && !error && pagination && pagination.totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-3">
              <button disabled={!pagination.hasPrevPage} onClick={() => goTo(page - 1)} aria-label="Previous page" className={ghost}>
                <ChevronLeft size={16} />
              </button>

              <span className="text-sm font-bold">{pagination.currentPage} / {pagination.totalPages}</span>

              <button disabled={!pagination.hasNextPage} onClick={() => goTo(page + 1)} aria-label="Next page" className={ghost}>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>
      </main>

      {notice && (
        <div role="status" className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-2xl px-5 py-4 text-sm font-semibold text-white shadow-2xl ${notice.ok ? "bg-[#0F2A1C]" : "bg-red-600"}`}>
          {notice.ok ? <Check size={18} /> : <X size={18} />}
          <p>{notice.text}</p>
        </div>
      )}
    </div>
  );
}
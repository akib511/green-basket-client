"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Crown,
  Flame,
  Gift,
  Heart,
  Lock,
  PackagePlus,
  Percent,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import OfferSpotlightHero from "@/components/customer/offers/offer-spotlight-hero";
import VoucherWallet from "@/components/customer/offers/voucher-wallet";
import DealDetailModal from "@/components/customer/offers/deal-detail-modal";
import {
  COUPON_VOUCHERS,
  CURATED_BUNDLES,
  CUSTOMER_SAVINGS_SUMMARY,
  FLASH_OFFER_DEALS,
  HERO_SPOTLIGHT_OFFER,
  LOYALTY_PERKS,
  OFFER_CATEGORIES,
  type CouponVoucher,
  type CuratedBundle,
  type OfferCategory,
  type OfferDeal,
} from "@/data/customer-offers";

type SortOption = "featured" | "discount" | "price-low" | "ending-soon";

const summaryIcons = {
  "saved-month": Wallet,
  "active-vouchers": Tag,
  "loyalty-points": Sparkles,
  "free-deliveries": Truck,
} as const;

export default function CustomerOffersPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<OfferCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [showClaimedOnly, setShowClaimedOnly] = useState(false);

  const [heroClaimed, setHeroClaimed] = useState(false);
  const [claimedVouchers, setClaimedVouchers] = useState<string[]>([
    "v-fresh25",
  ]);
  const [claimedDeals, setClaimedDeals] = useState<string[]>(["deal-1"]);
  const [addedBundles, setAddedBundles] = useState<string[]>([]);
  const [savedFavorites, setSavedFavorites] = useState<string[]>([
    "deal-1",
    "deal-4",
  ]);

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeModalDeal, setActiveModalDeal] = useState<OfferDeal | null>(null);

  const triggerToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 2600);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; still show feedback.
    }
    setCopiedCode(code);
    triggerToast(`Promo code ${code} copied to clipboard`);
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev));
    }, 2000);
  };

  const handleToggleHeroClaim = () => {
    setHeroClaimed((prev) => {
      const next = !prev;
      triggerToast(
        next
          ? `${HERO_SPOTLIGHT_OFFER.code} applied to your savings basket`
          : `${HERO_SPOTLIGHT_OFFER.code} removed from basket`,
      );
      return next;
    });
  };

  const handleToggleVoucher = (voucher: CouponVoucher) => {
    setClaimedVouchers((prev) => {
      const exists = prev.includes(voucher.id);
      const next = exists
        ? prev.filter((id) => id !== voucher.id)
        : [...prev, voucher.id];
      triggerToast(
        exists
          ? `Removed coupon ${voucher.code}`
          : `Coupon ${voucher.code} applied to next checkout`,
      );
      return next;
    });
  };

  const handleToggleDeal = (deal: OfferDeal) => {
    setClaimedDeals((prev) => {
      const exists = prev.includes(deal.id);
      const next = exists
        ? prev.filter((id) => id !== deal.id)
        : [...prev, deal.id];
      triggerToast(
        exists
          ? `Removed ${deal.title} from claimed offers`
          : `${deal.title} claimed (-${deal.discountPercent}%)`,
      );
      return next;
    });
  };

  const handleToggleBundle = (bundle: CuratedBundle) => {
    setAddedBundles((prev) => {
      const exists = prev.includes(bundle.id);
      const next = exists
        ? prev.filter((id) => id !== bundle.id)
        : [...prev, bundle.id];
      triggerToast(
        exists
          ? `Removed ${bundle.title}`
          : `${bundle.title} added ($${bundle.bundlePrice.toFixed(2)})`,
      );
      return next;
    });
  };

  const handleToggleFavorite = (dealId: string) => {
    setSavedFavorites((prev) =>
      prev.includes(dealId)
        ? prev.filter((id) => id !== dealId)
        : [...prev, dealId],
    );
  };

  const filteredDeals = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = FLASH_OFFER_DEALS.filter((deal) => {
      if (selectedCategory !== "All" && deal.category !== selectedCategory) {
        return false;
      }
      if (showClaimedOnly && !claimedDeals.includes(deal.id)) {
        return false;
      }
      if (!query) return true;
      return (
        deal.title.toLowerCase().includes(query) ||
        deal.subtitle.toLowerCase().includes(query) ||
        deal.storeName.toLowerCase().includes(query) ||
        deal.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    });

    const sorted = [...list];
    if (sortBy === "discount") {
      sorted.sort((a, b) => b.discountPercent - a.discountPercent);
    } else if (sortBy === "price-low") {
      sorted.sort((a, b) => a.offerPrice - b.offerPrice);
    } else if (sortBy === "ending-soon") {
      sorted.sort((a, b) => a.endsInHours - b.endsInHours);
    }
    return sorted;
  }, [selectedCategory, searchQuery, sortBy, showClaimedOnly, claimedDeals]);

  const activeSavingsEstimate = useMemo(() => {
    const heroVal = heroClaimed ? HERO_SPOTLIGHT_OFFER.savingsEstimate : 0;
    const voucherVal = COUPON_VOUCHERS.filter((v) =>
      claimedVouchers.includes(v.id),
    ).reduce((sum, v) => sum + v.estimatedValue, 0);
    const dealVal = FLASH_OFFER_DEALS.filter((d) =>
      claimedDeals.includes(d.id),
    ).reduce((sum, d) => sum + (d.originalPrice - d.offerPrice), 0);
    const bundleVal = CURATED_BUNDLES.filter((b) =>
      addedBundles.includes(b.id),
    ).reduce((sum, b) => sum + (b.regularPrice - b.bundlePrice), 0);

    return heroVal + voucherVal + dealVal + bundleVal;
  }, [heroClaimed, claimedVouchers, claimedDeals, addedBundles]);

  const activeCount =
    (heroClaimed ? 1 : 0) +
    claimedVouchers.length +
    claimedDeals.length +
    addedBundles.length;

  return (
    <div className="space-y-8 pb-10">
      {/* Top Page Header + Live Savings Summary */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            <Sparkles size={13} />
            Curated For Your Basket
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#143524] sm:text-3xl">
            Exclusive Member Offers
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Flash grocery drops, claimable promo vouchers, and farm-fresh
            bundles tailored to your Gold membership.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200/80 bg-white px-4 py-2.5 shadow-xs">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Percent size={17} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Active Basket Savings ({activeCount})
              </p>
              <p className="text-sm font-extrabold text-[#143524]">
                Est. ${activeSavingsEstimate.toFixed(2)} off next order
              </p>
            </div>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-2xl bg-[#143524] px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#1d4c34]"
          >
            <ShoppingBag size={15} />
            Shop All Items
          </Link>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CUSTOMER_SAVINGS_SUMMARY.map((item) => {
          const Icon =
            summaryIcons[item.id as keyof typeof summaryIcons] || Sparkles;
          return (
            <div
              key={item.id}
              className="group rounded-2xl border border-emerald-100/80 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md hover:shadow-emerald-950/5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-500">
                  {item.label}
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                  <Icon size={17} />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold tracking-tight text-[#143524]">
                {item.value}
              </p>
              <p className="mt-1 text-xs font-medium text-emerald-700">
                {item.trend}
              </p>
            </div>
          );
        })}
      </section>

      {/* Hero Spotlight Banner */}
      <OfferSpotlightHero
        isClaimed={heroClaimed}
        onClaimToggle={handleToggleHeroClaim}
        onCopyCode={handleCopyCode}
        copiedCode={copiedCode}
      />

      {/* Claimable Voucher Wallet */}
      <VoucherWallet
        vouchers={COUPON_VOUCHERS}
        claimedIds={claimedVouchers}
        copiedCode={copiedCode}
        onToggleClaim={handleToggleVoucher}
        onCopyCode={handleCopyCode}
      />

      {/* Flash Deals & Filtered Grid */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600">
              <Flame size={14} />
              Limited-Time Drops
            </div>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-[#143524] sm:text-2xl">
              Today&apos;s Flash Deals &amp; Fresh Picks
            </h3>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex w-full items-center gap-2 rounded-xl border border-emerald-100 bg-white px-3.5 py-2.5 shadow-2xs sm:w-64">
              <Search size={15} className="text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search deals, farms, organic..."
                className="w-full bg-transparent text-xs text-gray-800 outline-none placeholder:text-gray-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort offers"
              className="rounded-xl border border-emerald-100 bg-white px-3.5 py-2.5 text-xs font-semibold text-gray-700 outline-none transition hover:border-emerald-300"
            >
              <option value="featured">Sort: Featured</option>
              <option value="discount">Biggest Discount</option>
              <option value="price-low">Price: Low to High</option>
              <option value="ending-soon">Ending Soonest</option>
            </select>

            <button
              type="button"
              onClick={() => setShowClaimedOnly((prev) => !prev)}
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                showClaimedOnly
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-emerald-100 bg-white text-gray-700 hover:border-emerald-300"
              }`}
            >
              Claimed ({claimedDeals.length})
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {OFFER_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                  active
                    ? "bg-[#143524] text-white shadow-sm"
                    : "border border-emerald-100 bg-white text-gray-600 hover:border-emerald-300 hover:text-[#143524]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Deals Grid */}
        {filteredDeals.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-emerald-200 bg-white px-6 py-14 text-center">
            <Tag size={28} className="text-emerald-600" />
            <h4 className="mt-3 text-base font-bold text-[#143524]">
              No matching offers found
            </h4>
            <p className="mt-1 max-w-sm text-xs text-gray-500">
              Try clearing your search or switching back to all categories to
              explore active deals.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
                setShowClaimedOnly(false);
              }}
              className="mt-4 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredDeals.map((deal) => {
              const isClaimed = claimedDeals.includes(deal.id);
              const isFav = savedFavorites.includes(deal.id);
              const urgent = deal.claimedPercent >= 80;

              return (
                <article
                  key={deal.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-100/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-950/5"
                >
                  {/* Image Header */}
                  <div className="relative h-48 w-full overflow-hidden bg-emerald-50">
                    <Image
                      src={deal.image}
                      alt={deal.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

                    {/* Top Badges */}
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded-full bg-[#B7F36B] px-2.5 py-1 text-[11px] font-extrabold text-[#103D2A] shadow-xs">
                        -{deal.discountPercent}%
                      </span>
                      <span className="rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm">
                        {deal.badge}
                      </span>
                    </div>

                    {/* Favorite Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(deal.id)}
                      aria-label={
                        isFav ? "Remove from wishlist" : "Save to wishlist"
                      }
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-xs transition hover:scale-105 hover:text-rose-500"
                    >
                      <Heart
                        size={15}
                        className={isFav ? "fill-rose-500 text-rose-500" : ""}
                      />
                    </button>

                    {/* Bottom Store & Time */}
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-medium text-white">
                      <span className="truncate rounded-full bg-black/45 px-2.5 py-0.5 backdrop-blur-sm">
                        {deal.storeName}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 backdrop-blur-sm">
                        <Clock size={11} />
                        {deal.endsInHours}h left
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-emerald-700">
                          {deal.category}
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-gray-700">
                          <Star
                            size={12}
                            className="fill-amber-400 text-amber-400"
                          />
                          {deal.rating}
                          <span className="font-normal text-gray-400">
                            ({deal.reviews})
                          </span>
                        </span>
                      </div>

                      <h4 className="mt-1.5 line-clamp-1 text-base font-bold text-[#143524]">
                        {deal.title}
                      </h4>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-gray-500">
                        {deal.subtitle}
                      </p>

                      {/* Claimed Progress */}
                      <div className="mt-3.5">
                        <div className="mb-1 flex items-center justify-between text-[10px] font-semibold">
                          <span
                            className={
                              urgent ? "text-amber-700" : "text-gray-500"
                            }
                          >
                            {urgent ? "Almost gone" : "Offer availability"}
                          </span>
                          <span className="text-gray-700">
                            {deal.claimedPercent}% claimed
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                          <div
                            className={`h-full rounded-full transition-all ${
                              urgent
                                ? "bg-gradient-to-r from-amber-500 to-orange-500"
                                : "bg-gradient-to-r from-[#2AA88A] to-[#76D75F]"
                            }`}
                            style={{ width: `${deal.claimedPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Price & Actions */}
                    <div className="mt-4 border-t border-gray-100 pt-3.5">
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-extrabold text-[#143524]">
                            ${deal.offerPrice.toFixed(2)}
                          </span>
                          <span className="text-xs text-gray-400 line-through">
                            ${deal.originalPrice.toFixed(2)}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-gray-500">
                          {deal.unit}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveModalDeal(deal)}
                          className="rounded-xl border border-emerald-100 bg-emerald-50/60 px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleDeal(deal)}
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                            isClaimed
                              ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                              : "bg-gradient-to-r from-[#166534] to-[#2AA88A] text-white shadow-xs hover:opacity-95"
                          }`}
                        >
                          {isClaimed ? (
                            <>
                              <Check size={14} strokeWidth={2.5} />
                              Claimed
                            </>
                          ) : (
                            "Claim Offer"
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Curated Value Bundles */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <PackagePlus size={14} />
              Curated Grocery Boxes
            </div>
            <h3 className="mt-1 text-xl font-bold tracking-tight text-[#143524] sm:text-2xl">
              Chef &amp; Family Value Bundles
            </h3>
          </div>
          <span className="text-xs font-medium text-gray-500">
            Pre-packed farm combinations with automatic bundle pricing
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {CURATED_BUNDLES.map((bundle) => {
            const isAdded = addedBundles.includes(bundle.id);
            const saveAmount = (
              bundle.regularPrice - bundle.bundlePrice
            ).toFixed(2);

            return (
              <div
                key={bundle.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-emerald-100/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-950/5"
              >
                <div className="relative h-44 w-full bg-emerald-50">
                  <Image
                    src={bundle.image}
                    alt={bundle.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-full bg-[#B7F36B] px-3 py-1 text-[11px] font-extrabold text-[#103D2A]">
                      {bundle.badge}
                    </span>
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-[#103D2A]">
                      {bundle.serves}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <h4 className="text-lg font-extrabold">{bundle.title}</h4>
                    <p className="text-xs text-white/85">{bundle.tagline}</p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      Included inside
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {bundle.items.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border border-emerald-100 bg-emerald-50/50 px-2.5 py-1 text-[11px] font-medium text-[#18452E]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-extrabold text-[#143524]">
                          ${bundle.bundlePrice.toFixed(2)}
                        </span>
                        <span className="text-xs text-gray-400 line-through">
                          ${bundle.regularPrice.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-emerald-700">
                        You save ${saveAmount} • {bundle.deliveryNote}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleBundle(bundle)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                        isAdded
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          : "bg-[#143524] text-white hover:bg-[#1e5037]"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check size={14} strokeWidth={2.5} />
                          Added
                        </>
                      ) : (
                        <>
                          Add Box
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Loyalty Tier Perks Section */}
      <section
        id="loyalty-perks"
        className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col justify-between gap-5 border-b border-emerald-100/80 pb-6 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              <Crown size={13} />
              GreenClub Membership
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-[#143524] sm:text-2xl">
              Your Gold Tier Rewards &amp; Upcoming Perks
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              You have <span className="font-bold text-[#143524]">1,420 pts</span>
              . Earn 580 more points to unlock Emerald VIP status.
            </p>
          </div>

          <div className="w-full max-w-sm rounded-2xl border border-emerald-100 bg-[#F7FAF7] p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#143524]">
              <span>Gold (1,420 pts)</span>
              <span className="text-emerald-700">Emerald VIP (2,000 pts)</span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
              <div className="h-full w-[71%] rounded-full bg-gradient-to-r from-[#166534] via-[#2AA88A] to-[#76D75F]" />
            </div>
            <p className="mt-2 text-[11px] text-gray-500">
              71% towards your complimentary Monthly Chef Mystery Crate
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LOYALTY_PERKS.map((perk) => (
            <div
              key={perk.id}
              className={`rounded-2xl border p-4 transition ${
                perk.unlocked
                  ? "border-emerald-100 bg-emerald-50/40"
                  : "border-dashed border-gray-200 bg-gray-50/60"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    perk.unlocked
                      ? "bg-emerald-600 text-white"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {perk.unlocked ? <Check size={11} /> : <Lock size={11} />}
                  {perk.tierLabel}
                </span>
                <Gift
                  size={16}
                  className={perk.unlocked ? "text-emerald-700" : "text-gray-400"}
                />
              </div>
              <h4 className="mt-3 text-sm font-bold text-[#143524]">
                {perk.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                {perk.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Deal Detail Quick-View Modal */}
      <DealDetailModal
        deal={activeModalDeal}
        open={Boolean(activeModalDeal)}
        onOpenChange={(open) => {
          if (!open) setActiveModalDeal(null);
        }}
        isClaimed={
          activeModalDeal ? claimedDeals.includes(activeModalDeal.id) : false
        }
        copiedCode={copiedCode}
        onToggleClaim={handleToggleDeal}
        onCopyCode={handleCopyCode}
      />

      {/* Interactive Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border border-emerald-700/20 bg-[#103D2A] px-4 py-3 text-xs font-semibold text-white shadow-2xl shadow-emerald-950/30 animate-in fade-in slide-in-from-bottom-3"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B7F36B] text-[#103D2A]">
            <Check size={12} strokeWidth={3} />
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  Crown,
  Medal,
  ShoppingBag,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import {
  API_BASE_URL,
  fetchTopCustomers,
  type TopCustomer,
} from "@/lib/api";

function getImageUrl(photoURL?: string) {
  if (!photoURL) return "";

  if (photoURL.startsWith("http")) return photoURL;

  return `${API_BASE_URL}${photoURL.startsWith("/") ? "" : "/"}${photoURL}`;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

const rankStyles = [
  {
    label: "1st Place",
    badge: "bg-amber-400 text-amber-950",
    border: "border-amber-300",
    icon: Crown,
    iconColor: "text-amber-500",
    background: "from-amber-100 to-yellow-50",
  },
  {
    label: "2nd Place",
    badge: "bg-slate-200 text-slate-800",
    border: "border-slate-300",
    icon: Medal,
    iconColor: "text-slate-500",
    background: "from-slate-100 to-gray-50",
  },
  {
    label: "3rd Place",
    badge: "bg-orange-200 text-orange-900",
    border: "border-orange-300",
    icon: Medal,
    iconColor: "text-orange-600",
    background: "from-orange-100 to-amber-50",
  },
  {
    label: "Top 4",
    badge: "bg-green-100 text-green-800",
    border: "border-green-200",
    icon: Trophy,
    iconColor: "text-green-600",
    background: "from-green-100 to-emerald-50",
  },
];

function CustomerSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="aspect-[4/3] w-full bg-gray-200" />
      <div className="p-5">
        <div className="h-4 w-28 rounded bg-gray-200" />
        <div className="mt-3 h-3 w-24 rounded bg-gray-100" />
      </div>
    </div>
  );
}

export default function TopCustomers() {
  const [customers, setCustomers] = useState<TopCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const loadCustomers = async () => {
      const response = await fetchTopCustomers();

      if (response.success && response.data) {
        setCustomers(response.data.customers.slice(0, 4));
      }

      setLoading(false);
    };

    loadCustomers();
  }, []);

  // Mobile Auto Carousel
  useEffect(() => {
    if (customers.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((previous) => (previous + 1) % customers.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [customers.length]);

  return (
    <section className="bg-white py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-700">
            <Sparkles size={14} />
            Our Top Customers
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Our Most Valued Customers
            
          </h2>
        </div>

        {loading ? (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <CustomerSkeleton key={index} />
              ))}
            </div>
          </>
        ) : customers.length > 0 ? (
          <>
            {/* Mobile Carousel */}
            <div className="overflow-hidden sm:hidden">
              <div
                className="flex transition-transform duration-700 ease-in-out"
                style={{
                  transform: `translateX(-${activeIndex * 100}%)`,
                }}
              >
                {customers.map((customer, index) => {
                  const imageUrl = getImageUrl(customer.photoURL);
                  const rank = rankStyles[index];
                  const RankIcon = rank.icon;

                  return (
                    <div key={customer._id} className="w-full shrink-0 px-1">
                      <div
                        className={`group relative overflow-hidden rounded-2xl border ${rank.border} bg-white shadow-sm`}
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={customer.name}
                              className="h-full w-full object-cover object-center"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-green-50 text-4xl font-bold text-green-700">
                              {getInitials(customer.name || "Customer")}
                            </div>
                          )}

                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                          <div
                            className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-lg ${rank.badge}`}
                          >
                            <RankIcon size={15} />
                            Rank #{index + 1}
                          </div>

                          {index === 0 && (
                            <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/40 bg-white/95 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 shadow-lg">
                              <Crown size={13} />
                              Top Customer
                            </div>
                          )}

                          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                            <ShoppingBag size={13} />
                            {customer.totalProductsPurchased} Products
                          </div>
                        </div>

                        <div className="relative bg-white px-5 py-4">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="truncate text-base font-bold text-gray-900">
                              {customer.name}
                            </h3>

                            <span
                              className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-extrabold uppercase ${rank.badge}`}
                            >
                              {rank.label}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${rank.background}`}
                            >
                              <RankIcon size={16} className={rank.iconColor} />
                            </div>

                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                                Total Purchases
                              </p>

                              <p className="text-sm font-bold text-gray-800">
                                {customer.totalProductsPurchased} Products Bought
                              </p>
                            </div>
                          </div>

                          {index === 0 && (
                            <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
                              <Sparkles size={14} />
                              GreenBasket's Most Loyal Shopper
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile Carousel Indicators */}
            {customers.length > 1 && (
              <div className="mt-5 flex items-center justify-center gap-2 sm:hidden">
                {customers.map((customer, index) => (
                  <button
                    key={customer._id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Show customer ${index + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      activeIndex === index
                        ? "w-7 bg-green-600"
                        : "w-2 bg-green-200"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Tablet, Laptop and Desktop Grid */}
            <div className="hidden grid-cols-2 gap-6 sm:grid lg:grid-cols-4">
              {customers.map((customer, index) => {
                const imageUrl = getImageUrl(customer.photoURL);
                const rank = rankStyles[index];
                const RankIcon = rank.icon;

                return (
                  <div
                    key={customer._id}
                    className={`group relative overflow-hidden rounded-2xl border ${rank.border} bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={customer.name}
                          className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-green-50 text-4xl font-bold text-green-700">
                          {getInitials(customer.name || "Customer")}
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-70" />

                      <div
                        className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-lg ${rank.badge}`}
                      >
                        <RankIcon size={15} />
                        Rank #{index + 1}
                      </div>

                      {index === 0 && (
                        <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/40 bg-white/95 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 shadow-lg">
                          <Crown size={13} />
                          Top Customer
                        </div>
                      )}

                      <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                        <ShoppingBag size={13} />
                        {customer.totalProductsPurchased} Products
                      </div>
                    </div>

                    <div className="relative bg-white px-5 py-5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate text-[17px] font-bold text-gray-900 transition-colors group-hover:text-green-700">
                          {customer.name}
                        </h3>

                        <span
                          className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${rank.badge}`}
                        >
                          {rank.label}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${rank.background}`}
                        >
                          <RankIcon size={16} className={rank.iconColor} />
                        </div>

                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                            Total Purchases
                          </p>

                          <p className="text-sm font-bold text-gray-800">
                            {customer.totalProductsPurchased} Products Bought
                          </p>
                        </div>
                      </div>

                      {index === 0 && (
                        <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700">
                          <Sparkles size={14} />
                          GreenBasket's Most Loyal Shopper
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-green-200 bg-green-50/50 px-5 py-12 text-center">
            <Users className="mx-auto text-green-600" size={40} />

            <h3 className="mt-4 text-lg font-bold text-gray-800">
              No Top Customers Yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Our top customers will appear here once purchases are made.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
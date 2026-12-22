"use client";

import { apiFetch } from "@/lib/api-fetch";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ApiCategory = {
  _id: string;
  name: string;
  slug?: string;
  status?: string;
};

type CategoryItem = {
  slug: string;
  name: string;
  image: string;
  matchKeys: string[];
};

const TOP_CATEGORIES: CategoryItem[] = [
  {
    slug: "fresh-fruit",
    name: "Fresh Fruit",
    image: "/images/categories/fresh-fruit.jpg",
    matchKeys: ["fruit", "fruits", "fresh fruit"],
  },
  {
    slug: "fresh-vegetables",
    name: "Fresh Vegetables",
    image: "/images/categories/fresh-vegetables.jpg",
    matchKeys: ["vegetable", "vegetables", "fresh vegetables"],
  },
  {
    slug: "meat-fish",
    name: "Meat & Fish",
    image: "/images/categories/meat-fish.jpg",
    matchKeys: ["meat", "fish", "meat & fish", "seafood"],
  },
  {
    slug: "snacks",
    name: "Snacks",
    image: "/images/categories/snacks.jpg",
    matchKeys: ["snack", "snacks"],
  },
  {
    slug: "beverages",
    name: "Beverages",
    image: "/images/categories/beverages.jpg",
    matchKeys: ["beverage", "beverages", "drinks"],
  },
  {
    slug: "beauty-health",
    name: "Beauty & Health",
    image: "/images/categories/beauty-health.jpg",
    matchKeys: ["beauty", "health", "beauty & health", "personal care"],
  },
  {
    slug: "bread-bakery",
    name: "Bread & Bakery",
    image: "/images/categories/bread-bakery.jpg",
    matchKeys: ["bread", "bakery", "bread & bakery"],
  },
  {
    slug: "baking-needs",
    name: "Baking Needs",
    image: "/images/categories/baking-needs.jpg",
    matchKeys: ["baking", "baking needs"],
  },
  {
    slug: "cooking",
    name: "Cooking",
    image: "/images/categories/cooking.jpg",
    matchKeys: ["cooking", "rice", "spices", "staples"],
  },
  {
    slug: "diabetic-food",
    name: "Diabetic Food",
    image: "/images/categories/diabetic-food.jpg",
    matchKeys: ["diabetic", "diabetic food", "wellness"],
  },
  {
    slug: "dish-detergents",
    name: "Dish Detergents",
    image: "/images/categories/dish-detergents.jpg",
    matchKeys: ["detergent", "detergents", "dish detergents", "cleaning"],
  },
  {
    slug: "oil",
    name: "Oil",
    image: "/images/categories/oil.jpg",
    matchKeys: ["oil", "cooking oil"],
  },
];

export default function FeaturedCategories() {
  const [apiCategories, setApiCategories] = useState<ApiCategory[]>([]);
  const [activeSlug, setActiveSlug] = useState<string | null>(
    "fresh-vegetables",
  );
  const [mobileIndex, setMobileIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadCategories() {
      try {
        const res = await apiFetch(`${API_BASE_URL}/api/categories`, {
          cache: "no-store",
        });

        if (!res.ok) return;

        const result = await res.json();

        const list: ApiCategory[] = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.data?.categories)
            ? result.data.categories
            : [];

        const visible = list.filter((item) => {
          const status = String(item.status || "active").toLowerCase();
          return status === "active";
        });

        if (mounted) {
          setApiCategories(visible);
        }
      } catch {
        // Keep static top categories visible when API is offline.
      }
    }

    loadCategories();

    return () => {
      mounted = false;
    };
  }, []);

  // Mobile Auto Carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setMobileIndex((previous) =>
        previous >= TOP_CATEGORIES.length - 3 ? 0 : previous + 1,
      );
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getCategoryHref = (category: CategoryItem) => {
    const matched = apiCategories.find((apiCat) => {
      const apiName = apiCat.name.toLowerCase().trim();
      const apiSlug = (apiCat.slug || "").toLowerCase().trim();

      return (
        apiSlug === category.slug ||
        category.matchKeys.some(
          (key) => apiName === key || apiName.includes(key),
        )
      );
    });

    if (matched?._id) {
      return `/shop?categoryId=${encodeURIComponent(matched._id)}`;
    }

    return `/shop?category=${encodeURIComponent(category.slug)}`;
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;

    const difference =
      touchStartX.current - event.changedTouches[0].clientX;

    if (Math.abs(difference) > 40) {
      setMobileIndex((previous) => {
        if (difference > 0) {
          return previous >= TOP_CATEGORIES.length - 3
            ? 0
            : previous + 1;
        }

        return previous <= 0
          ? TOP_CATEGORIES.length - 3
          : previous - 1;
      });
    }

    touchStartX.current = null;
  };

  return (
    <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5, ease: "easeOut" }} className="w-full bg-white py-5 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-5 text-lg font-bold tracking-tight text-[#222222] sm:text-3xl">
          Shop by Top Categories
        </h2>

        {/* Mobile Carousel */}
        <div
          className="overflow-hidden sm:hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex gap-2 transition-transform duration-700 ease-in-out"
            style={{
              transform: `translateX(calc(-${mobileIndex} * (100% / 3 + 8px / 3)))`,
            }}
          >
            {TOP_CATEGORIES.map((category) => {
              const isHighlighted = activeSlug === category.slug;

              return (
                <Link
                  key={category.slug}
                  href={getCategoryHref(category)}
                  onClick={() => setActiveSlug(category.slug)}
                  className={`group flex h-[145px] w-[calc((100%-1rem)/3)] shrink-0 flex-col items-center justify-between border px-1 pb-3 pt-2 ${
                    isHighlighted
                      ? "border-[#388E3C] shadow-[inset_0_0_0_0.5px_#388E3C]"
                      : "border-[#E8E8E8]"
                  }`}
                >
                  <div className="relative flex h-[85px] w-full items-center justify-center overflow-hidden bg-white">
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="30vw"
                      className="object-contain p-0.5"
                    />
                  </div>

                  <h3
                    className={`mt-1 text-center text-[10px] font-medium leading-tight ${
                      isHighlighted
                        ? "text-[#388E3C]"
                        : "text-[#252525]"
                    }`}
                  >
                    {category.name}
                  </h3>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Tablet, Laptop and Desktop - Original Grid */}
        <div
          onMouseLeave={() => setActiveSlug(null)}
          className="hidden sm:grid sm:grid-cols-3 sm:gap-4 lg:grid-cols-6 lg:gap-5"
        >
          {TOP_CATEGORIES.map((category) => {
            const isHighlighted = activeSlug === category.slug;

            return (
              <Link
                key={category.slug}
                href={getCategoryHref(category)}
                onMouseEnter={() => setActiveSlug(category.slug)}
                onFocus={() => setActiveSlug(category.slug)}
                onClick={() => setActiveSlug(category.slug)}
                className={`group flex h-[206px] flex-col items-center justify-between border bg-white px-4 pb-5 pt-4 transition-all duration-200 ${
                  isHighlighted
                    ? "border-[#388E3C] shadow-[inset_0_0_0_0.5px_#388E3C]"
                    : "border-[#E8E8E8] hover:border-[#388E3C] hover:shadow-[inset_0_0_0_0.5px_#388E3C]"
                }`}
              >
                <div className="relative flex h-[126px] w-full items-center justify-center overflow-hidden bg-white">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 1024px) 30vw, 15vw"
                    className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <h3
                  className={`mt-2 text-center text-[15px] font-medium leading-snug transition-colors duration-200 ${
                    isHighlighted
                      ? "text-[#388E3C]"
                      : "text-[#252525] group-hover:text-[#388E3C]"
                  }`}
                >
                  {category.name}
                </h3>
              </Link>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}

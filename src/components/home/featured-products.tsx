"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Heart,
  ShoppingBasket,
  ShoppingCart,
  Star,
} from "lucide-react";

type FeaturedProduct = {
  id: number;
  category: string;
  name: string;
  description: string;
  image: string;
  price: number;
  originalPrice: number;
  unit: string;
  rating: number;
  reviews: number;
  discount: number;
  featured?: boolean;
};

const featuredProducts: FeaturedProduct[] = [
  {
    id: 1,
    category: "Fresh Fruits",
    name: "Organic Strawberries",
    description: "Sweet, hand-picked berries",
    image:
      "https://images.unsplash.com/photo-1518635017498-87f514b751ba?q=80&w=900&auto=format&fit=crop",
    price: 4.99,
    originalPrice: 6.5,
    unit: "1 lb",
    rating: 4.8,
    reviews: 234,
    discount: 23,
    featured: true,
  },
  {
    id: 2,
    category: "Fresh Vegetables",
    name: "Organic Broccoli",
    description: "Farm-fresh green broccoli",
    image:
      "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?q=80&w=900&auto=format&fit=crop",
    price: 3.49,
    originalPrice: 4.25,
    unit: "500g",
    rating: 4.8,
    reviews: 156,
    discount: 18,
  },
  {
    id: 3,
    category: "Dairy & Eggs",
    name: "Organic Milk",
    description: "Pure and fresh whole milk",
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?q=80&w=900&auto=format&fit=crop",
    price: 3.99,
    originalPrice: 4.8,
    unit: "1 Liter",
    rating: 4.9,
    reviews: 312,
    discount: 17,
  },
  {
    id: 4,
    category: "Bakery",
    name: "Sourdough Bread",
    description: "Freshly baked artisan bread",
    image:
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=900&auto=format&fit=crop",
    price: 5.49,
    originalPrice: 6.5,
    unit: "1 loaf",
    rating: 4.7,
    reviews: 89,
    discount: 16,
  },
  {
    id: 5,
    category: "Beverages",
    name: "Fresh Orange Juice",
    description: "100% natural squeezed juice",
    image:
      "https://images.unsplash.com/photo-1613478223719-2ab802602423?q=80&w=900&auto=format&fit=crop",
    price: 4.29,
    originalPrice: 5.25,
    unit: "1 Liter",
    rating: 4.8,
    reviews: 178,
    discount: 18,
  },
  {
    id: 6,
    category: "Meat & Fish",
    name: "Fresh Salmon Fillet",
    description: "Premium Atlantic salmon",
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=900&auto=format&fit=crop",
    price: 12.99,
    originalPrice: 15.99,
    unit: "500g",
    rating: 4.9,
    reviews: 267,
    discount: 19,
  },
];

const formatPrice = (value: number) => `$${value.toFixed(2)}`;

const getVisibleCount = () => {
  if (typeof window === "undefined") return 4;
  if (window.innerWidth < 640) return 1;
  if (window.innerWidth < 1024) return 2;
  if (window.innerWidth < 1280) return 3;
  return 4;
};

export default function FeaturedProducts() {
  const [visibleCount, setVisibleCount] = useState(getVisibleCount);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      const nextVisibleCount = getVisibleCount();
      setVisibleCount(nextVisibleCount);
      setCurrentSlide((current) =>
        Math.min(current, Math.max(featuredProducts.length - nextVisibleCount, 0))
      );
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxSlide = Math.max(featuredProducts.length - visibleCount, 0);
  const safeCurrentSlide = Math.min(currentSlide, maxSlide);

  useEffect(() => {
    if (maxSlide === 0) return;

    const interval = window.setInterval(() => {
      setCurrentSlide((current) => (current >= maxSlide ? 0 : current + 1));
    }, 3500);

    return () => window.clearInterval(interval);
  }, [maxSlide]);

  const handlePrevious = () => {
    setCurrentSlide((current) => (current <= 0 ? maxSlide : current - 1));
  };

  const handleNext = () => {
    setCurrentSlide((current) => (current >= maxSlide ? 0 : current + 1));
  };

  return (
    <section className="bg-[#f7f8f6] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-green-600" />
              <span className="text-xs font-bold uppercase tracking-[0.24em] text-green-700 sm:text-sm">
                Featured Products
              </span>
            </div>

            <h2 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Best Quality Products
              <span className="mt-2 block text-green-700">For Your Daily Needs</span>
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Discover our handpicked selection of fresh, organic, and premium
              quality products delivered straight from local stores to your door.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 self-start text-sm font-semibold text-green-700 transition hover:text-green-800 sm:text-base"
          >
            View All Products
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-12 overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${safeCurrentSlide * (100 / visibleCount)}%)`,
            }}
          >
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="shrink-0 px-2 sm:px-3"
                style={{ width: `${100 / visibleCount}%` }}
              >
                <article className="group h-full overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div className="relative overflow-hidden bg-[#f3f3f1]">
                    <div className="relative aspect-[4/4.2] w-full">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="absolute left-4 top-4 flex flex-col gap-2">
                      {product.featured && (
                        <span className="inline-flex w-fit rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                          Featured
                        </span>
                      )}

                      <span className="inline-flex w-fit rounded-full bg-green-700 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                        -{product.discount}%
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-label={`Add ${product.name} to wishlist`}
                      className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-slate-500 shadow-sm transition hover:bg-green-50 hover:text-green-700"
                    >
                      <Heart className="h-5 w-5" />
                    </button>

                    <button
                      type="button"
                      className="absolute inset-x-4 bottom-4 inline-flex translate-y-3 items-center justify-center gap-2 rounded-2xl bg-green-700 px-4 py-3 text-sm font-semibold text-white opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add to Cart
                    </button>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-700">
                        {product.category}
                      </p>

                      <div className="inline-flex items-center gap-1 text-sm text-slate-600">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        <span className="font-medium text-slate-800">
                          {product.rating}
                        </span>
                        <span className="text-slate-400">
                          ({product.reviews})
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500 sm:text-[15px]">
                      {product.description}
                    </p>

                    <div className="mt-5 flex items-end justify-between gap-4">
                      <div>
                        <div className="flex items-end gap-2">
                          <span className="text-3xl font-bold tracking-tight text-green-700">
                            {formatPrice(product.price)}
                          </span>
                          <span className="pb-1 text-sm text-slate-400 line-through">
                            {formatPrice(product.originalPrice)}
                          </span>
                        </div>

                        <p className="mt-1 text-sm text-slate-500">
                          Per {product.unit}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`Quick add ${product.name}`}
                        className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-700 transition hover:bg-green-700 hover:text-white"
                      >
                        <ShoppingBasket className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {Array.from({ length: maxSlide + 1 }).map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                onClick={() => setCurrentSlide(index)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  safeCurrentSlide === index
                    ? "w-8 bg-green-700"
                    : "w-2.5 bg-green-200 hover:bg-green-300"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrevious}
              aria-label="Previous products"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-green-200 bg-white text-green-700 transition hover:border-green-700 hover:bg-green-700 hover:text-white"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next products"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-green-200 bg-white text-green-700 transition hover:border-green-700 hover:bg-green-700 hover:text-white"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

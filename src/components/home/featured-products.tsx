"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  ShoppingBag,
  Star,
  Scale,
} from "lucide-react";

const featuredProducts = [
  {
    name: "Fresh Organic Vegetables Combo",
    category: "Fresh Vegetables",
    price: 450,
    oldPrice: 600,
    rating: 4.8,
    reviews: 124,
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&q=85",
  },
  {
    name: "Fresh Seasonal Fruits Basket",
    category: "Fresh Fruits",
    price: 650,
    oldPrice: 850,
    rating: 4.9,
    reviews: 98,
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&q=85",
  },
  {
    name: "Premium Fresh Milk",
    category: "Dairy Products",
    price: 85,
    oldPrice: 100,
    rating: 4.7,
    reviews: 86,
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&q=85",
  },
];

const popularProducts = [
  {
    name: "Fresh Red Apples",
    category: "Fresh Fruits",
    price: 220,
    oldPrice: 260,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=300&q=80",
  },
  {
    name: "Fresh Green Broccoli",
    category: "Vegetables",
    price: 120,
    oldPrice: 150,
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=300&q=80",
  },
  {
    name: "Organic Fresh Milk",
    category: "Dairy",
    price: 85,
    oldPrice: 100,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=300&q=80",
  },
  {
    name: "Fresh Oranges",
    category: "Fresh Fruits",
    price: 160,
    oldPrice: 190,
    rating: 4.6,
    image:
      "https://images.unsplash.com/photo-1547514701-42782101795e?w=300&q=80",
  },
  {
    name: "Fresh Carrots",
    category: "Vegetables",
    price: 70,
    oldPrice: 90,
    rating: 4.7,
    image:
      "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=300&q=80",
  },
  {
    name: "Fresh Strawberries",
    category: "Fresh Fruits",
    price: 280,
    oldPrice: 320,
    rating: 4.8,
    image:
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=300&q=80",
  },
  {
    name: "Fresh Bell Peppers",
    category: "Vegetables",
    price: 110,
    oldPrice: 140,
    rating: 4.6,
    image:
      "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=300&q=80",
  },
  {
    name: "Fresh Bananas",
    category: "Fresh Fruits",
    price: 80,
    oldPrice: 100,
    rating: 4.9,
    image:
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=300&q=80",
  },
];

export default function FeaturedProducts() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [visibleCount, setVisibleCount] = useState(2);

  const maxSlide = Math.max(0, featuredProducts.length - visibleCount);

  useEffect(() => {
    const updateSlides = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1);
      } else {
        setVisibleCount(2);
      }
    };

    updateSlides();
    window.addEventListener("resize", updateSlides);

    return () => window.removeEventListener("resize", updateSlides);
  }, []);

  useEffect(() => {
    setCurrentSlide((current) => Math.min(current, maxSlide));
  }, [maxSlide]);

  useEffect(() => {
    if (maxSlide === 0) return;

    const timer = setInterval(() => {
      setCurrentSlide((current) =>
        current >= maxSlide ? 0 : current + 1
      );
    }, 4500);

    return () => clearInterval(timer);
  }, [maxSlide]);

  const nextSlide = () => {
    setCurrentSlide((current) =>
      current >= maxSlide ? 0 : current + 1
    );
  };

  const previousSlide = () => {
    setCurrentSlide((current) =>
      current <= 0 ? maxSlide : current - 1
    );
  };

  return (
    <section className="bg-white py-10 sm:py-12 lg:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#438D3B]">
              Best Picks For You
            </p>

            <h2 className="text-xl font-bold text-[#1a1a1a] sm:text-2xl lg:text-3xl">
              Hot Deals of the Day
            </h2>
          </div>

          <Link
            href="/shop"
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#333] transition-colors hover:text-[#347A35]"
          >
            More Products
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Featured Products Carousel */}
        <div className="relative">
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{
                width: `${(featuredProducts.length / visibleCount) * 100}%`,
                transform: `translateX(-${(currentSlide * 100) / featuredProducts.length}%)`,
              }}
            >
              {featuredProducts.map((product) => (
                <div
                  key={product.name}
                  className="px-2"
                  style={{
                    width: `${100 / featuredProducts.length}%`,
                  }}
                >
                  {/* Featured Product Card */}
                  <div className="group flex h-[260px] overflow-hidden rounded-xl border border-[#E0E8DE] bg-white p-3 transition-all duration-300 hover:border-[#8BBE83] hover:shadow-lg sm:h-[290px] sm:rounded-2xl sm:p-4 lg:h-[310px]">

                    {/* Product Image */}
                    <div className="relative w-[42%] shrink-0 overflow-hidden rounded-lg bg-[#F5F8F2] sm:w-[45%] sm:rounded-xl">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />

                      <span className="absolute left-2 top-2 rounded-md bg-[#347A35] px-2 py-1 text-[10px] font-semibold text-white sm:left-3 sm:top-3 sm:text-xs">
                        Featured
                      </span>
                    </div>

                    {/* Product Information */}
                    <div className="flex min-w-0 flex-1 flex-col justify-center px-2.5 sm:px-4 lg:px-5">

                      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#438D3B] sm:text-xs">
                        {product.category}
                      </p>

                      <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-5 text-[#1A1A1A] sm:text-base sm:leading-6 lg:text-lg">
                        {product.name}
                      </h3>

                      {/* Rating */}
                      <div className="mt-2 flex flex-wrap items-center gap-1">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star
                              key={i}
                              size={12}
                              className={
                                i <= Math.round(product.rating)
                                  ? "fill-[#F5B82E] text-[#F5B82E]"
                                  : "fill-gray-200 text-gray-200"
                              }
                            />
                          ))}
                        </div>

                        <span className="text-[10px] text-[#888] sm:text-xs">
                          ({product.reviews} Reviews)
                        </span>
                      </div>

                      {/* Price */}
                      <div className="mt-3 flex flex-wrap items-baseline gap-2">
                        <span className="text-base font-bold text-[#1A1A1A] sm:text-xl">
                          ৳{product.price}
                        </span>

                        <span className="text-xs text-[#999] line-through sm:text-sm">
                          ৳{product.oldPrice}
                        </span>
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#347A35] px-2.5 py-2 text-[10px] font-semibold text-white transition-colors hover:bg-[#28642A] sm:px-4 sm:text-xs"
                        >
                          <ShoppingBag size={14} />
                          BUY NOW
                        </button>

                        <button
                          type="button"
                          aria-label="Add to wishlist"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E5E5] text-[#666] transition-all hover:border-red-200 hover:bg-red-50 hover:text-[#E53935]"
                        >
                          <Heart size={16} />
                        </button>

                        <button
                          type="button"
                          aria-label="Compare product"
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E5E5] text-[#666] transition-all hover:border-[#B5D9B0] hover:bg-[#F0F7EF] hover:text-[#347A35]"
                        >
                          <Scale size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Previous Button */}
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Previous products"
            className="absolute -left-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E0E8DE] bg-white text-[#333] shadow-md transition-all hover:border-[#347A35] hover:bg-[#347A35] hover:text-white sm:-left-4 sm:h-10 sm:w-10"
          >
            <ArrowLeft size={18} />
          </button>

          {/* Next Button */}
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next products"
            className="absolute -right-2 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#E0E8DE] bg-white text-[#333] shadow-md transition-all hover:border-[#347A35] hover:bg-[#347A35] hover:text-white sm:-right-4 sm:h-10 sm:w-10"
          >
            <ArrowRight size={18} />
          </button>
        </div>

        {/* Carousel Pagination */}
        <div className="mt-5 flex justify-center gap-2">
          {Array.from({ length: maxSlide + 1 }).map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentSlide === index
                  ? "w-7 bg-[#347A35]"
                  : "w-1.5 bg-[#D1DCCF] hover:bg-[#8BBE83]"
              }`}
            />
          ))}
        </div>

        

        {/* Popular Products Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popularProducts.map((product) => (
            <div
              key={product.name}
              className="group flex min-w-0 items-center gap-3 rounded-xl border border-[#EAEFE8] bg-white p-2.5 transition-all duration-300 hover:border-[#A7CDA1] hover:shadow-md"
            >
              {/* Product Image */}
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F5F8F2] sm:h-24 sm:w-24">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              {/* Product Details */}
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold text-[#438D3B]">
                  {product.category}
                </p>

                <h4 className="mt-1 line-clamp-2 text-xs font-semibold leading-4 text-[#1A1A1A]">
                  {product.name}
                </h4>

                {/* Rating */}
                <div className="mt-1.5 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      size={10}
                      className={
                        i <= Math.round(product.rating)
                          ? "fill-[#F5B82E] text-[#F5B82E]"
                          : "fill-gray-200 text-gray-200"
                      }
                    />
                  ))}
                </div>

                {/* Price */}
                <div className="mt-1.5 flex items-baseline gap-1.5">
                  <span className="text-xs font-bold text-[#1A1A1A]">
                    ৳{product.price}
                  </span>

                  <span className="text-[10px] text-[#999] line-through">
                    ৳{product.oldPrice}
                  </span>
                </div>
              </div>

              {/* Wishlist */}
              <button
                type="button"
                aria-label="Add to wishlist"
                className="self-start rounded-full p-1 text-[#999] transition-colors hover:bg-red-50 hover:text-[#E53935]"
              >
                <Heart size={15} />
              </button>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
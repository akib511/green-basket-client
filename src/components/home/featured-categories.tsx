"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const categories = [
  {
    name: "Fresh Fruits",
    slug: "fruits",
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400&q=85",
  },
  {
    name: "Vegetables",
    slug: "vegetables",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=85",
  },
  {
    name: "Dairy & Eggs",
    slug: "dairy",
    image:
      "https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400&q=85",
  },
  {
    name: "Meat & Fish",
    slug: "meat-fish",
    image:
      "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=400&q=85",
  },
  {
    name: "Seafood",
    slug: "seafood",
    image:
      "https://images.unsplash.com/photo-1510130387422-82bed34b37e7?w=400&q=85",
  },
  {
    name: "Bakery",
    slug: "bakery",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=85",
  },
  {
    name: "Beverages",
    slug: "beverages",
    image:
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&q=85",
  },
  {
    name: "Snacks",
    slug: "snacks",
    image:
      "https://images.unsplash.com/photo-1621939514649-280e2aa84b85?w=400&q=85",
  },
  {
    name: "Rice & Grains",
    slug: "rice-grains",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=85",
  },
  {
    name: "Frozen Foods",
    slug: "frozen-foods",
    image:
      "https://images.unsplash.com/photo- frozen",
  },
  {
    name: "Spices & Herbs",
    slug: "spices-herbs",
    image:
      "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=85",
  },
  {
    name: "Organic Foods",
    slug: "organic-foods",
    image:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&q=85",
  },
];

export default function FeaturedCategories() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollCategories = (direction: "left" | "right") => {
    if (!scrollRef.current) return;

    scrollRef.current.scrollBy({
      left: direction === "left" ? -300 : 300,
      behavior: "smooth",
    });
  };

  return (
    <section className="w-full bg-white py-9 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

    

        {/* Category Slider */}
        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-7 lg:gap-8"
        >
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/shop?category=${category.slug}`}
              className="group flex w-[92px] shrink-0 flex-col items-center text-center sm:w-[105px]"
            >
              {/* Colored Image Background */}
              <div className="flex h-[86px] w-[86px] items-center justify-center overflow-hidden rounded-full bg-[#e5f3e5] p-2 transition-all duration-300 group-hover:scale-105 group-hover:bg-[#d2ebd2] sm:h-[98px] sm:w-[98px] sm:p-2.5">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full rounded-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              {/* Category Name */}
              <h3 className="mt-3 text-[11px] font-extrabold uppercase leading-[1.4] tracking-wide text-gray-800 transition-colors duration-300 group-hover:text-green-700 sm:text-xs">
                {category.name}
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
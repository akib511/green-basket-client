"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const slides = [
  {
    badge: "Freshness You Can Trust",
    title: "Fresh Groceries for a",
    highlight: "Healthier Life.",
    description:
      "Discover farm-fresh vegetables, juicy fruits and everyday essentials. Everything your family needs, delivered fresh to your doorstep.",
    primaryButton: "Shop Fresh Products",
    secondaryButton: "Explore Categories",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1920&q=90",
    number: "01",
  },
  {
    badge: "Special Deals & Offers",
    title: "Quality Products,",
    highlight: "Amazing Prices.",
    description:
      "Make every shopping trip more rewarding. Explore exciting offers on your favorite groceries and save more on everyday essentials.",
    primaryButton: "Explore Offers",
    secondaryButton: "Start Shopping",
    image:
      "https://images.unsplash.com/photo-1543168256-418811576931?w=1920&q=90",
    number: "02",
  },
  {
    badge: "Your Everyday Grocery Partner",
    title: "Everything Your",
    highlight: "Family Needs.",
    description:
      "From fresh fruits and vegetables to daily household essentials, shop everything in one convenient place.",
    primaryButton: "Shop Now",
    secondaryButton: "Discover More",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=1920&q=90",
    number: "03",
  },
];

export default function HeroBanner() {
  const [activeSlide, setActiveSlide] = useState(0);

  const nextSlide = useCallback(() => {
    setActiveSlide((current) => (current + 1) % slides.length);
  }, []);

  const previousSlide = () => {
    setActiveSlide(
      (current) => (current - 1 + slides.length) % slides.length
    );
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);

    return () => clearInterval(interval);
  }, [nextSlide]);

  return (
    <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, ease: "easeOut" }} className="relative isolate w-full overflow-hidden bg-[#071b12]">

      {/* Background Images */}
      {slides.map((slide, index) => (
        <div
          key={slide.number}
          className={`absolute inset-0 -z-20 bg-cover bg-center transition-all duration-[1600ms] ease-in-out ${
            activeSlide === index
              ? "scale-100 opacity-100"
              : "scale-110 opacity-0"
          }`}
          style={{
            backgroundImage: `url("${slide.image}")`,
          }}
          aria-hidden="true"
        />
      ))}

      {/* Background Overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061b12]/95 via-[#092719]/85 to-[#092719]/35" />

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#061b12]/50 via-transparent to-black/10" />

      {/* Decorative Elements */}
      <div className="pointer-events-none absolute -left-40 top-10 -z-10 h-96 w-96 rounded-full bg-green-500/15 blur-[120px]" />

      <div className="pointer-events-none absolute -right-40 bottom-0 -z-10 h-96 w-96 rounded-full bg-lime-400/10 blur-[120px]" />

      {/* Main Content */}
      <div className="mx-auto flex min-h-[620px] max-w-7xl items-center px-5 py-20 sm:px-8 lg:min-h-[680px] lg:px-10">

        <div className="relative w-full max-w-3xl">

          {slides.map((slide, index) => (
            <div
              key={slide.number}
              className={`transition-all duration-700 ease-out ${
                activeSlide === index
                  ? "relative translate-y-0 opacity-100"
                  : "pointer-events-none absolute inset-0 translate-y-6 opacity-0"
              }`}
              aria-hidden={activeSlide !== index}
            >

              {/* Badge */}
              <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-lime-300/25 bg-lime-300/10 px-4 py-2.5 shadow-lg shadow-black/10 backdrop-blur-xl">

                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime-400" />
                </span>

                <span className="text-xs font-bold tracking-wide text-lime-200 sm:text-sm">
                  {slide.badge}
                </span>

              </div>

              {/* Heading */}
              <h1 className="max-w-3xl text-[38px] font-extrabold leading-[1.13] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-[72px]">

                {slide.title}

                <span className="mt-1 block bg-gradient-to-r from-lime-300 via-lime-400 to-emerald-300 bg-clip-text text-transparent">
                  {slide.highlight}
                </span>

              </h1>

              {/* Description */}
              <p className="mt-6 max-w-xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8 md:text-lg">
                {slide.description}
              </p>

              {/* Buttons */}
              <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center">

                <Link
                  href="/shop"
                  tabIndex={activeSlide === index ? 0 : -1}
                  className="group inline-flex h-13 items-center justify-center gap-3 rounded-full bg-lime-400 px-7 text-sm font-bold text-green-950 shadow-xl shadow-lime-950/20 transition-all duration-300 hover:-translate-y-1 hover:bg-lime-300 hover:shadow-lime-400/20"
                >
                  {slide.primaryButton}

                  <ArrowRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/shop"
                  tabIndex={activeSlide === index ? 0 : -1}
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-lime-300/70 hover:bg-white/20"
                >
                  {slide.secondaryButton}
                </Link>

              </div>

            </div>
          ))}

        </div>

      </div>

    </motion.section>
  );
}


"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const slides = [
  {
    title: "Fresh Groceries",
    highlight: "Up to 40% OFF",
    description:
      "Discover fresh fruits, vegetables and everyday essentials at amazing prices.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=2000&q=100",
    category: "groceries",
    badge: "WEEKLY SPECIAL",
  },
  {
    title: "Fresh Fruits",
    highlight: "Up to 30% OFF",
    description:
      "Enjoy nature's goodness with fresh and delicious seasonal fruits.",
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=2000&q=100",
    category: "fruits",
    badge: "FRUIT FESTIVAL",
  },
  {
    title: "Healthy Vegetables",
    highlight: "Up to 25% OFF",
    description:
      "Bring home farm-fresh vegetables and make every meal healthier.",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=2000&q=100",
    category: "vegetables",
    badge: "FRESH DEALS",
  },
];

const sideOffers = [
  {
    title: "Fresh Fruits",
    subtitle: "Up to 30% OFF",
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1000&q=100",
    category: "fruits",
    position: "large" as const,
  },
  {
    title: "Daily Essentials",
    subtitle: "Up to 20% OFF",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=100",
    category: "groceries",
    position: "large" as const,
  },
  {
    title: "Bakery",
    subtitle: "15% OFF",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=100",
    category: "bakery",
    position: "small" as const,
  },
  {
    title: "Dairy Products",
    subtitle: "10% OFF",
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=100",
    category: "dairy",
    position: "small" as const,
  },
];

const SLIDE_DURATION = 5000;

export default function SpecialOffers() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setActiveSlide((previous) => (previous + 1) % slides.length);
  }, []);

  const previousSlide = useCallback(() => {
    setActiveSlide(
      (previous) => (previous - 1 + slides.length) % slides.length,
    );
  }, []);

  const goToSlide = useCallback((index: number) => {
    setActiveSlide(index);
  }, []);

  // Auto Slide
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(nextSlide, SLIDE_DURATION);

    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  // Preload Images
  useEffect(() => {
    slides.forEach((slide) => {
      const img = new window.Image();
      img.src = slide.image;
    });
  }, []);

  return (
    <section className="bg-[#F8FBF5] py-14 sm:py-16 lg:py-2">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

      

        {/* Offers Layout */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">

          {/* Main Slider */}
          <div
            className="relative min-h-[350px] overflow-hidden rounded-2xl bg-[#EAF3E5] sm:min-h-[420px] lg:col-span-8 lg:min-h-[510px]"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >

            {/* Horizontal Carousel */}
            <div
              className="flex min-h-[350px] transition-transform duration-700 ease-in-out sm:min-h-[420px] lg:min-h-[510px]"
              style={{
                transform: `translateX(-${activeSlide * 100}%)`,
              }}
            >
              {slides.map((slide, index) => (
                <div
                  key={slide.title}
                  className="relative min-h-[350px] min-w-full sm:min-h-[420px] lg:min-h-[510px]"
                  aria-hidden={activeSlide !== index}
                >

                  {/* Background Image */}
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    fill
                    quality={100}
                    priority={index === 0}
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover object-center"
                  />

                  {/* Overall Light Dark Overlay */}
                  <div className="absolute inset-0 bg-black/10" />

                  {/* Left Side Text Background */}
                  <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#F1F8ED]/95 via-[#F1F8ED]/85 to-[#F1F8ED]/0 sm:w-[85%] lg:w-[75%]" />

                  {/* Slide Content */}
                  <div className="relative z-10 flex min-h-[350px] items-center pb-14 sm:min-h-[420px] lg:min-h-[510px]">

                    <div className="max-w-lg px-6 py-10 sm:px-10 lg:px-12">

                      <span className="inline-flex rounded-full border border-[#347A35]/20 bg-white/90 px-4 py-2 text-xs font-bold tracking-wider text-[#347A35] shadow-sm sm:text-sm">
                        {slide.badge}
                      </span>

                      <h3 className="mt-5 text-3xl font-extrabold leading-tight text-[#183B22] sm:text-4xl lg:text-5xl">
                        {slide.title}
                      </h3>

                      <p className="mt-3 text-2xl font-extrabold text-[#347A35] sm:text-3xl lg:text-4xl">
                        {slide.highlight}
                      </p>

                      <p className="mt-4 max-w-sm text-sm font-medium leading-7 text-[#405C43] sm:text-base">
                        {slide.description}
                      </p>

                      <Link
                        href={`/shop?category=${slide.category}`}
                        tabIndex={activeSlide === index ? 0 : -1}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#347A35] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-[#245C29] hover:shadow-lg"
                      >
                        Shop Now
                        <ArrowRight size={17} />
                      </Link>

                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Carousel Controls */}
            <div className="absolute bottom-5 left-6 z-20 flex items-center gap-3 sm:left-10 lg:left-12">

              <button
                type="button"
                onClick={previousSlide}
                aria-label="Previous offer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#347A35]/20 bg-white shadow-md text-[#347A35] transition hover:bg-[#347A35] hover:text-white"
              >
                <ArrowLeft size={16} />
              </button>

              {/* Indicators */}
              <div className="flex items-center gap-2">
                {slides.map((slide, index) => (
                  <button
                    key={slide.title}
                    type="button"
                    onClick={() => goToSlide(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-pressed={activeSlide === index}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      activeSlide === index
                        ? "w-7 bg-[#347A35]"
                        : "w-2 bg-[#347A35]/40"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next offer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#347A35]/20 bg-white shadow-md text-[#347A35] transition hover:bg-[#347A35] hover:text-white"
              >
                <ArrowRight size={16} />
              </button>

            </div>
          </div>

          {/* Right Side Promotional Banners */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-2 lg:grid-rows-[1fr_1fr_1fr] lg:gap-4">

            {sideOffers.map((offer) => (
              <Link
                key={offer.title}
                href={`/shop?category=${offer.category}`}
                className={`group relative min-h-[155px] overflow-hidden rounded-2xl bg-[#EAF3E5] sm:min-h-[180px] ${
                  offer.position === "large"
                    ? "col-span-2 lg:min-h-0"
                    : "col-span-1 lg:min-h-0"
                }`}
              >

                {/* Banner Image */}
                <Image
                  src={offer.image}
                  alt={offer.title}
                  fill
                  quality={100}
                  sizes={
                    offer.position === "large"
                      ? "(max-width: 1024px) 100vw, 33vw"
                      : "(max-width: 1024px) 50vw, 16vw"
                  }
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-110"
                />

                {/* Dark Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent transition-all duration-300 group-hover:from-black/70" />

                {/* Content */}
                <div className="absolute inset-0 flex flex-col justify-center p-4 sm:p-5">

                  <span className="text-xs font-semibold text-white/95 sm:text-sm">
                    Limited Time Offer
                  </span>

                  <h3
                    className={`mt-1 font-extrabold text-white drop-shadow-md ${
                      offer.position === "large"
                        ? "text-xl sm:text-2xl"
                        : "text-base sm:text-lg"
                    }`}
                  >
                    {offer.title}
                  </h3>

                  <p className="mt-1 text-sm font-bold text-[#D5F2B9] drop-shadow-md">
                    {offer.subtitle}
                  </p>

                  <span className="mt-3 inline-flex w-fit items-center gap-1 text-xs font-bold text-white transition-all group-hover:gap-2">
                    Shop Now
                    <ArrowRight size={14} />
                  </span>

                </div>
              </Link>
            ))}

          </div>
        </div>
      </div>
    </section>
  );
}
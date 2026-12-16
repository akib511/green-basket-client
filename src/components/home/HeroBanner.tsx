"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ShieldCheck,
  Truck,
} from "lucide-react";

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
  },
];

const benefits = [
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "At your doorstep",
    color: "text-emerald-400",
  },
  {
    icon: ShieldCheck,
    title: "Quality Guaranteed",
    description: "Freshness assured",
    color: "text-lime-400",
  },
  {
    icon: Clock3,
    title: "Always Available",
    description: "Shop anytime",
    color: "text-yellow-400",
  },
];

export default function HeroBanner() {
  const [activeSlide, setActiveSlide] = useState(0);

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveSlide(
      (current) => (current - 1 + slides.length) % slides.length
    );
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative w-full overflow-hidden bg-green-950">
      {/* Background Images */}
      {slides.map((slide, index) => (
        <div
          key={slide.badge}
          className={`absolute inset-0 bg-cover bg-center transition-[opacity,transform] duration-[1400ms] ease-in-out ${
            activeSlide === index
              ? "scale-100 opacity-100"
              : "scale-105 opacity-0"
          }`}
          style={{
            backgroundImage: `url("${slide.image}")`,
            backgroundPosition: "center",
          }}
          aria-hidden="true"
        />
      ))}

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-green-950/70 to-black/30" />
      <div className="absolute inset-0 bg-black/15" />

      {/* Decorative Glow */}
      <div className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-green-500/10 blur-[120px]" />

      {/* Main Content */}
      <div className="relative mx-auto flex min-h-[580px] max-w-7xl items-center px-5 py-20 sm:px-8 lg:min-h-[600px] lg:px-10">
        <div className="w-full max-w-3xl">
          {slides.map((slide, index) => (
            <div
              key={slide.badge}
              className={`transition-[opacity,transform] duration-[1000ms] ease-in-out ${
                activeSlide === index
                  ? "relative translate-y-0 opacity-100"
                  : "pointer-events-none absolute inset-0 translate-y-3 opacity-0"
              }`}
              aria-hidden={activeSlide !== index}
            >
              {/* Badge */}
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-lime-300/30 bg-lime-400/10 px-4 py-2 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-lime-400 shadow-[0_0_10px_rgba(163,230,53,0.8)]" />

                <span className="text-xs font-bold tracking-wide text-lime-200 sm:text-sm">
                  {slide.badge}
                </span>
              </div>

              {/* Heading */}
              <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                {slide.title}{" "}
                <span className="text-lime-400">
                  {slide.highlight}
                </span>
              </h1>

              {/* Description */}
              <p className="mt-6 max-w-2xl text-sm leading-7 text-white/75 sm:text-base sm:leading-8 md:text-lg">
                {slide.description}
              </p>

              {/* CTA Buttons */}
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href="/shop"
                  tabIndex={activeSlide === index ? 0 : -1}
                  className="group inline-flex h-13 items-center gap-3 rounded-full bg-green-600 px-7 text-sm font-bold text-white shadow-xl shadow-green-950/30 transition-all duration-300 hover:-translate-y-1 hover:bg-green-500 hover:shadow-green-500/20"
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
                  className="inline-flex h-13 items-center gap-2 rounded-full border border-white/50 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:border-white hover:bg-white hover:text-green-950"
                >
                  {slide.secondaryButton}
                </Link>
              </div>
            </div>
          ))}

          {/* Benefits */}
          <div className="mt-12 grid max-w-2xl grid-cols-1 gap-5 border-t border-white/20 pt-7 sm:grid-cols-3 sm:gap-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="flex items-center gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 backdrop-blur-md">
                    <Icon size={20} className={benefit.color} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-white sm:text-sm">
                      {benefit.title}
                    </p>
                    <p className="mt-1 text-[11px] text-white/60 sm:text-xs">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Slider Controls */}
      <div className="absolute bottom-5 right-5 flex items-center gap-4 sm:bottom-8 sm:right-8 lg:right-[max(calc((100vw-80rem)/2+2.5rem),2rem)]">
        <span className="text-xs font-bold tracking-widest text-white/80">
          0{activeSlide + 1}
          <span className="mx-2 text-white/40">/</span>
          0{slides.length}
        </span>

        <div className="flex items-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.badge}
              type="button"
              onClick={() => setActiveSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-pressed={activeSlide === index}
              className={`h-2 rounded-full transition-all duration-300 ${
                activeSlide === index
                  ? "w-9 bg-lime-400"
                  : "w-2 bg-white/50 hover:bg-white"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={previousSlide}
          aria-label="Previous slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white transition-all hover:border-lime-400 hover:bg-lime-400 hover:text-green-950"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white transition-all hover:border-lime-400 hover:bg-lime-400 hover:text-green-950"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Bottom Progress Indicator */}
      <div className="absolute bottom-0 left-0 h-1 w-full bg-white/10">
        <div
          key={activeSlide}
          className="h-full bg-lime-400"
          style={{
            animation: "heroProgress 5s linear forwards",
          }}
        />
      </div>

      <style jsx>{`
        @keyframes heroProgress {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
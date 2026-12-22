"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function SummerSaleBanner() {
  return (
    <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55, ease: "easeOut" }} className="w-full bg-white py-6 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative w-full overflow-hidden rounded-lg bg-[#1A1F1C]">
          {/* Background Image (Left-aligned fresh vegetables on dark slate) */}
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1600&q=80"
              alt="Fresh green vegetables"
              className="h-full w-full object-cover object-left"
            />
            {/* Dark gradient overlay to match the black slate look on the right */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-[#141815]/85 to-[#141815]/95" />
          </div>

          {/* Content Container */}
          <div className="relative z-10 mx-auto flex min-h-[220px] max-w-7xl flex-col justify-center px-6 py-8 sm:min-h-[260px] sm:px-10 lg:min-h-[280px] lg:px-16">
            <div className="ml-auto w-full max-w-[340px] text-left">
              {/* Small Subtitle */}
              <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-white/90 sm:text-xs">
                SUMMER SALE
              </p>

              {/* Main Discount Heading */}
              <h2 className="mt-2 flex items-baseline gap-2 text-3xl font-bold leading-none sm:text-4xl lg:text-[44px]">
                <span className="text-[#F58220]">SPECIAL</span>
                <span className="font-normal text-white">OFF</span>
              </h2>

              {/* Description */}
              <p className="mt-3 text-xs leading-relaxed text-gray-300 sm:text-sm">
                Free on all your order, Free Shipping and 30 days
                money-back guarantee
              </p>

              {/* CTA Button */}
              <Link
                href="/shop"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#00B207] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#009906] sm:px-7 sm:py-3 sm:text-sm"
              >
                <span>Shop Now</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

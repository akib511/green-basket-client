"use client";

import { motion } from "framer-motion";
import {
  Truck,
  Headset,
  ShoppingBag,
  Package,
} from "lucide-react";

const features = [
  {
    icon: Truck,
    title: "Free Shipping",
    description: "Free shipping on all your order",
  },
  {
    icon: Headset,
    title: "Customer Support 24/7",
    description: "Instant access to Support",
  },
  {
    icon: ShoppingBag,
    title: "100% Secure Payment",
    description: "We ensure your money is save",
  },
  {
    icon: Package,
    title: "Money-Back Guarantee",
    description: "30 Days Money-Back Guarantee",
  },
];

export default function WhyChooseUs() {
  return (
    <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5, ease: "easeOut" }} className="w-full bg-white">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 items-center gap-x-3 gap-y-6 px-3 py-6 sm:gap-x-5 sm:gap-y-7 sm:px-6 sm:py-8 lg:grid-cols-4 lg:gap-6 lg:px-8">
        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className="flex min-w-0 items-center justify-center gap-2 sm:gap-3 lg:justify-start"
            >
              <Icon
                size={28}
                strokeWidth={1.5}
                className="h-6 w-6 shrink-0 text-[#20B43A] sm:h-8 sm:w-8 lg:h-9 lg:w-9"
              />

              <div className="min-w-0">
                <h3 className="text-[10px] font-bold leading-tight text-[#222222] sm:text-xs lg:text-[13px]">
                  {feature.title}
                </h3>

                <p className="mt-1 text-[8px] leading-snug text-[#A5A5A5] sm:text-[10px] lg:text-[11px]">
                  {feature.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}

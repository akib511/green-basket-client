"use client";

import { useState } from "react";
import { MapPin, PhoneCall, Mail } from "lucide-react";
import { motion } from "framer-motion";

export default function FooterInfoSection() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    // à¦à¦–à¦¾à¦¨à§‡ à¦†à¦ªà¦¨à¦¾à¦° à¦¸à¦¾à¦¬à¦¸à§à¦•à§à¦°à¦¿à¦ªà¦¶à¦¨ à¦²à¦œà¦¿à¦• à¦¬à¦¸à¦¬à§‡
    setEmail("");
  };

  return (
    <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5, ease: "easeOut" }} className="relative w-full overflow-hidden bg-white pb-8 pt-8 sm:pb-12 sm:pt-10 lg:pb-16 lg:pt-12">
      {/* Top Light Grey Bar */}
      <div className="absolute inset-x-0 top-0 h-12 bg-[#F7F8F7] sm:h-14" />

      {/* Top Left Green Leaf Decoration */}
      <div className="pointer-events-none absolute left-[8%] top-0 z-10 hidden sm:block">
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8 6C8 6 18 4 26 12C34 20 36 34 36 34C36 34 22 32 14 24C6 16 8 6 8 6Z"
            fill="#37B24D"
          />
          <path
            d="M8 6C16 14 26 24 36 34"
            stroke="#2B8A3E"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Top Right Decoration */}
      <div className="pointer-events-none absolute right-[4%] top-2 z-10 hidden opacity-30 lg:block">
        <svg
          width="90"
          height="90"
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M20 50C20 30 40 20 60 25C75 30 85 45 80 65C75 80 55 85 40 75C25 65 20 50 20 50Z"
            stroke="#9CA3AF"
            strokeWidth="1.5"
          />
          <path
            d="M45 25C50 45 55 65 65 85"
            stroke="#9CA3AF"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Brand Logos Row */}
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-5 py-5 sm:justify-between sm:gap-x-3 sm:py-8">
          <span className="cursor-pointer font-serif text-lg font-bold italic tracking-tight text-[#00B207] sm:text-xl">
            steps
          </span>

          <span className="hidden h-5 w-px bg-gray-200 sm:block" />

          <span className="cursor-pointer font-mono text-xs font-bold tracking-widest text-gray-300 sm:text-sm">
            MANGO
          </span>

          <span className="hidden h-5 w-px bg-gray-200 sm:block" />

          <span className="cursor-pointer font-serif text-sm font-semibold italic text-gray-300 sm:text-base">
            food
          </span>

          <span className="hidden h-5 w-px bg-gray-200 sm:block" />

          <span className="cursor-pointer text-xs font-extrabold tracking-wider text-gray-300 sm:text-sm">
            FOOD
          </span>

          <span className="hidden h-5 w-px bg-gray-200 sm:block" />

          <span className="cursor-pointer text-[10px] font-bold uppercase tracking-widest text-gray-300 sm:text-xs">
            BOOK-OFF
          </span>

          <span className="hidden h-5 w-px bg-gray-200 sm:block" />

          <span className="cursor-pointer text-xs font-semibold text-gray-300 sm:text-sm">
            G Series
          </span>
        </div>

        {/* Info Cards */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-4 lg:grid-cols-3 lg:gap-5">
          {/* Card 1: Our Location */}
          <div className="rounded-lg border border-[#E3F0E3] bg-white p-4 transition-shadow hover:shadow-md sm:p-5 lg:p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8F7E8] text-[#00B207] sm:h-10 sm:w-10">
              <MapPin size={18} />
            </div>

            <h3 className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#333333] sm:mt-4">
              OUR LOCATION
            </h3>

            <p className="mt-2 text-xs leading-5 text-gray-500 sm:text-sm">
              1901 Thornridge Cir. Shiloh, Washington
              <br />
              DC 20020, United States
            </p>
          </div>

          {/* Card 2: Call Us 24/7 */}
          <div className="rounded-lg border border-[#E3F0E3] bg-white p-4 transition-shadow hover:shadow-md sm:p-5 lg:p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8F7E8] text-[#00B207] sm:h-10 sm:w-10">
              <PhoneCall size={18} />
            </div>

            <h3 className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#333333] sm:mt-4">
              CALL US 24/7
            </h3>

            <p className="mt-2 text-base font-bold tracking-tight text-[#00B207] sm:text-lg">
              (303) 555-0105
            </p>
          </div>

          {/* Card 3: Subscribe Newsletter */}
          <div className="rounded-lg border border-[#E3F0E3] bg-white p-4 transition-shadow hover:shadow-md sm:col-span-2 sm:p-5 lg:col-span-1 lg:p-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8F7E8] text-[#00B207] sm:h-10 sm:w-10">
              <Mail size={18} />
            </div>

            <h3 className="mt-3 text-[11px] font-bold uppercase tracking-wider text-[#333333] sm:mt-4">
              SUBSCRIBE NEWSLETTER
            </h3>

            <form
              onSubmit={handleSubscribe}
              className="mt-3 flex min-w-0 items-center rounded-full border border-gray-200 bg-white py-1 pl-3 pr-1 sm:pl-4"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="min-w-0 flex-1 bg-transparent py-1 text-xs text-gray-700 placeholder:text-gray-400 focus:outline-none sm:text-sm"
              />

              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#00B207] px-3 py-2 text-[10px] font-semibold text-white transition hover:bg-[#009906] sm:px-5 sm:text-xs"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Truck, Sparkles } from "lucide-react";

const groceryImages = [
  {
    src: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=90",
    alt: "Fresh vegetables",
    className: "left-0 top-4 h-28 w-20 sm:h-36 sm:w-28",
  },
  {
    src: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&q=90",
    alt: "Fresh fruits",
    className: "left-1/2 top-1/2 h-32 w-24 -translate-x-1/2 -translate-y-1/2 sm:h-40 sm:w-32",
  },
  {
    src: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=500&q=90",
    alt: "Fresh grocery products",
    className: "right-0 top-4 h-28 w-20 sm:h-36 sm:w-28",
  },
];

export default function PromotionalBanner() {
  return (
    <section className="bg-white py-6 sm:py-8 lg:py-5">
      {/* Full-bleed banner — no max-width container, no side padding */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#174D2A] via-[#1B5A32] to-[#0F3A1F] px-4 py-8 sm:px-8 sm:py-10 lg:px-14 lg:py-12">

        {/* Soft decorative glows */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#C7F28B]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-[#C7F28B]/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(199,242,139,0.08),_transparent_45%)]" />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-10">

          {/* Left Content */}
          <div className="max-w-xl text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#C7F28B]/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#C7F28B] ring-1 ring-[#C7F28B]/25 sm:px-3.5 sm:py-1.5 sm:text-xs">
              <Sparkles size={13} />
              Freshness Guaranteed
            </span>

            <h2 className="mt-4 text-2xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-3xl lg:text-[2.5rem]">
              Grocery Shopping
              <span className="mt-1 block bg-gradient-to-r from-[#C7F28B] to-[#E4F9C4] bg-clip-text text-transparent">
                Made Easy!
              </span>
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/75 sm:text-[15px] lg:mx-0">
              Freshness, quality and convenience delivered straight
              to your doorstep. Everything you need, all in one place.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link
                href="/shop"
                className="group inline-flex items-center gap-2 rounded-xl bg-[#C7F28B] px-5 py-3 text-sm font-bold text-[#183B22] shadow-[0_8px_24px_-6px_rgba(199,242,139,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
              >
                Explore Products
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white/85 ring-1 ring-white/20 transition-all duration-300 hover:bg-white/10 hover:text-white"
              >
                Learn More
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 lg:justify-start">
              <div className="flex items-center gap-2 text-xs text-white/85 sm:text-sm">
                <BadgeCheck size={16} className="text-[#C7F28B]" />
                100% Fresh Products
              </div>
              <div className="flex items-center gap-2 text-xs text-white/85 sm:text-sm">
                <Truck size={16} className="text-[#C7F28B]" />
                Fast Home Delivery
              </div>
            </div>
          </div>

          {/* Right Grocery Images */}
          <div className="relative mx-auto h-[200px] w-full max-w-[340px] sm:h-[240px] sm:max-w-[400px] lg:h-[240px]">

            {/* Soft halo behind images */}
            <div className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C7F28B]/10 blur-2xl sm:h-56 sm:w-56" />
            <div className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 sm:h-64 sm:w-64" />

            {groceryImages.map((image, index) => (
              <div
                key={image.alt}
                className={`absolute overflow-hidden rounded-xl border-2 border-white/90 shadow-xl shadow-black/30 sm:rounded-2xl sm:border-[3px] ${
                  image.className
                } ${index === 1 ? "z-10" : "z-0"}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 640px) 30vw, 160px"
                  className="object-cover"
                />
              </div>
            ))}

            {/* Delivery Badge */}
            <div className="absolute -bottom-1 right-0 z-20 flex items-center gap-2 rounded-xl bg-white/95 px-2.5 py-2 shadow-lg backdrop-blur-sm sm:bottom-0 sm:right-1 sm:gap-2.5 sm:rounded-2xl sm:px-3.5 sm:py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E7F3DF] text-[#347A35] sm:h-9 sm:w-9">
                <Truck size={16} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#183B22] sm:text-xs">
                  Fast Delivery
                </p>
                <p className="text-[9px] text-[#718071] sm:text-[10px]">
                  At Your Doorstep
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
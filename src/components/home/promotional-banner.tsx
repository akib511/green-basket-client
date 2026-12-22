"use client";
import Link from "next/link";
import { motion } from "framer-motion";

const features = [
  {
    title: "Healthy & natural food for lovers of healthy food.",
    description:
      "We believe healthy living starts with healthy eating. Enjoy fresh, natural and carefully selected products for your everyday needs.",
  },
  {
    title: "Every day fresh and quality products for you.",
    description:
      "From fresh fruits and vegetables to daily essentials, we bring quality products straight to your shopping basket.",
  },
];

const CheckIcon = () => (
  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-3 w-3"
      stroke="currentColor"
      strokeWidth="3"
    >
      <path
        d="m5 12 4 4L19 6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

const PromotionalBanner = () => {
  return (
    <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.55, ease: "easeOut" }} className="relative overflow-hidden bg-white py-6 sm:py-6 lg:py-8">
      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-8 top-12 h-20 w-20 rounded-full bg-green-100/40 blur-3xl" />

      <div className="pointer-events-none absolute -right-8 bottom-8 h-28 w-28 rounded-full bg-green-100/50 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8">
        {/* Farmer Images */}
        <div className="grid grid-cols-[0.8fr_1.2fr] items-center gap-3 sm:gap-4">
          <div className="relative mt-8 h-52 overflow-hidden rounded-xl sm:h-72 lg:h-80">
            <img
              src="https://images.pexels.com/photos/7782941/pexels-photo-7782941.jpeg?auto=compress&cs=tinysrgb&w=700"
              alt="Farmer holding freshly harvested vegetables"
              loading="lazy"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="relative h-64 overflow-hidden rounded-xl sm:h-80 lg:h-[350px]">
  <img
    src="https://ksktagromart.com/images/farmer.png"
    alt="Farmer holding a basket of fresh vegetables"
    className="h-full w-full object-cover object-center"
  />
</div>
        </div>

        {/* Content */}
        <div className="max-w-xl">
          <span className="mb-3 inline-block rounded-full bg-green-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-green-700">
            Welcome to GreenBasket
          </span>

          <h2 className="text-3xl font-bold leading-tight text-gray-900 sm:text-4xl lg:text-[42px]">
            100% Trusted
            <br />
            <span className="text-green-600">
              Organic Food Store
            </span>
          </h2>

          <div className="mt-7 space-y-6">
            {features.map((feature) => (
              <div key={feature.title} className="flex gap-3">
                <div className="pt-0.5">
                  <CheckIcon />
                </div>

                <div>
                  <h3 className="text-sm font-semibold leading-relaxed text-gray-900 sm:text-base">
                    {feature.title}
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-gray-500 sm:text-sm">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-3 rounded-full bg-green-600 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition duration-300 hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-lg"
          >
            Shop Now

            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path
                d="M5 12h14m-7-7 7 7-7 7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>
      </div>
    </motion.section>
  );
};

export default PromotionalBanner;

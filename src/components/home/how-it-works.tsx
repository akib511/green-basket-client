
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ShoppingBasket,
  ClipboardCheck,
  Truck,
  CheckCircle2,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Choose Groceries",
    description:
      "Explore fresh fruits, vegetables and everyday essentials.",
    icon: ShoppingBasket,
  },
  {
    number: "02",
    title: "Place Your Order",
    description:
      "Add your favorite products and complete your order easily.",
    icon: ClipboardCheck,
  },
  {
    number: "03",
    title: "Get Fresh Delivery",
    description:
      "Enjoy fresh groceries delivered right to your doorstep.",
    icon: Truck,
  },
];

export default function HowItWorks() {
  return (
    <section className="w-full overflow-hidden bg-[#174D2A]">

      {/* Main Content */}
      <div className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">

        <div className="grid items-center gap-8 lg:grid-cols-[1fr_0.8fr] lg:gap-12">

          {/* Left Content */}
          <div>

            <span className="inline-flex items-center rounded-full border border-[#C7F28B]/30 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C7F28B]">
              Simple & Convenient
            </span>

            <h2 className="mt-4 text-2xl font-extrabold leading-tight text-white sm:text-3xl lg:text-4xl">
              Fresh Groceries
              <span className="block text-[#C7F28B]">
                in 3 Easy Steps
              </span>
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-white/75">
              Getting your daily groceries has never been easier.
              Choose your products, place your order and enjoy
              fresh delivery right at your doorstep.
            </p>

            {/* Benefits */}
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              {[
                "Fresh Products",
                "Secure Ordering",
                "Fast Delivery",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-xs font-medium text-white/90 sm:text-sm"
                >
                  <CheckCircle2
                    size={15}
                    className="shrink-0 text-[#C7F28B]"
                  />
                  {item}
                </div>
              ))}
            </div>

            {/* CTA */}
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C7F28B] px-5 py-2.5 text-sm font-bold text-[#174D2A] transition-all duration-300 hover:bg-white hover:shadow-lg"
            >
              Start Shopping
              <ArrowRight size={16} />
            </Link>

          </div>

          {/* Right Image */}
          <div className="relative mx-auto w-full max-w-[340px] lg:max-w-[380px]">

            <div className="relative h-[190px] overflow-hidden rounded-2xl sm:h-[230px] lg:h-[250px]">

              <Image
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=90"
                alt="Fresh grocery shopping"
                fill
                sizes="(max-width: 640px) 100vw, 380px"
                className="object-cover object-center"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />

            </div>

            {/* Delivery Badge */}
            <div className="absolute -bottom-3 -left-3 flex items-center gap-2 rounded-xl bg-white p-2.5 shadow-lg sm:-left-5">

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E8F5E5] text-[#347A35]">
                <Truck size={19} />
              </div>

              <div>
                <p className="text-xs font-bold text-[#183D20]">
                  Fast Delivery
                </p>
                <p className="text-[10px] text-gray-500">
                  At your doorstep
                </p>
              </div>

            </div>

            {/* Quality Badge */}
            <div className="absolute -right-2 -top-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-lg sm:-right-4">

              <CheckCircle2 size={18} className="text-[#347A35]" />

              <div>
                <p className="text-xs font-bold text-[#183D20]">
                  100% Fresh
                </p>
                <p className="text-[10px] text-gray-500">
                  Quality Guaranteed
                </p>
              </div>

            </div>

          </div>
        </div>

        {/* Three Steps */}
        <div className="mt-9 grid gap-3 border-t border-white/15 pt-7 md:grid-cols-3">

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="group flex items-start gap-4 rounded-xl border border-white/10 bg-white/[0.06] p-4 transition-all duration-300 hover:border-[#C7F28B]/40 hover:bg-white/[0.11]"
              >

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#C7F28B]/15 text-[#C7F28B] transition-all duration-300 group-hover:bg-[#C7F28B] group-hover:text-[#174D2A]">
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#C7F28B]/70">
                      STEP {step.number}
                    </span>
                  </div>

                  <h3 className="mt-1 text-sm font-bold text-white sm:text-base">
                    {step.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-white/60 sm:text-sm">
                    {step.description}
                  </p>

                </div>

                {index !== 2 && (
                  <ArrowRight
                    size={16}
                    className="mt-3 hidden shrink-0 text-[#C7F28B]/50 md:block"
                  />
                )}

              </div>
            );
          })}

        </div>

      </div>
    </section>
  );
}

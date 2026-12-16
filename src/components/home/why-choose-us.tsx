
import {
  Truck,
  ShieldCheck,
  CreditCard,
  Headset,
} from "lucide-react";

const benefits = [
  {
    icon: Truck,
    title: "Fast & Reliable Delivery",
    description: "Fresh groceries at your doorstep",
  },
  {
    icon: ShieldCheck,
    title: "Quality Guarantee",
    description: "100% fresh and quality products",
  },
  {
    icon: CreditCard,
    title: "Secure Payments",
    description: "Safe and easy payment options",
  },
  {
    icon: Headset,
    title: "Customer Support",
    description: "We're here to help you",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-white py-10 sm:py-12 lg:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-[#E8EEE5] bg-white sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className={`flex items-center gap-4 px-5 py-6 sm:px-6 lg:px-5 xl:px-6 ${
                  index !== 3
                    ? "border-b border-[#E8EEE5] sm:border-b-0 lg:border-r"
                    : ""
                } ${
                  index === 0 || index === 1
                    ? "sm:border-b sm:border-[#E8EEE5] lg:border-b-0"
                    : ""
                }`}
              >
                <div className="flex shrink-0 items-center justify-center text-[#347A35]">
                  <Icon
                    size={43}
                    strokeWidth={1.5}
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold leading-6 text-[#183B22] sm:text-base">
                    {benefit.title}
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-[#718071] sm:text-sm">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

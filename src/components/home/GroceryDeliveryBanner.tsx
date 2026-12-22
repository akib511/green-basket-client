import Image from "next/image";
import Link from "next/link";

const GroceryDeliveryBanner = () => {
  return (
    <section className="w-full bg-[#F1F7F0] px-2 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="relative mx-auto w-full max-w-[1600px] overflow-hidden rounded-xl border border-green-100 bg-[#287451] shadow-[0_12px_35px_rgba(22,101,52,0.12)] sm:rounded-2xl lg:rounded-3xl">
        <Image
          src="/images/grocery-delivery-banner.webp"
          alt="Freshness at Your Doorstep - GreenBasket Grocery Delivery"
          width={1920}
          height={580}
          sizes="100vw"
          className="block h-[190px] w-full object-cover object-center sm:h-auto sm:object-contain"
        />

        <Link
          href="/shop"
          aria-label="Shop Now"
          className="absolute left-[60.5%] top-[60%] h-[16%] w-[18%] rounded-full transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        />
      </div>
    </section>
  );
};

export default GroceryDeliveryBanner;
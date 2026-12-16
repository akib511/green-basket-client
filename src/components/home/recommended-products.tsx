"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Star, ShoppingBag } from "lucide-react";

const tabs = ["Featured", "New Arrivals", "Top Rated", "Best Seller"];

const products = [
  {
    id: 1,
    name: "Fresh Organic Vegetables Combo",
    category: "Vegetables",
    price: 450,
    oldPrice: 600,
    discount: 25,
    rating: 4.9,
    reviews: 124,
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&q=85",
    tags: ["Featured", "Best Seller", "Top Rated"],
  },
  {
    id: 2,
    name: "Fresh Seasonal Fruits Basket",
    category: "Fresh Fruits",
    price: 650,
    oldPrice: 850,
    discount: 24,
    rating: 4.8,
    reviews: 98,
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&q=85",
    tags: ["Featured", "New Arrivals"],
  },
  {
    id: 3,
    name: "Premium Fresh Milk",
    category: "Dairy Products",
    price: 85,
    oldPrice: 100,
    discount: 15,
    rating: 4.9,
    reviews: 186,
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&q=85",
    tags: ["Featured", "Top Rated"],
  },
  {
    id: 4,
    name: "Fresh Red Apples",
    category: "Fresh Fruits",
    price: 220,
    oldPrice: 260,
    discount: 15,
    rating: 4.7,
    reviews: 86,
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500&q=85",
    tags: ["Featured", "Best Seller"],
  },
  {
    id: 5,
    name: "Fresh Green Broccoli",
    category: "Vegetables",
    price: 120,
    oldPrice: 150,
    discount: 20,
    rating: 4.8,
    reviews: 74,
    image:
      "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=500&q=85",
    tags: ["Featured", "New Arrivals", "Top Rated"],
  },
  {
    id: 6,
    name: "Fresh Juicy Oranges",
    category: "Fresh Fruits",
    price: 160,
    oldPrice: 190,
    discount: 16,
    rating: 4.6,
    reviews: 65,
    image:
      "https://images.unsplash.com/photo-1547514701-42782101795e?w=500&q=85",
    tags: ["Featured", "New Arrivals"],
  },
  {
    id: 7,
    name: "Organic Fresh Carrots",
    category: "Vegetables",
    price: 70,
    oldPrice: 90,
    discount: 22,
    rating: 4.7,
    reviews: 52,
    image:
      "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=500&q=85",
    tags: ["Featured", "Top Rated"],
  },
  {
    id: 8,
    name: "Fresh Strawberries",
    category: "Fresh Fruits",
    price: 280,
    oldPrice: 320,
    discount: 12,
    rating: 4.9,
    reviews: 112,
    image:
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&q=85",
    tags: ["Featured", "Top Rated", "Best Seller"],
  },
  {
    id: 9,
    name: "Fresh Bell Peppers",
    category: "Vegetables",
    price: 110,
    oldPrice: 140,
    discount: 21,
    rating: 4.8,
    reviews: 91,
    image:
      "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=500&q=85",
    tags: ["New Arrivals", "Top Rated"],
  },
  {
    id: 10,
    name: "Fresh Bananas",
    category: "Fresh Fruits",
    price: 80,
    oldPrice: 100,
    discount: 20,
    rating: 4.9,
    reviews: 145,
    image:
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&q=85",
    tags: ["Best Seller", "Top Rated"],
  },
];

export default function RecommendedProducts() {
  const [activeTab, setActiveTab] = useState("Featured");
  const [wishlist, setWishlist] = useState<number[]>([]);

  const filteredProducts = products
    .filter((product) => product.tags.includes(activeTab))
    .slice(0, 8);

  const toggleWishlist = (id: number) => {
    setWishlist((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  return (
    <section className="bg-white py-12 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Heading */}
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#438D3B]">
            Handpicked For You
          </p>

          <h2 className="mt-2 text-2xl font-bold text-[#183D20] sm:text-3xl">
            Recommended For You
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#777]">
            Discover our carefully selected products and shop
            your everyday essentials at the best prices.
          </p>
        </div>

        {/* Tabs */}
        <div className="mt-7 flex items-center justify-center gap-5 overflow-x-auto border-b border-[#EEEEEE] sm:gap-8">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`relative shrink-0 pb-3 text-xs font-semibold transition-colors sm:text-sm ${
                activeTab === tab
                  ? "text-[#347A35]"
                  : "text-[#555] hover:text-[#347A35]"
              }`}
            >
              {tab}

              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-[#347A35]" />
              )}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {filteredProducts.map((product, index) => (
            <div
              key={product.id}
              className={`group relative min-w-0 overflow-hidden border border-[#EAEAEA] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#B9D5B4] hover:shadow-lg ${
                index >= 4 ? "hidden lg:block" : ""
              }`}
            >
              {/* Product Image */}
              <div className="relative aspect-square overflow-hidden bg-[#FAFAFA] p-2 sm:p-3">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Discount Badge */}
                <div className="absolute right-2 top-2 flex h-9 w-9 rotate-12 items-center justify-center bg-red-600 text-center text-[9px] font-bold leading-3 text-white shadow-md sm:h-11 sm:w-11 sm:text-[10px]">
                  {product.discount}% OFF
                </div>

                {/* Wishlist */}
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#777] shadow-sm transition-all hover:text-red-500"
                >
                  <Heart
                    size={17}
                    className={
                      wishlist.includes(product.id)
                        ? "fill-red-500 text-red-500"
                        : ""
                    }
                  />
                </button>
              </div>

              {/* Product Details */}
              <div className="p-2.5 sm:p-3">
                <p className="text-[10px] font-medium text-[#438D3B] sm:text-xs">
                  {product.category}
                </p>

                <h3 className="mt-1 line-clamp-2 min-h-9 text-xs font-semibold leading-4 text-[#292929] transition-colors group-hover:text-[#347A35] sm:text-sm sm:leading-5">
                  {product.name}
                </h3>

                {/* Rating */}
                <div className="mt-2 flex flex-wrap items-center gap-1">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={11}
                        className={
                          star <= Math.round(product.rating)
                            ? "fill-[#F5B82E] text-[#F5B82E]"
                            : "fill-gray-200 text-gray-200"
                        }
                      />
                    ))}
                  </div>

                  <span className="text-[10px] text-[#999]">
                    ({product.reviews} Reviews)
                  </span>
                </div>

                {/* Price */}
                <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                  <span className="text-sm font-bold text-[#222] sm:text-base">
                    ৳{product.price}
                  </span>

                  <span className="text-[10px] text-[#999] line-through sm:text-xs">
                    ৳{product.oldPrice}
                  </span>
                </div>

                {/* View Product */}
                <Link
                  href="/shop"
                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md border border-[#347A35] py-2 text-[10px] font-semibold text-[#347A35] transition-all hover:bg-[#347A35] hover:text-white sm:text-xs"
                >
                  <ShoppingBag size={13} />
                  View Product
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Explore All */}
        <div className="mt-9 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center rounded-lg bg-[#347A35] px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-[#28642A] hover:shadow-lg"
          >
            Explore All Products
          </Link>
        </div>

      </div>
    </section>
  );
}
"use client";

import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  MessageSquareQuote,
  Star,
  Users,
} from "lucide-react";
import {
  API_BASE_URL,
  fetchHomeReviews,
  type HomeReview,
} from "@/lib/api";

function getImageUrl(photoURL?: string) {
  if (!photoURL) return "";

  if (photoURL.startsWith("http")) return photoURL;

  return `${API_BASE_URL}${photoURL.startsWith("/") ? "" : "/"}${photoURL}`;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function formatReviewDate(date: string) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function ReviewSkeleton() {
  return (
    <div className="min-w-0 animate-pulse rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="h-4 w-24 rounded bg-gray-200" />

      <div className="mt-4 space-y-2">
        <div className="h-3 w-full rounded bg-gray-200" />
        <div className="h-3 w-full rounded bg-gray-200" />
        <div className="h-3 w-2/3 rounded bg-gray-200" />
      </div>

      <div className="mt-5 flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-gray-200" />

        <div className="space-y-2">
          <div className="h-3 w-28 rounded bg-gray-200" />
          <div className="h-3 w-20 rounded bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

export default function CustomerReviews() {
  const [reviews, setReviews] = useState<HomeReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const response = await fetchHomeReviews();

        if (response.success && response.data) {
          setReviews(response.data);
        }
      } catch (error) {
        console.error("Failed to load homepage reviews:", error);
      } finally {
        setLoading(false);
      }
    };

    loadReviews();
  }, []);

  const handleScroll = () => {
    const track = carouselRef.current;

    if (!track) return;

    const cards = Array.from(track.children) as HTMLElement[];

    if (!cards.length) return;

    const center = track.scrollLeft + track.clientWidth / 2;

    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(center - cardCenter);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveIndex(closestIndex);
  };

  return (
    <section className="overflow-hidden bg-[#f7faf7] py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
     {/* Section Header */}
<div className="mb-6 w-full text-left">
  <h2 className="w-full text-left text-3xl font-bold tracking-tight text-gray-900 sm:text-3xl">
    What our Client Says
  </h2>
</div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <ReviewSkeleton key={index} />
            ))}
          </div>
        ) : reviews.length > 0 ? (
          <>
            {/* Reviews Carousel */}
            <div className="relative">
              <div
                ref={carouselRef}
                onScroll={handleScroll}
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5"
              >
                {reviews.map((review) => {
                  const imageUrl = getImageUrl(review.customerPhoto);

                  return (
                    <div
                      key={review._id}
                      className="group relative flex w-full shrink-0 snap-center flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_3px_15px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-[0_10px_25px_rgba(22,101,52,0.08)] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]"
                    >
                      {/* Decorative Quote */}
                      <div className="absolute right-4 top-4 text-green-50 transition-colors group-hover:text-green-100">
                        <MessageSquareQuote size={42} />
                      </div>

                      {/* Rating */}
                      <div className="relative z-10 flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <Star
                            key={index}
                            size={15}
                            className={
                              index < review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "fill-gray-100 text-gray-200"
                            }
                          />
                        ))}

                        <span className="ml-1.5 text-xs font-bold text-gray-700">
                          {review.rating.toFixed(1)}
                        </span>
                      </div>

                      {/* Review Message */}
                      <div className="relative z-10 py-3">
                        <p className="text-sm leading-[1.65] text-gray-600">
                          &ldquo;{review.comment}&rdquo;
                        </p>
                      </div>

                      {/* Customer Information */}
                      <div className="mt-1 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          {/* Profile Image */}
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-green-100 bg-green-50">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={review.customerName}
                                className="h-full w-full object-cover"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-xs font-bold text-green-700">
                                {getInitials(
                                  review.customerName || "Customer",
                                )}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <h3 className="truncate text-xs font-bold text-gray-900 sm:text-sm">
                                {review.customerName}
                              </h3>

                              <BadgeCheck
                                size={14}
                                className="shrink-0 fill-green-100 text-green-600"
                              />
                            </div>

                            <p className="mt-0.5 text-[11px] text-gray-400">
                              Verified Customer
                            </p>
                          </div>
                        </div>

                        {/* Review Date */}
                        <span className="shrink-0 text-[10px] text-gray-400 sm:text-[11px]">
                          {formatReviewDate(review.createdAt)}
                        </span>
                      </div>

                      {/* Bottom Accent */}
                      <div className="absolute bottom-0 left-0 h-1 w-0 bg-green-500 transition-all duration-500 group-hover:w-full" />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Pagination Dots */}
            <div className="mt-5 flex items-center justify-center gap-2">
              {reviews.map((review, index) => (
                <span
                  key={review._id}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    activeIndex === index
                      ? "w-6 bg-green-600"
                      : "w-2 bg-green-200"
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-green-200 bg-white px-5 py-12 text-center">
            <Users className="mx-auto text-green-600" size={42} />

            <h3 className="mt-4 text-lg font-bold text-gray-800">
              No Customer Reviews Yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Customer reviews will appear here once shoppers share their
              experiences with GreenBasket.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
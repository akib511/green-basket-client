"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Star,
  Pencil,
  Trash2,
  MessageSquare,
  Package,
  Loader2,
  X,
  Send,
  ShoppingBag,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  MessageCircle,
  Clock3,
  ShieldCheck,
  Leaf,
  ThumbsUp,
  AlertCircle,
  RefreshCw,
  ChevronRight,
} from "lucide-react";

type EligibleProduct = {
  productId: string;
  orderId: string;
  productName: string;
  imageUrl: string;
  price: number;
  orderNumber: string;
  deliveredAt: string;
  reviewed: boolean;
};

type Review = {
  _id: string;
  productId: string;
  orderId: string;
  rating: number;
  comment: string;
  productName: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
};

type ReviewForm = {
  productId: string;
  orderId: string;
  rating: number;
  comment: string;
};

type Toast = {
  message: string;
  type: "success" | "error";
};

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const API_URL = API_BASE.endsWith("/api")
  ? API_BASE
  : `${API_BASE}/api`;

const EMPTY_FORM: ReviewForm = {
  productId: "",
  orderId: "",
  rating: 5,
  comment: "",
};

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

const formatDate = (date: string) => {
  if (!date) return "Recently";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function CustomerReviewsPage() {
  const [eligibleProducts, setEligibleProducts] = useState<
    EligibleProduct[]
  >([]);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState<"write" | "my-reviews">(
    "write"
  );

  const [form, setForm] = useState<ReviewForm>(EMPTY_FORM);
  const [editingReview, setEditingReview] = useState<string | null>(null);

  const [toast, setToast] = useState<Toast | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = (message: string, type: Toast["type"]) => {
    setToast({ message, type });

    window.setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [eligibleResponse, reviewsResponse] = await Promise.all([
        fetch(`${API_URL}/reviews/eligible-products`, {
          credentials: "include",
        }),
        fetch(`${API_URL}/reviews/my`, {
          credentials: "include",
        }),
      ]);

      const eligibleData = await eligibleResponse.json();
      const reviewsData = await reviewsResponse.json();

      if (!eligibleResponse.ok || !eligibleData.success) {
        throw new Error(
          eligibleData.message || "Failed to load eligible products."
        );
      }

      if (!reviewsResponse.ok || !reviewsData.success) {
        throw new Error(
          reviewsData.message || "Failed to load your reviews."
        );
      }

      setEligibleProducts(eligibleData.data || []);
      setReviews(reviewsData.data || []);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Something went wrong.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingReview(null);
  };

  const selectProduct = (product: EligibleProduct) => {
    setForm({
      productId: product.productId,
      orderId: product.orderId,
      rating: 5,
      comment: "",
    });

    setEditingReview(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleSubmit = async () => {
    if (!form.productId || !form.orderId) {
      showToast("Please select a delivered product first.", "error");
      return;
    }

    if (!form.comment.trim()) {
      showToast("Please write your review before submitting.", "error");
      return;
    }

    if (form.comment.trim().length < 5) {
      showToast("Your review must contain at least 5 characters.", "error");
      return;
    }

    try {
      setSaving(true);

      const url = editingReview
        ? `${API_URL}/reviews/${editingReview}`
        : `${API_URL}/reviews`;

      const response = await fetch(url, {
        method: editingReview ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          comment: form.comment.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit review.");
      }

      showToast(
        editingReview
          ? "Your review has been updated successfully!"
          : "Thank you! Your review has been published.",
        "success"
      );

      resetForm();
      await fetchData();
      setActiveTab("my-reviews");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to submit review.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (review: Review) => {
    setForm({
      productId: review.productId,
      orderId: review.orderId,
      rating: review.rating,
      comment: review.comment,
    });

    setEditingReview(review._id);
    setActiveTab("write");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      const response = await fetch(
        `${API_URL}/reviews/${deleteTarget}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete review.");
      }

      showToast("Review deleted successfully.", "success");
      setDeleteTarget(null);

      if (editingReview === deleteTarget) {
        resetForm();
      }

      await fetchData();
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to delete review.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const pendingProducts = eligibleProducts.filter(
    (product) => !product.reviewed
  );

  const averageRating = reviews.length
    ? (
        reviews.reduce((total, review) => total + review.rating, 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const selectedProduct =
    eligibleProducts.find(
      (product) =>
        product.productId === form.productId &&
        product.orderId === form.orderId
    ) ||
    reviews.find(
      (review) =>
        review.productId === form.productId &&
        review.orderId === form.orderId
    );

  const renderStars = (
    rating: number,
    interactive = false,
    onSelect?: (value: number) => void,
    size = 18
  ) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => onSelect?.(star)}
          aria-label={`Rate ${star} out of 5`}
          className={
            interactive
              ? "rounded-md p-0.5 transition hover:scale-110"
              : "cursor-default"
          }
        >
          <Star
            size={size}
            className={
              star <= rating
                ? "fill-amber-400 text-amber-400"
                : "text-gray-200"
            }
          />
        </button>
      ))}
    </div>
  );

  const ratingLabel = [
    "",
    "Poor",
    "Fair",
    "Good",
    "Very Good",
    "Excellent",
  ][form.rating];

  if (loading) {
    return (
      <div className="space-y-7 pb-10">
        <div className="h-52 animate-pulse rounded-[28px] bg-gray-100" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl bg-gray-100"
            />
          ))}
        </div>

        <div className="h-16 animate-pulse rounded-2xl bg-gray-100" />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl bg-gray-100"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed right-5 top-5 z-[120] flex max-w-[calc(100vw-40px)] items-center gap-3 rounded-2xl border px-5 py-4 shadow-2xl ${
            toast.type === "success"
              ? "border-green-100 bg-white text-green-800"
              : "border-red-100 bg-white text-red-700"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={21} className="shrink-0" />
          ) : (
            <AlertCircle size={21} className="shrink-0" />
          )}

          <p className="text-sm font-semibold">{toast.message}</p>

          <button
            onClick={() => setToast(null)}
            className="ml-2 text-gray-400 transition hover:text-gray-700"
            aria-label="Close notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Premium Header */}
      <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#123B20] via-[#1B512B] to-[#28633A] px-6 py-8 text-white shadow-lg shadow-green-950/10 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/[0.05]" />
        <div className="pointer-events-none absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-green-300/[0.07] blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-green-50 backdrop-blur-sm">
              <Sparkles size={14} />
              Your Voice Matters
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Reviews & Ratings
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-7 text-green-100/85 sm:text-base">
              Your experience helps our community make better choices.
              Share your thoughts and let other shoppers know what you loved.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  setActiveTab("write");
                  resetForm();
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-green-900 shadow-md transition hover:-translate-y-0.5 hover:bg-green-50"
              >
                <MessageSquare size={17} />
                Write a Review
                <ArrowRight size={16} />
              </button>

              <button
                onClick={() => setActiveTab("my-reviews")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                My Reviews
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="relative flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.09] p-5 backdrop-blur-md lg:min-w-[230px] lg:flex-col lg:items-start">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
              <Star size={25} className="fill-amber-300" />
            </div>

            <div>
              <p className="text-sm text-green-100">Your Average Rating</p>

              <div className="mt-1 flex items-end gap-2">
                <span className="text-4xl font-bold">{averageRating}</span>
                <span className="mb-1 text-sm text-green-100/70">/ 5.0</span>
              </div>

              <div className="mt-2">
                {renderStars(Math.round(Number(averageRating)), false, undefined, 15)}
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-5 text-xs font-medium text-green-100/80">
          <span className="flex items-center gap-2">
            <ShieldCheck size={15} />
            Verified Purchases
          </span>

          <span className="flex items-center gap-2">
            <Leaf size={15} />
            Fresh Experiences
          </span>

          <span className="flex items-center gap-2">
            <MessageCircle size={15} />
            Community Feedback
          </span>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <MessageSquare size={21} />
            </div>

            <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-green-700">
              Published
            </span>
          </div>

          <p className="mt-4 text-sm font-medium text-gray-500">
            Total Reviews
          </p>

          <h2 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            {reviews.length.toString().padStart(2, "0")}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Reviews shared by you
          </p>
        </div>

        <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Star size={21} />
            </div>

            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
              Average
            </span>
          </div>

          <p className="mt-4 text-sm font-medium text-gray-500">
            Average Rating
          </p>

          <h2 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            {averageRating}
            <span className="ml-1 text-sm font-medium text-gray-400">/ 5</span>
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Based on your ratings
          </p>
        </div>

        <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag size={21} />
            </div>

            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700">
              Delivered
            </span>
          </div>

          <p className="mt-4 text-sm font-medium text-gray-500">
            Awaiting Review
          </p>

          <h2 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            {pendingProducts.length.toString().padStart(2, "0")}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Products ready for feedback
          </p>
        </div>
      </section>

      {/* Main Tabs */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Your Feedback Center
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Manage your product experiences in one place.
            </p>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="flex w-fit items-center gap-2 rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs font-semibold text-gray-600 transition hover:border-green-300 hover:bg-green-50 hover:text-green-800 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="flex gap-1 border-b border-gray-100 px-4 sm:px-6">
          <button
            onClick={() => setActiveTab("write")}
            className={`relative flex items-center gap-2 px-4 py-4 text-sm font-semibold transition ${
              activeTab === "write"
                ? "text-green-800"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <Pencil size={16} />
            Write a Review

            {activeTab === "write" && (
              <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-green-700" />
            )}
          </button>

          <button
            onClick={() => setActiveTab("my-reviews")}
            className={`relative flex items-center gap-2 px-4 py-4 text-sm font-semibold transition ${
              activeTab === "my-reviews"
                ? "text-green-800"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <MessageSquare size={16} />
            My Reviews

            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                activeTab === "my-reviews"
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {reviews.length}
            </span>

            {activeTab === "my-reviews" && (
              <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-green-700" />
            )}
          </button>
        </div>

        {/* Write Review Tab */}
        {activeTab === "write" && (
          <div className="space-y-7 p-5 sm:p-6">
            {editingReview && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-amber-600">
                    <Pencil size={16} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-amber-900">
                      Editing Your Review
                    </p>
                    <p className="text-xs text-amber-700">
                      Update your previous feedback.
                    </p>
                  </div>
                </div>

                <button
                  onClick={resetForm}
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100"
                >
                  <X size={15} />
                  Cancel
                </button>
              </div>
            )}

            {/* Selected Product */}
            {form.productId && selectedProduct && (
              <div className="rounded-2xl border border-green-100 bg-green-50/70 p-4 sm:p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-800">
                  <CheckCircle2 size={15} />
                  Selected Product
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-green-100 bg-white">
                    {selectedProduct.imageUrl ? (
                      <img
                        src={selectedProduct.imageUrl}
                        alt={selectedProduct.productName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package size={28} className="text-gray-300" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-gray-900">
                      {selectedProduct.productName}
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Verified purchase
                    </p>

                    {"price" in selectedProduct && (
                      <p className="mt-2 text-sm font-bold text-green-800">
                        {formatPrice(selectedProduct.price)}
                      </p>
                    )}
                  </div>

                  {!editingReview && (
                    <button
                      onClick={resetForm}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-white hover:text-red-500"
                      aria-label="Remove selected product"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Product Selection */}
            {!editingReview && (
              <div>
                <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      Choose a Product
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Select a product from your delivered orders.
                    </p>
                  </div>

                  <span className="w-fit rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">
                    {pendingProducts.length} Products Available
                  </span>
                </div>

                {pendingProducts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/70 px-6 py-12 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
                      <Package size={30} className="text-gray-300" />
                    </div>

                    <h3 className="mt-4 font-bold text-gray-800">
                      All Caught Up!
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                      You currently have no products waiting for a review.
                      Products from your delivered orders will appear here.
                    </p>

                    <button
                      onClick={() => setActiveTab("my-reviews")}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-green-800"
                    >
                      View My Reviews
                      <ArrowRight size={15} />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {pendingProducts.map((product) => {
                      const isSelected =
                        form.productId === product.productId &&
                        form.orderId === product.orderId;

                      return (
                        <button
                          key={`${product.orderId}-${product.productId}`}
                          type="button"
                          onClick={() => selectProduct(product)}
                          className={`group flex w-full gap-4 rounded-2xl border p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                            isSelected
                              ? "border-green-500 bg-green-50/50 ring-2 ring-green-100"
                              : "border-gray-100 bg-white hover:border-green-200"
                          }`}
                        >
                          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-50">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.productName}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <Package
                                  size={30}
                                  className="text-gray-300"
                                />
                              </div>
                            )}
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <h4 className="line-clamp-2 text-sm font-bold text-gray-900 transition group-hover:text-green-800">
                                {product.productName}
                              </h4>

                              <p className="mt-1.5 text-[11px] text-gray-400">
                                Order: {product.orderNumber}
                              </p>

                              <p className="mt-1 text-sm font-bold text-green-800">
                                {formatPrice(product.price)}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-[10px] font-semibold text-gray-400">
                                Delivered {formatDate(product.deliveredAt)}
                              </span>

                              <span
                                className={`flex items-center gap-1 text-xs font-bold ${
                                  isSelected
                                    ? "text-green-800"
                                    : "text-green-700"
                                }`}
                              >
                                {isSelected ? "Selected" : "Review"}
                                <ArrowRight size={13} />
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Review Composer */}
            {form.productId && (
              <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="border-b border-gray-100 bg-gray-50/70 px-5 py-5 sm:px-7">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-800">
                      <MessageSquare size={19} />
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-900">
                        {editingReview ? "Edit Your Review" : "Share Your Experience"}
                      </h3>

                      <p className="mt-0.5 text-xs text-gray-500">
                        Tell the community what you think.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 p-5 sm:p-7">
                  {/* Rating */}
                  <div>
                    <label className="mb-3 block text-sm font-bold text-gray-800">
                      How would you rate this product?
                    </label>

                    <div className="flex flex-wrap items-center gap-4 rounded-xl bg-gray-50 p-4">
                      {renderStars(
                        form.rating,
                        true,
                        (rating) =>
                          setForm((previous) => ({
                            ...previous,
                            rating,
                          })),
                        31
                      )}

                      <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                        {ratingLabel}
                      </span>
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label
                        htmlFor="review-comment"
                        className="text-sm font-bold text-gray-800"
                      >
                        Your Review
                      </label>

                      <span className="text-[11px] font-medium text-gray-400">
                        Required
                      </span>
                    </div>

                    <textarea
                      id="review-comment"
                      value={form.comment}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          comment: event.target.value,
                        }))
                      }
                      placeholder="Share your experience with product quality, freshness, packaging and overall satisfaction..."
                      rows={5}
                      maxLength={1000}
                      className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50/50 p-4 text-sm leading-7 text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-50"
                    />

                    <div className="mt-2 flex items-center justify-between text-[11px] text-gray-400">
                      <span>Minimum 5 characters</span>

                      <span
                        className={
                          form.comment.length >= 950
                            ? "font-semibold text-amber-600"
                            : ""
                        }
                      >
                        {form.comment.length}/1000
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center">
                    <button
                      onClick={resetForm}
                      disabled={saving}
                      className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleSubmit}
                      disabled={saving || !form.comment.trim()}
                      className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-7 py-3 text-sm font-bold text-white shadow-md shadow-green-900/10 transition hover:bg-green-800 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Send size={16} />
                      )}

                      {saving
                        ? "Please Wait..."
                        : editingReview
                          ? "Update Review"
                          : "Publish Review"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Review Guidelines */}
            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600">
                <ShieldCheck size={17} />
              </div>

              <div>
                <h4 className="text-xs font-bold text-blue-900">
                  A Few Review Guidelines
                </h4>

                <p className="mt-1 text-xs leading-6 text-blue-800/80">
                  Please share honest and helpful feedback based on your
                  actual purchase. Your review helps other customers make
                  informed shopping decisions.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* My Reviews Tab */}
        {activeTab === "my-reviews" && (
          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Your Published Reviews
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  All the feedback you have shared with the community.
                </p>
              </div>

              <span className="w-fit rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">
                {reviews.length} Total
              </span>
            </div>

            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/70 px-6 py-14 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
                  <MessageSquare size={30} className="text-gray-300" />
                </div>

                <h3 className="mt-4 font-bold text-gray-800">
                  No Reviews Yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Your product reviews will appear here after you publish
                  your first review.
                </p>

                <button
                  onClick={() => setActiveTab("write")}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-xs font-bold text-white transition hover:bg-green-800"
                >
                  <Pencil size={15} />
                  Write Your First Review
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <article
                    key={review._id}
                    className="group rounded-2xl border border-gray-100 bg-white p-4 transition hover:border-green-100 hover:shadow-md sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row">
                      <div className="flex min-w-0 gap-4">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                          {review.imageUrl ? (
                            <img
                              src={review.imageUrl}
                              alt={review.productName}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <Package
                              size={28}
                              className="text-gray-300"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h4 className="line-clamp-2 font-bold text-gray-900">
                            {review.productName || "Product Review"}
                          </h4>

                          <div className="mt-2 flex flex-wrap items-center gap-3">
                            {renderStars(review.rating)}

                            <span className="text-xs font-bold text-gray-700">
                              {review.rating}.0
                            </span>
                          </div>

                          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-400">
                            <Clock3 size={13} />
                            Reviewed on {formatDate(review.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex h-fit shrink-0 gap-2">
                        <button
                          onClick={() => handleEdit(review)}
                          className="flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-2.5 text-xs font-bold text-gray-600 transition hover:border-green-300 hover:bg-green-50 hover:text-green-800"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          onClick={() => setDeleteTarget(review._id)}
                          className="flex items-center gap-1.5 rounded-xl border border-red-100 px-3 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                      <div className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-500">
                        <MessageCircle size={14} />
                        Your Feedback
                      </div>

                      <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
                        {review.comment}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-bold text-green-800">
                        <ShieldCheck size={13} />
                        Verified Purchase
                      </span>

                      {review.updatedAt &&
                        review.updatedAt !== review.createdAt && (
                          <span className="text-[10px] text-gray-400">
                            Updated {formatDate(review.updatedAt)}
                          </span>
                        )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Community Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-green-100 bg-gradient-to-r from-green-50 to-white p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-800">
            <ThumbsUp size={23} />
          </div>

          <div>
            <h3 className="font-bold text-gray-900">
              Every Review Makes a Difference
            </h3>

            <p className="mt-1 text-xs leading-5 text-gray-500">
              Help the GreenBasket community shop smarter with your honest feedback.
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab("write")}
          className="flex w-fit shrink-0 items-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-green-800"
        >
          Share Feedback
          <ArrowRight size={15} />
        </button>
      </section>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-review-title"
            className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={25} />
            </div>

            <div className="mt-5 text-center">
              <h3
                id="delete-review-title"
                className="text-xl font-bold text-gray-900"
              >
                Delete This Review?
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Are you sure you want to permanently delete this review?
                This action cannot be undone.
              </p>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Keep Review
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Trash2 size={16} />
                )}

                {deleting ? "Deleting..." : "Delete Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
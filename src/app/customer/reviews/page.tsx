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

const API_URL = "http://localhost:5000/api";

export default function CustomerReviewsPage() {
  const [eligibleProducts, setEligibleProducts] = useState<EligibleProduct[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"write" | "my-reviews">("write");

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const [form, setForm] = useState<ReviewForm>({
    productId: "",
    orderId: "",
    rating: 5,
    comment: "",
  });

  const [editingReview, setEditingReview] = useState<string | null>(null);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });

    window.setTimeout(() => {
      setToast(null);
    }, 3000);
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
        throw new Error(eligibleData.message || "Failed to load products.");
      }

      if (!reviewsResponse.ok || !reviewsData.success) {
        throw new Error(reviewsData.message || "Failed to load reviews.");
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
    setForm({
      productId: "",
      orderId: "",
      rating: 5,
      comment: "",
    });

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
    setActiveTab("write");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (!form.productId || !form.orderId) {
      showToast("Please select a delivered product first.", "error");
      return;
    }

    if (!form.comment.trim()) {
      showToast("Please write your review.", "error");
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
          ? "Review updated successfully!"
          : "Review submitted successfully!",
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

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (reviewId: string) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/reviews/${reviewId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete review.");
      }

      showToast("Review deleted successfully.", "success");
      await fetchData();
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to delete review.",
        "error"
      );
    }
  };

  const renderStars = (
    rating: number,
    interactive = false,
    onSelect?: (value: number) => void
  ) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => onSelect?.(star)}
          className={interactive ? "cursor-pointer" : "cursor-default"}
        >
          <Star
            size={interactive ? 30 : 17}
            className={
              star <= rating
                ? "fill-amber-400 text-amber-400"
                : "text-gray-300"
            }
          />
        </button>
      ))}
    </div>
  );

  const pendingProducts = eligibleProducts.filter(
    (product) => !product.reviewed
  );

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-green-700" size={36} />
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-10">
      {toast && (
        <div
          className={`fixed right-5 top-5 z-[100] rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg ${
            toast.type === "success" ? "bg-green-700" : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-medium text-green-700">
            Customer Dashboard / Reviews
          </p>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Reviews & Ratings
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Share your shopping experience and help others choose better.
          </p>
        </div>

        <div className="flex h-12 w-fit items-center gap-2 rounded-xl bg-green-50 px-4 text-sm font-semibold text-green-800">
          <MessageSquare size={18} />
          {reviews.length} Reviews
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <MessageSquare size={21} />
          </div>
          <p className="text-sm text-gray-500">Total Reviews</p>
          <h2 className="mt-1 text-2xl font-bold text-gray-900">
            {reviews.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Star size={21} />
          </div>
          <p className="text-sm text-gray-500">Average Rating</p>
          <h2 className="mt-1 text-2xl font-bold text-gray-900">
            {reviews.length
              ? (
                  reviews.reduce((total, review) => total + review.rating, 0) /
                  reviews.length
                ).toFixed(1)
              : "0.0"}
            <span className="ml-1 text-sm font-medium text-gray-400">/ 5</span>
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <ShoppingBag size={21} />
          </div>
          <p className="text-sm text-gray-500">Awaiting Review</p>
          <h2 className="mt-1 text-2xl font-bold text-gray-900">
            {pendingProducts.length}
          </h2>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab("write")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "write"
              ? "border-green-700 text-green-800"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          Write a Review
        </button>

        <button
          onClick={() => setActiveTab("my-reviews")}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${
            activeTab === "my-reviews"
              ? "border-green-700 text-green-800"
              : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          My Reviews ({reviews.length})
        </button>
      </div>

      {/* Write Review */}
      {activeTab === "write" && (
        <div className="space-y-6">
          {editingReview && (
            <div className="flex items-center justify-between rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              <span className="font-medium">You are editing your review.</span>
              <button
                onClick={resetForm}
                className="flex items-center gap-1 font-semibold"
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          )}

          {form.productId && (
            <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
              <p className="mb-2 text-sm font-semibold text-green-800">
                Selected Product
              </p>

              <p className="font-bold text-gray-900">
                {eligibleProducts.find(
                  (product) =>
                    product.productId === form.productId &&
                    product.orderId === form.orderId
                )?.productName ||
                  reviews.find(
                    (review) => review.productId === form.productId
                  )?.productName ||
                  "Selected product"}
              </p>
            </div>
          )}

          {!editingReview && (
            <div>
              <h2 className="mb-3 text-lg font-bold text-gray-900">
                Choose a Delivered Product
              </h2>

              {pendingProducts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center">
                  <Package size={38} className="mx-auto mb-3 text-gray-300" />
                  <h3 className="font-semibold text-gray-800">
                    No Products Awaiting Review
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Products from your delivered orders will appear here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {pendingProducts.map((product) => (
                    <div
                      key={`${product.orderId}-${product.productId}`}
                      className={`flex gap-4 rounded-2xl border bg-white p-4 shadow-sm transition ${
                        form.productId === product.productId &&
                        form.orderId === product.orderId
                          ? "border-green-600 ring-2 ring-green-100"
                          : "border-gray-100"
                      }`}
                    >
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="text-gray-300" size={28} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-1 font-semibold text-gray-900">
                          {product.productName}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          Order: {product.orderNumber}
                        </p>

                        <p className="mt-1 font-semibold text-green-800">
                          ৳{Number(product.price).toLocaleString("en-BD")}
                        </p>

                        <button
                          onClick={() => selectProduct(product)}
                          className="mt-2 rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-800"
                        >
                          Select Product
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {form.productId && (
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-bold text-gray-900">
                {editingReview ? "Edit Your Review" : "Write Your Review"}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                How was your experience with this product?
              </p>

              <div className="mt-6">
                <label className="mb-3 block text-sm font-semibold text-gray-800">
                  Your Rating
                </label>

                {renderStars(form.rating, true, (rating) =>
                  setForm((previous) => ({ ...previous, rating }))
                )}

                <p className="mt-2 text-sm font-medium text-amber-600">
                  {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][
                    form.rating
                  ]}
                </p>
              </div>

              <div className="mt-6">
                <label className="mb-2 block text-sm font-semibold text-gray-800">
                  Your Review
                </label>

                <textarea
                  value={form.comment}
                  onChange={(event) =>
                    setForm((previous) => ({
                      ...previous,
                      comment: event.target.value,
                    }))
                  }
                  placeholder="Tell others about product quality, freshness and your experience..."
                  rows={5}
                  maxLength={1000}
                  className="w-full resize-none rounded-xl border border-gray-200 p-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {form.comment.length}/1000 characters
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Send size={17} />
                  )}
                  {editingReview ? "Update Review" : "Submit Review"}
                </button>

                <button
                  onClick={resetForm}
                  className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* My Reviews */}
      {activeTab === "my-reviews" && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
              <MessageSquare
                size={40}
                className="mx-auto mb-3 text-gray-300"
              />
              <h3 className="font-semibold text-gray-800">No Reviews Yet</h3>
              <p className="mt-2 text-sm text-gray-500">
                Your submitted product reviews will appear here.
              </p>
            </div>
          ) : (
            reviews.map((review) => (
              <div
                key={review._id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="flex gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-50">
                      {review.imageUrl ? (
                        <img
                          src={review.imageUrl}
                          alt={review.productName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package size={25} className="text-gray-300" />
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-gray-900">
                        {review.productName}
                      </h3>

                      <div className="mt-2">{renderStars(review.rating)}</div>

                      <p className="mt-2 text-xs text-gray-400">
                        Reviewed on{" "}
                        {new Date(review.createdAt).toLocaleDateString(
                          "en-BD",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex h-fit gap-2">
                    <button
                      onClick={() => handleEdit(review)}
                      className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-green-600 hover:text-green-700"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(review._id)}
                      className="flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-gray-50 p-4">
                  <p className="text-sm leading-7 text-gray-600">
                    {review.comment}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-green-700">
                  <CheckCircle2 size={14} />
                  Verified Purchase
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
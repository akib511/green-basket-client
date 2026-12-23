"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Loader2,
  Store,
  Leaf,
  AlertTriangle,
  X,
} from "lucide-react";

import {
  fetchCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  type CartData,
} from "@/lib/api";
import { showToast } from "@/lib/toast";

type PendingAction =
  | { type: "remove"; productId: string; productName: string }
  | { type: "clear" }
  | null;

export default function CartPage() {
  const [cart, setCart] = useState<CartData>({
    items: [],
    totalQuantity: 0,
    subtotal: 0,
    totalItems: 0,
  });

  const [loading, setLoading] = useState(true);
  const [updatingProduct, setUpdatingProduct] = useState<string | null>(null);
  const [removingProduct, setRemovingProduct] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const isDeleting = removingProduct !== null || clearing;

  const loadCart = useCallback(async () => {
    try {
      const result = await fetchCart();

      if (result.success && result.data) {
        setCart(result.data);
      } else {
        showToast.error(
          "Could not load cart",
          result.message || "Please try again.",
        );
      }
    } catch {
      showToast.error(
        "Could not load cart",
        "Unable to load your cart. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => deferInEffect(() => {
    loadCart();
  }), [loadCart]);

  const formatPrice = (price: number) =>
    `৳${price.toLocaleString("en-BD", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const handleQuantityChange = async (
    productId: string,
    quantity: number,
  ) => {
    if (quantity < 1) return;

    setUpdatingProduct(productId);

    try {
      const result = await updateCartItem(productId, quantity);

      if (result.success) {
        await loadCart();
        window.dispatchEvent(new Event("cart-updated"));
        showToast.success("Cart updated", "Item quantity has been updated.");
      } else {
        showToast.error(
          "Could not update cart",
          result.message || "Unable to update quantity.",
        );
      }
    } catch {
      showToast.error(
        "Could not update cart",
        "Something went wrong. Please try again.",
      );
    } finally {
      setUpdatingProduct(null);
    }
  };

  const handleRemove = async (productId: string) => {
    setRemovingProduct(productId);

    try {
      const result = await removeCartItem(productId);

      if (result.success) {
        setPendingAction(null);
        await loadCart();
        window.dispatchEvent(new Event("cart-updated"));
        showToast.success(
          "Item removed",
          "The item was removed from your cart.",
        );
      } else {
        showToast.error(
          "Could not remove item",
          result.message || "Unable to remove product.",
        );
      }
    } catch {
      showToast.error(
        "Could not remove item",
        "Something went wrong. Please try again.",
      );
    } finally {
      setRemovingProduct(null);
    }
  };

  const handleClearCart = async () => {
    setClearing(true);

    try {
      const result = await clearCart();

      if (result.success) {
        setPendingAction(null);
        await loadCart();
        window.dispatchEvent(new Event("cart-updated"));
        showToast.success(
          "Cart cleared",
          "All items were removed from your cart.",
        );
      } else {
        showToast.error(
          "Could not clear cart",
          result.message || "Unable to clear cart.",
        );
      }
    } catch {
      showToast.error(
        "Could not clear cart",
        "Something went wrong. Please try again.",
      );
    } finally {
      setClearing(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingAction || isDeleting) return;

    if (pendingAction.type === "remove") {
      await handleRemove(pendingAction.productId);
      return;
    }

    await handleClearCart();
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-green-600" />
          <p className="text-sm font-medium text-gray-500">
            Loading your cart...
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#F7F9F5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-700">
            <Leaf size={16} />
            <span>GreenBasket Shopping</span>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                My Shopping Cart
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Review your groceries before proceeding to checkout.
              </p>
            </div>

            <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-800">
              {cart.totalQuantity} Items
            </span>
          </div>
        </div>

        {cart.items.length === 0 ? (
          <div className="rounded-3xl border border-green-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600">
              <ShoppingCart size={36} />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-gray-900">
              Your Cart is Empty
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              You haven&apos;t added any groceries yet. Explore our marketplace
              and find something fresh for your home.
            </p>

            <Link
              href="/shop"
              className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-green-600 px-6 text-sm font-semibold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
            >
              <ShoppingBag size={18} />
              Explore Products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
            {/* Cart Products */}
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between rounded-2xl border border-green-100 bg-white px-5 py-4">
                <div>
                  <h2 className="font-bold text-gray-900">
                    Cart Items ({cart.totalItems})
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Your selected grocery products
                  </p>
                </div>

                <button
                  onClick={() => setPendingAction({ type: "clear" })}
                  disabled={clearing || removingProduct !== null}
                  className="flex items-center gap-1.5 text-xs font-semibold text-red-500 transition hover:text-red-700 disabled:opacity-50"
                >
                  <Trash2 size={15} />
                  Clear Cart
                </button>
              </div>

              {cart.items.map((item) => (
                <div
                  key={item.productId}
                  className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
                >
                  <div className="flex gap-4">
                    {/* Product Image */}
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-green-50 sm:h-28 sm:w-28">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          unoptimized
                          sizes="112px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-green-300">
                          <ShoppingBag size={30} />
                        </div>
                      )}
                    </div>

                    {/* Product Information */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <h3 className="line-clamp-2 font-bold text-gray-900">
                          {item.productName}
                        </h3>

                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                          <Store size={13} />
                          {item.storeName}
                        </p>

                        <p className="mt-2 text-sm font-bold text-green-700">
                          {formatPrice(item.price)}
                          <span className="ml-1 font-normal text-gray-400">
                            / {item.unit}
                          </span>
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        {/* Quantity */}
                        <div className="flex h-9 items-center rounded-lg border border-green-100">
                          <button
                            onClick={() =>
                              handleQuantityChange(
                                item.productId,
                                item.quantity - 1,
                              )
                            }
                            disabled={
                              item.quantity <= 1 ||
                              updatingProduct === item.productId ||
                              isDeleting
                            }
                            aria-label="Decrease quantity"
                            className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-green-50 disabled:opacity-30"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="min-w-8 text-center text-sm font-bold text-gray-800">
                            {updatingProduct === item.productId ? (
                              <Loader2
                                size={14}
                                className="mx-auto animate-spin"
                              />
                            ) : (
                              item.quantity
                            )}
                          </span>

                          <button
                            onClick={() =>
                              handleQuantityChange(
                                item.productId,
                                item.quantity + 1,
                              )
                            }
                            disabled={
                              updatingProduct === item.productId || isDeleting
                            }
                            aria-label="Increase quantity"
                            className="flex h-9 w-9 items-center justify-center text-gray-600 transition hover:bg-green-50 disabled:opacity-30"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-extrabold text-gray-900">
                            {formatPrice(item.price * item.quantity)}
                          </span>

                          <button
                            onClick={() =>
                              setPendingAction({
                                type: "remove",
                                productId: item.productId,
                                productName: item.productName,
                              })
                            }
                            disabled={
                              isDeleting ||
                              updatingProduct === item.productId
                            }
                            aria-label={`Remove ${item.productName}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-red-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-1 py-2 text-sm font-semibold text-green-700 transition hover:text-green-900"
              >
                <ArrowRight size={16} className="rotate-180" />
                Continue Shopping
              </Link>
            </div>

            {/* Order Summary */}
            <aside className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm lg:sticky lg:top-24">
              <h2 className="text-lg font-extrabold text-gray-900">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Total Products</span>
                  <span className="font-semibold text-gray-800">
                    {cart.totalItems}
                  </span>
                </div>

                <div className="flex justify-between text-gray-500">
                  <span>Total Quantity</span>
                  <span className="font-semibold text-gray-800">
                    {cart.totalQuantity}
                  </span>
                </div>

                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-800">
                    {formatPrice(cart.subtotal)}
                  </span>
                </div>

                <div className="border-t border-dashed border-gray-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">
                      Total Amount
                    </span>
                    <span className="text-xl font-extrabold text-green-700">
                      {formatPrice(cart.subtotal)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-green-50 p-4">
                <div className="flex items-start gap-2">
                  <Leaf
                    size={17}
                    className="mt-0.5 shrink-0 text-green-600"
                  />
                  <p className="text-xs leading-5 text-green-800">
                    Fresh groceries from trusted local stores, delivered
                    with care.
                  </p>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 text-sm font-bold text-white shadow-md shadow-green-600/20 transition hover:bg-green-700"
              >
                Proceed to Checkout
                <ArrowRight size={17} />
              </Link>

              <p className="mt-3 text-center text-[11px] text-gray-400">
                Shipping and payment details are calculated at checkout.
              </p>
            </aside>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {pendingAction && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isDeleting) {
              setPendingAction(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cart-delete-title"
            aria-describedby="cart-delete-description"
            className="relative w-full max-w-md animate-in fade-in zoom-in-95 rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl duration-200 sm:p-7"
          >
            <button
              type="button"
              onClick={() => setPendingAction(null)}
              disabled={isDeleting}
              aria-label="Close dialog"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-40"
            >
              <X size={19} />
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
              <AlertTriangle size={30} />
            </div>

            <div className="mt-5 text-center">
              <h2
                id="cart-delete-title"
                className="text-xl font-extrabold text-gray-900"
              >
                {pendingAction.type === "clear"
                  ? "Clear Your Cart?"
                  : "Remove from Cart?"}
              </h2>

              <p
                id="cart-delete-description"
                className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-500"
              >
                {pendingAction.type === "clear" ? (
                  <>
                    Are you sure you want to remove all products from your
                    shopping cart? This action cannot be undone.
                  </>
                ) : (
                  <>
                    Are you sure you want to remove{" "}
                    <span className="font-semibold text-gray-800">
                      {pendingAction.productName}
                    </span>{" "}
                    from your shopping cart? This action cannot be undone.
                  </>
                )}
              </p>
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                disabled={isDeleting}
                className="flex h-12 flex-1 items-center justify-center rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 text-sm font-bold text-white shadow-md shadow-red-500/20 transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={17} />
                    {pendingAction.type === "clear"
                      ? "Clear Cart"
                      : "Delete"}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
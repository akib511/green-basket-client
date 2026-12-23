"use client";

import { apiFetch } from "@/lib/api-fetch";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Save,
  Package,
  Tag,
  Boxes,
  CircleAlert,
  CheckCircle2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Product {
  _id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  image: string;
  price: number;
  discountPrice: number | null;
  unit: string;
  stock: number;
  status: "available" | "out_of_stock";
  isOwner?: boolean;
}

interface Category {
  _id: string;
  name: string;
}

function EditProductPageInner() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState("");

  const [categories, setCategories] = useState<Category[]>([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [unit, setUnit] = useState("kg");
  const [stock, setStock] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    if (sessionPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const role = (
      session.user as typeof session.user & { role?: string }
    ).role;

    if (role !== "manager") {
      router.replace("/");
      return;
    }

    if (!productId) return;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setPageError("");

        const [productsResponse, categoriesResponse] =
          await Promise.all([
            apiFetch(`${API_BASE_URL}/api/manager/products`, {
              credentials: "include",
              cache: "no-store",
            }),
            apiFetch(`${API_BASE_URL}/api/categories`, {
              cache: "no-store",
            }),
          ]);

        const productsResult = await productsResponse.json();
        const categoriesResult = await categoriesResponse.json();

        if (!productsResponse.ok || !productsResult.success) {
          throw new Error(
            productsResult.message || "Unable to load products"
          );
        }

        if (!categoriesResponse.ok || !categoriesResult.success) {
          throw new Error(
            categoriesResult.message || "Unable to load categories"
          );
        }

        const productList: Product[] =
          productsResult.data.products || [];

        const selectedProduct = productList.find(
          (product) => product._id === productId
        );

        if (!selectedProduct) {
          throw new Error(
            "Product not found or you don't have permission to edit it."
          );
        }

        if (selectedProduct.isOwner === false) {
          showToast.error("Access denied", "You can only edit products from your own store.");
          router.replace("/manager/products");
          return;
        }

        setCategories(categoriesResult.data || []);

        setName(selectedProduct.name);
        setDescription(selectedProduct.description);
        setCategoryId(selectedProduct.categoryId);
        setPrice(String(selectedProduct.price));
        setDiscountPrice(
          selectedProduct.discountPrice !== null
            ? String(selectedProduct.discountPrice)
            : ""
        );
        setUnit(selectedProduct.unit);
        setStock(String(selectedProduct.stock));
        setImageUrl(selectedProduct.image);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Something went wrong";

        setPageError(message);
        showToast.error("Failed to load product", message);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [session, sessionPending, router, productId]);

  const validateForm = () => {
    if (
      !name.trim() ||
      !description.trim() ||
      !categoryId ||
      !unit.trim() ||
      !imageUrl.trim()
    ) {
      showToast.error("Missing information", "Please fill in all required fields.");
      return false;
    }

    try {
      const parsedUrl = new URL(imageUrl.trim());

      if (
        parsedUrl.protocol !== "http:" &&
        parsedUrl.protocol !== "https:"
      ) {
        throw new Error("Invalid image URL");
      }
    } catch {
      showToast.error("Invalid image URL", "Please enter a valid image URL.");
      return false;
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);
    const numericDiscount = Number(discountPrice);

    if (!price.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      showToast.error("Invalid price", "Please enter a valid product price.");
      return false;
    }

    if (
      !stock.trim() ||
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      showToast.error("Invalid stock", "Stock must be a valid non-negative whole number.");
      return false;
    }

    if (discountPrice.trim()) {
      if (
        !Number.isFinite(numericDiscount) ||
        numericDiscount < 0 ||
        numericDiscount >= numericPrice
      ) {
        showToast.error(
          "Invalid discount price",
          "Discount price must be less than the regular price."
        );
        return false;
      }
    }

    return true;
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setSaving(true);

      const productData = {
        name: name.trim(),
        description: description.trim(),
        categoryId,
        price: Number(price),
        discountPrice: discountPrice.trim()
          ? Number(discountPrice)
          : null,
        unit: unit.trim(),
        stock: Number(stock),
        imageUrl: imageUrl.trim(),
      };

      const response = await apiFetch(
        `${API_BASE_URL}/api/manager/products/${productId}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productData),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update product"
        );
      }

      showToast.success("Product updated", `${productData.name} has been saved.`);

      setTimeout(() => {
        router.push("/manager/products");
      }, 1000);
    } catch (error) {
      showToast.error(
        "Failed to update product",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (sessionPending || loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100">
            <Loader2 className="h-7 w-7 animate-spin text-green-700" />
          </div>
          <p className="text-sm font-medium text-gray-500">
            Loading product information...
          </p>
        </div>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
            <CircleAlert className="h-7 w-7 text-red-500" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Unable to Load Product
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {pageError}
          </p>

          <Link
            href="/manager/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F1] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl space-y-7">
        <div>
          <Link
            href="/manager/products"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-green-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-green-700">
                <span className="h-2 w-2 rounded-full bg-green-600" />
                Store Inventory
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Edit Product
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Update your product information and inventory details.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-xl border border-green-100 bg-white px-4 py-3 text-sm font-semibold text-green-700">
              <CheckCircle2 className="h-4 w-4" />
              Editing Product
            </div>
          </div>
        </div>

        <form onSubmit={handleUpdate} className="space-y-6">
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                <Package className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Basic Information
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Update your product name and description.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Product Name <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Fresh Red Apples"
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description <span className="text-red-500">*</span>
                </label>

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe your product..."
                  rows={5}
                  className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category <span className="text-red-500">*</span>
                </label>

                <select
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm text-gray-700 outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100"
                  required
                >
                  <option value="">Select a category</option>

                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Tag className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Pricing & Stock
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Manage product pricing and available quantity.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Regular Price (৳) <span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="0.00"
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Discount Price (৳)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={discountPrice}
                  onChange={(event) => setDiscountPrice(event.target.value)}
                  placeholder="Optional"
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100"
                />

                <p className="mt-2 text-xs text-gray-400">
                  Leave empty if there is no discount.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Unit <span className="text-red-500">*</span>
                </label>

                <select
                  value={unit}
                  onChange={(event) => setUnit(event.target.value)}
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm text-gray-700 outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100"
                  required
                >
                  {["kg", "g", "piece", "dozen", "liter", "ml", "pack", "box"].map(
                    (item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Available Stock <span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  placeholder="0"
                  className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100"
                  required
                />
              </div>
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-xl bg-green-50 p-4">
              <Boxes className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
              <p className="text-xs leading-5 text-green-800">
                Product status will automatically update based on available
                stock. Zero stock means the product will be marked Out of Stock.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ImagePlus className="h-5 w-5" />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Product Photography
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Update your product image using an image URL.
                </p>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Product Image URL <span className="text-red-500">*</span>
              </label>

              <input
                type="url"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="https://example.com/product-image.jpg"
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-green-600 focus:bg-white focus:ring-2 focus:ring-green-100"
                required
              />
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
                Image Preview
              </p>

              {imageUrl.trim() ? (
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <img
                    src={imageUrl}
                    alt="Product preview"
                    className="h-40 w-full rounded-xl object-cover sm:w-48"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <p className="text-xs text-gray-500">
                    Preview of your updated product image.
                  </p>
                </div>
              ) : (
                <div className="flex h-36 flex-col items-center justify-center text-gray-400">
                  <ImagePlus className="h-9 w-9" />
                  <p className="mt-2 text-xs">
                    Enter an image URL to see the preview.
                  </p>
                </div>
              )}
            </div>
          </section>

          <div className="sticky bottom-3 z-10 flex flex-col-reverse justify-between gap-3 rounded-2xl border border-gray-100 bg-white/95 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center">
            <Link
              href="/manager/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Cancel
            </Link>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-green-700/15 transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Product...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Update Product
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EditProductPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F6F8F3]" />}>
      <EditProductPageInner />
    </Suspense>
  );
}
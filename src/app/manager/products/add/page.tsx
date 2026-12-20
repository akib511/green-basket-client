"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgePercent,
  ImagePlus,
  Loader2,
  Package,
  PackagePlus,
  ScanLine,
  Sparkles,
  X,
  Link2,
  CheckCircle2,
  Star,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useManagerToast } from "../../layout";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
}

const inputClass =
  "w-full rounded-xl border border-[#E5EAE2] bg-[#FAFCF9] px-4 py-3 text-sm text-[#183B27] outline-none transition placeholder:text-[#A0AA9F] focus:border-[#39834C] focus:bg-white focus:ring-4 focus:ring-[#39834C]/10";

const labelClass =
  "mb-2 block text-[12px] font-bold tracking-wide text-[#344A38]";

export default function AddProductPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { showToast } = useManagerToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [unit, setUnit] = useState("kg");
  const [stock, setStock] = useState("");

  const [isFeatured, setIsFeatured] = useState(false);

  const [imageUrl, setImageUrl] = useState("");
  const [preview, setPreview] = useState("");
  const [imageError, setImageError] = useState(false);

  const role = (session?.user as { role?: string } | undefined)?.role;

  // Authentication
  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (role !== "manager") {
      router.replace("/");
    }
  }, [session, isPending, role, router]);

  // Fetch Categories
  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/categories`, {
          credentials: "include",
        });

        const result = (await response.json().catch(() => null)) as
          | ApiResponse<Category[]>
          | null;

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Failed to load categories."
          );
        }

        if (active) {
          setCategories(result.data || []);
        }
      } catch (err) {
        if (active) {
          showToast(
            err instanceof Error
              ? err.message
              : "Failed to load categories.",
            "error"
          );
        }
      } finally {
        if (active) {
          setLoadingCategories(false);
        }
      }
    };

    fetchCategories();

    return () => {
      active = false;
    };
  }, [showToast]);

  // Validate Image URL
  const handleImageUrlChange = (value: string) => {
    setImageUrl(value);
    setImageError(false);

    const trimmedValue = value.trim();

    if (!trimmedValue) {
      setPreview("");
      return;
    }

    try {
      const parsedUrl = new URL(trimmedValue);

      if (
        parsedUrl.protocol === "https:" ||
        parsedUrl.protocol === "http:"
      ) {
        setPreview(trimmedValue);
      } else {
        setPreview("");
      }
    } catch {
      setPreview("");
    }
  };

  const validateImageUrl = () => {
    try {
      const parsedUrl = new URL(imageUrl.trim());

      if (
        parsedUrl.protocol !== "https:" &&
        parsedUrl.protocol !== "http:"
      ) {
        return false;
      }

      return true;
    } catch {
      return false;
    }
  };

  // Submit Product
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      showToast("Please enter a product name.", "error");
      return;
    }

    if (!description.trim()) {
      showToast("Please enter a product description.", "error");
      return;
    }

    if (!categoryId) {
      showToast("Please select a category.", "error");
      return;
    }

    if (!imageUrl.trim() || !validateImageUrl()) {
      showToast("Please enter a valid product image URL.", "error");
      return;
    }

    if (imageError) {
      showToast("This image URL is not loading. Please use another URL.", "error");
      return;
    }

    if (Number(price) <= 0 || Number(stock) < 0 || !Number.isInteger(Number(stock))) {
      showToast("Please enter a valid price and stock quantity.", "error");
      return;
    }

    if (
      discountPrice &&
      (Number(discountPrice) <= 0 ||
        Number(discountPrice) >= Number(price))
    ) {
      showToast(
        "Discount price must be positive and lower than regular price.",
        "error"
      );
      return;
    }

    const productData = {
      name: name.trim(),
      description: description.trim(),
      categoryId,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : undefined,
      unit,
      stock: Number(stock),
      imageUrl: imageUrl.trim(),
      isFeatured,
    };

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_BASE_URL}/api/manager/products`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(productData),
        }
      );

      const result = (await response.json().catch(() => null)) as
        | ApiResponse<unknown>
        | null;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message ||
            `Failed to add product (HTTP ${response.status}).`
        );
      }

      showToast(
        "Your product has been added successfully!",
        "success"
      );

      window.setTimeout(() => {
        router.push("/manager/products");
      }, 1200);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Something went wrong.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || !session?.user || role !== "manager") {
    return (
      <div className="flex min-h-[calc(100vh-76px)] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#23713A]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-76px)] bg-[#F4F7F1] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1200px]">

        {/* Page Heading */}
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[2px] text-[#43804D]">
              <Package size={13} />
              Inventory / Products
            </div>

            <h2 className="text-xl font-black tracking-tight text-[#183B27] sm:text-2xl">
              Create a product
            </h2>

            <p className="mt-1 text-[13px] text-[#819083]">
              Fill in the details below to publish your product.
            </p>
          </div>

          <Link
            href="/manager/dashboard"
            className="inline-flex items-center gap-2 self-start rounded-lg border border-[#E7ECE5] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#526354] transition hover:border-[#2C7540] hover:text-[#23713A]"
          >
            <ArrowLeft size={15} />
            Back to Dashboard
          </Link>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_330px]">

            {/* Left Column */}
            <div className="space-y-5">

              {/* Basic Information */}
              <section className="rounded-2xl border border-[#E8EDE5] bg-white p-5 shadow-[0_4px_20px_rgba(31,65,39,0.03)] sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF4E8] text-[#26703A]">
                    <ScanLine size={19} />
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-[#183B27]">
                      Basic Information
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#91A092]">
                      Tell customers what makes your product special.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className={labelClass}>
                      PRODUCT NAME <span className="text-red-500">*</span>
                    </label>

                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Fresh Organic Red Apples"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      PRODUCT CATEGORY <span className="text-red-500">*</span>
                    </label>

                    <select
                      required
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      disabled={loadingCategories}
                      className={inputClass}
                    >
                      <option value="">
                        {loadingCategories
                          ? "Loading categories..."
                          : "Choose a category"}
                      </option>

                      {categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))}
                    </select>

                    {!loadingCategories && categories.length === 0 && (
                      <p className="mt-2 text-xs text-amber-700">
                        No categories found. Seed categories in the server before adding products.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>
                      PRODUCT DESCRIPTION{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      required
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the freshness, quality and details of your product..."
                      className={`${inputClass} resize-none`}
                    />

                    <p className="mt-1.5 text-right text-[10px] text-[#A0AA9F]">
                      {description.length} characters
                    </p>
                  </div>
                </div>
              </section>

              {/* Pricing & Stock */}
              <section className="rounded-2xl border border-[#E8EDE5] bg-white p-5 shadow-[0_4px_20px_rgba(31,65,39,0.03)] sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF3DF] text-[#C17B25]">
                    <BadgePercent size={20} />
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-[#183B27]">
                      Pricing & Stock
                    </h3>

                    <p className="mt-0.5 text-[11px] text-[#91A092]">
                      Set your selling price and available quantity.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      REGULAR PRICE (৳) *
                    </label>

                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#819083]">
                        ৳
                      </span>

                      <input
                        required
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="150.00"
                        className={`${inputClass} pl-8`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      DISCOUNT PRICE (৳)
                    </label>

                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#819083]">
                        ৳
                      </span>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={discountPrice}
                        onChange={(e) => setDiscountPrice(e.target.value)}
                        placeholder="Optional"
                        className={`${inputClass} pl-8`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      SELLING UNIT *
                    </label>

                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className={inputClass}
                    >
                      <option value="kg">Kilogram (kg)</option>
                      <option value="g">Gram (g)</option>
                      <option value="piece">Piece</option>
                      <option value="litre">Litre</option>
                      <option value="ml">Millilitre (ml)</option>
                      <option value="pack">Pack</option>
                      <option value="dozen">Dozen</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      STOCK QUANTITY *
                    </label>

                    <input
                      required
                      type="number"
                      min="0"
                      step="1"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      placeholder="e.g. 50"
                      className={inputClass}
                    />
                  </div>
                </div>

                {price &&
                  discountPrice &&
                  Number(discountPrice) > 0 &&
                  Number(discountPrice) < Number(price) && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#F0F7EA] p-3.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DCEED2] text-[#377A36]">
                        <Sparkles size={17} />
                      </div>

                      <div>
                        <p className="text-[13px] font-bold text-[#2B6534]">
                          Discount applied
                        </p>

                        <p className="mt-0.5 text-[11px] text-[#789276]">
                          Customers save ৳
                          {(Number(price) - Number(discountPrice)).toFixed(2)}{" "}
                          on this product.
                        </p>
                      </div>
                    </div>
                  )}
              </section>

              {/* Featured Product */}
              <section className="rounded-2xl border border-[#E8EDE5] bg-white p-5 shadow-[0_4px_20px_rgba(31,65,39,0.03)] sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF5DD] text-[#C28A20]">
                      <Star size={19} />
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-[#183B27]">
                        Featured Product
                      </h3>

                      <p className="mt-1 text-[11px] leading-5 text-[#91A092]">
                        Highlight this product in the homepage Featured Products section.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isFeatured}
                    aria-label="Mark as featured product"
                    onClick={() => setIsFeatured((current) => !current)}
                    className={`relative mt-1 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                      isFeatured ? "bg-[#27743C]" : "bg-[#D6DED4]"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                        isFeatured ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div
                  className={`mt-4 flex items-center gap-2 rounded-xl p-3 transition ${
                    isFeatured
                      ? "bg-[#F0F7EA] text-[#36733F]"
                      : "bg-[#F6F8F4] text-[#839184]"
                  }`}
                >
                  <Sparkles size={16} className="shrink-0" />

                  <p className="text-[11px] font-semibold">
                    {isFeatured
                      ? "This product will be eligible to appear in Featured Products."
                      : "This product will be added normally without featured status."}
                  </p>
                </div>
              </section>
            </div>

            {/* Right Column */}
            <aside className="space-y-5">

              {/* Product Photography */}
              <section className="rounded-2xl border border-[#E8EDE5] bg-white p-5 shadow-[0_4px_20px_rgba(31,65,39,0.03)]">
                <div className="mb-4">
                  <h3 className="text-base font-extrabold text-[#183B27]">
                    Product Photography
                  </h3>

                  <p className="mt-0.5 text-[11px] leading-5 text-[#91A092]">
                    Add a product image using an image URL.
                  </p>
                </div>

                {/* Image Preview */}
                {preview && !imageError ? (
                  <div className="group relative overflow-hidden rounded-xl border border-[#E5EAE2] bg-[#F7F9F5]">
                    <img
                      src={preview}
                      alt="Product preview"
                      onError={() => setImageError(true)}
                      onLoad={() => setImageError(false)}
                      className="h-[220px] w-full object-cover"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent p-3 pt-10">
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                        <CheckCircle2 size={14} />
                        Image Preview
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl("");
                          setPreview("");
                          setImageError(false);
                        }}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-red-600 transition hover:bg-red-50"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[170px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C8DAC6] bg-[#F7FAF5] px-4 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E3F0DE] text-[#397C42]">
                      {imageError ? (
                        <X size={24} />
                      ) : (
                        <ImagePlus size={24} />
                      )}
                    </div>

                    <span className="text-[13px] font-bold text-[#254A30]">
                      {imageError
                        ? "Image could not be loaded"
                        : "Your image preview"}
                    </span>

                    <span className="mt-1 text-[11px] text-[#8C9A8D]">
                      {imageError
                        ? "Please check your image URL."
                        : "Paste an image URL below."}
                    </span>
                  </div>
                )}

                {/* Image URL Input */}
                <div className="mt-4">
                  <label className={labelClass}>
                    PRODUCT IMAGE URL{" "}
                    <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Link2
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#819083]"
                    />

                    <input
                      type="url"
                      required
                      value={imageUrl}
                      onChange={(e) =>
                        handleImageUrlChange(e.target.value)
                      }
                      placeholder="https://example.com/image.jpg"
                      className={`${inputClass} pl-10 pr-10`}
                    />

                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl("");
                          setPreview("");
                          setImageError(false);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-red-500"
                      >
                        <X size={17} />
                      </button>
                    )}
                  </div>

                  <p className="mt-2 text-[10px] leading-4 text-[#839184]">
                    Paste a direct image URL from an image hosting website.
                  </p>
                </div>

                <div className="mt-4 flex items-start gap-2.5 rounded-lg bg-[#F6F8F4] p-3">
                  <ImagePlus
                    size={16}
                    className="mt-0.5 shrink-0 text-[#518354]"
                  />

                  <p className="text-[10px] leading-4 text-[#839184]">
                    Use a publicly accessible image URL. Supported formats
                    include JPG, PNG and WEBP.
                  </p>
                </div>
              </section>

              {/* Quick Preview */}
              <section className="overflow-hidden rounded-2xl border border-[#E8EDE5] bg-white shadow-[0_4px_20px_rgba(31,65,39,0.03)]">
                <div className="border-b border-[#EEF1EC] px-4 py-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13px] font-extrabold text-[#183B27]">
                      Quick Preview
                    </h3>

                    <ArrowUpRight
                      size={15}
                      className="text-[#8CA08D]"
                    />
                  </div>
                </div>

                <div className="p-4">
                  <div className="mb-3 overflow-hidden rounded-lg bg-[#F5F7F2]">
                    {preview && !imageError ? (
                      <img
                        src={preview}
                        alt="Product"
                        className="h-28 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-28 items-center justify-center text-[#B5C3B1]">
                        <Package size={36} strokeWidth={1.2} />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13px] font-bold text-[#24452D]">
                      {name || "Your product name"}
                    </p>

                    {isFeatured && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#FFF5DD] px-2 py-1 text-[9px] font-bold text-[#A87518]">
                        <Star size={10} fill="currentColor" />
                        Featured
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 text-[11px] text-[#91A092]">
                    {categories.find(
                      (item) => item._id === categoryId
                    )?.name || "Product category"}
                  </p>

                  <div className="mt-3 flex items-center justify-between border-t border-[#EEF1EC] pt-3">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-wider text-[#A0AA9F]">
                        Price
                      </p>

                      <p className="mt-0.5 text-base font-black text-[#27703B]">
                        ৳{discountPrice || price || "0.00"}
                        <span className="ml-1 text-[10px] font-medium text-[#879487]">
                          / {unit}
                        </span>
                      </p>
                    </div>

                    <span className="rounded-md bg-[#EAF4E8] px-2.5 py-1.5 text-[9px] font-bold text-[#36733F]">
                      {stock ? `${stock} in stock` : "Stock pending"}
                    </span>
                  </div>
                </div>
              </section>
            </aside>
          </div>

          {/* Bottom Action Bar */}
          <div className="mt-5 flex flex-col-reverse justify-between gap-3 rounded-2xl border border-[#E8EDE5] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:px-6">
            <div>
              <p className="text-[13px] font-bold text-[#294B32]">
                Ready to add your product?
              </p>

              <p className="mt-0.5 text-[11px] text-[#91A092]">
                Review your details before publishing.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
              <Link
                href="/manager/dashboard"
                className="rounded-xl border border-[#E5EAE2] px-5 py-3 text-center text-[13px] font-bold text-[#647465] transition hover:bg-[#F5F8F3]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={
                  submitting ||
                  loadingCategories ||
                  categories.length === 0
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#216638] px-6 py-3 text-[13px] font-bold text-white shadow-lg shadow-[#216638]/15 transition hover:-translate-y-0.5 hover:bg-[#174D2B] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <PackagePlus size={17} />
                    Publish Product
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
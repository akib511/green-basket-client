"use client";

import Image from "next/image";
import { Check, Copy, ShieldCheck, Star, Store, Clock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { OfferDeal } from "@/data/customer-offers";

interface DealDetailModalProps {
  deal: OfferDeal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isClaimed: boolean;
  copiedCode: string | null;
  onToggleClaim: (deal: OfferDeal) => void;
  onCopyCode: (code: string) => void;
}

export default function DealDetailModal({
  deal,
  open,
  onOpenChange,
  isClaimed,
  copiedCode,
  onToggleClaim,
  onCopyCode,
}: DealDetailModalProps) {
  if (!deal) return null;

  const savings = (deal.originalPrice - deal.offerPrice).toFixed(2);
  const isCopied = copiedCode === deal.promoCode;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] overflow-hidden rounded-3xl border border-emerald-100 bg-white p-0 shadow-2xl sm:max-w-xl">
        {/* Banner Image */}
        <div className="relative h-56 w-full bg-emerald-50">
          <Image
            src={deal.image}
            alt={deal.title}
            fill
            sizes="(max-width: 640px) 95vw, 576px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

          <div className="absolute left-5 top-5 flex items-center gap-2">
            <span className="rounded-full bg-[#B7F36B] px-3 py-1 text-xs font-extrabold text-[#103D2A] shadow">
              -{deal.discountPercent}% OFF
            </span>
            <span className="rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
              {deal.badge}
            </span>
          </div>

          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-200">
                <Store size={13} />
                {deal.storeName}
              </p>
              <h3 className="mt-0.5 text-xl font-extrabold">{deal.title}</h3>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold backdrop-blur-md">
              <Star size={13} className="fill-amber-400 text-amber-400" />
              {deal.rating} ({deal.reviews})
            </div>
          </div>
        </div>

        <div className="space-y-5 p-6">
          <DialogHeader>
            <DialogTitle className="sr-only">{deal.title}</DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-gray-600">
              {deal.description}
            </DialogDescription>
          </DialogHeader>

          {/* Price & Urgency */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                Member Offer Price ({deal.unit})
              </p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-[#103D2A]">
                  ${deal.offerPrice.toFixed(2)}
                </span>
                <span className="text-sm font-medium text-gray-400 line-through">
                  ${deal.originalPrice.toFixed(2)}
                </span>
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
                  Save ${savings}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-amber-700 shadow-xs">
              <Clock size={14} />
              Ends in {deal.endsInHours}h
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {deal.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-white px-3 py-1 text-xs font-semibold text-emerald-800"
              >
                <ShieldCheck size={13} className="text-emerald-600" />
                {tag}
              </span>
            ))}
          </div>

          {/* Offer Terms */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Offer Details &amp; Terms
            </p>
            <ul className="space-y-1.5 text-xs text-gray-600">
              {deal.terms.map((term) => (
                <li key={term} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>{term}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onCopyCode(deal.promoCode)}
              className="flex items-center gap-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/70 px-4 py-3 font-mono text-xs font-bold text-emerald-900 transition hover:bg-emerald-100"
            >
              <span>{deal.promoCode}</span>
              {isCopied ? (
                <Check size={14} className="text-emerald-700" />
              ) : (
                <Copy size={14} className="text-emerald-700" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleClaim(deal)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
                isClaimed
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  : "bg-gradient-to-r from-[#166534] to-[#2AA88A] text-white shadow-md shadow-emerald-700/20 hover:opacity-95"
              }`}
            >
              {isClaimed ? (
                <>
                  <Check size={16} strokeWidth={2.5} />
                  Added to Savings Basket
                </>
              ) : (
                "Claim Deal for Next Order"
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

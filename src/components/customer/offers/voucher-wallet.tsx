"use client";

import { Check, Copy, Ticket, Clock3 } from "lucide-react";
import type { CouponVoucher } from "@/data/customer-offers";

interface VoucherWalletProps {
  vouchers: CouponVoucher[];
  claimedIds: string[];
  copiedCode: string | null;
  onToggleClaim: (voucher: CouponVoucher) => void;
  onCopyCode: (code: string) => void;
}

const accentStyles: Record<
  CouponVoucher["accent"],
  {
    pill: string;
    badgeBg: string;
    border: string;
    button: string;
  }
> = {
  emerald: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    badgeBg: "from-[#166534] to-[#2AA88A]",
    border: "border-emerald-100 hover:border-emerald-300",
    button: "bg-emerald-700 text-white hover:bg-emerald-800",
  },
  teal: {
    pill: "bg-teal-50 text-teal-700 border-teal-200/70",
    badgeBg: "from-[#0F766E] to-[#2DD4BF]",
    border: "border-teal-100 hover:border-teal-300",
    button: "bg-teal-700 text-white hover:bg-teal-800",
  },
  amber: {
    pill: "bg-amber-50 text-amber-800 border-amber-200/70",
    badgeBg: "from-[#B45309] to-[#F59E0B]",
    border: "border-amber-100 hover:border-amber-300",
    button: "bg-amber-600 text-white hover:bg-amber-700",
  },
  lime: {
    pill: "bg-lime-50 text-lime-800 border-lime-200/80",
    badgeBg: "from-[#3F6212] to-[#65A30D]",
    border: "border-lime-100 hover:border-lime-300",
    button: "bg-[#3F6212] text-white hover:bg-[#365314]",
  },
};

export default function VoucherWallet({
  vouchers,
  claimedIds,
  copiedCode,
  onToggleClaim,
  onCopyCode,
}: VoucherWalletProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <Ticket size={14} />
            Voucher Wallet
          </div>
          <h3 className="mt-1 text-xl font-bold tracking-tight text-[#143524] sm:text-2xl">
            Claimable Member Coupons
          </h3>
        </div>
        <p className="text-xs font-medium text-gray-500">
          Tap <span className="font-semibold text-gray-700">Apply Coupon</span>{" "}
          to attach savings to your next checkout
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {vouchers.map((voucher) => {
          const style = accentStyles[voucher.accent];
          const isClaimed = claimedIds.includes(voucher.id);
          const isCopied = copiedCode === voucher.code;

          return (
            <div
              key={voucher.id}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-950/5 ${style.border}`}
            >
              {/* Top Discount Header */}
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex rounded-xl bg-gradient-to-r px-3 py-1.5 text-xs font-extrabold tracking-wide text-white shadow-sm ${style.badgeBg}`}
                  >
                    {voucher.discountLabel}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${style.pill}`}
                  >
                    {voucher.categoryTag}
                  </span>
                </div>

                <h4 className="mt-4 text-base font-bold text-[#143524]">
                  {voucher.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  {voucher.subtitle}
                </p>
              </div>

              {/* Ticket Perforation Divider */}
              <div className="relative my-4 border-t border-dashed border-gray-200">
                <span className="absolute -left-7 -top-2.5 h-5 w-5 rounded-full border border-emerald-100 bg-[#F4F8F4]" />
                <span className="absolute -right-7 -top-2.5 h-5 w-5 rounded-full border border-emerald-100 bg-[#F4F8F4]" />
              </div>

              {/* Meta & Actions */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-medium text-gray-500">
                  <span>{voucher.minOrder}</span>
                  <span className="inline-flex items-center gap-1 text-amber-700">
                    <Clock3 size={12} />
                    {voucher.expiresAt}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onCopyCode(voucher.code)}
                    title="Copy promo code"
                    className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 font-mono text-xs font-bold text-gray-800 transition hover:border-emerald-300 hover:bg-emerald-50"
                  >
                    <span>{voucher.code}</span>
                    {isCopied ? (
                      <Check size={13} className="text-emerald-600" />
                    ) : (
                      <Copy size={13} className="text-gray-400" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleClaim(voucher)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition ${
                      isClaimed
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        : style.button
                    }`}
                  >
                    {isClaimed ? (
                      <>
                        <Check size={14} strokeWidth={2.5} />
                        Applied
                      </>
                    ) : (
                      "Apply Coupon"
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

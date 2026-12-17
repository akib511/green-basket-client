"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Crown,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { HERO_SPOTLIGHT_OFFER } from "@/data/customer-offers";

interface OfferSpotlightHeroProps {
  isClaimed: boolean;
  onClaimToggle: () => void;
  onCopyCode: (code: string) => void;
  copiedCode: string | null;
}

function formatCountdown(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export default function OfferSpotlightHero({
  isClaimed,
  onClaimToggle,
  onCopyCode,
  copiedCode,
}: OfferSpotlightHeroProps) {
  const [secondsLeft, setSecondsLeft] = useState(
    HERO_SPOTLIGHT_OFFER.initialSecondsRemaining,
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const { hours, minutes, seconds } = formatCountdown(secondsLeft);
  const isCopied = copiedCode === HERO_SPOTLIGHT_OFFER.code;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0D3323] via-[#154F36] to-[#1D6B49] text-white shadow-xl shadow-emerald-950/15">
      {/* Subtle Decorative Glows */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#B7F36B]/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/3 h-64 w-64 rounded-full bg-[#2AA88A]/20 blur-3xl" />

      <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
        {/* Left Content */}
        <div className="relative z-10 flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B7F36B]/30 bg-[#B7F36B]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B7F36B]">
                <Crown size={13} />
                {HERO_SPOTLIGHT_OFFER.eyebrow}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-emerald-100">
                <Clock size={12} />
                Ends {HERO_SPOTLIGHT_OFFER.validUntil}
              </span>
            </div>

            <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {HERO_SPOTLIGHT_OFFER.title}{" "}
              <span className="block text-[#B7F36B] sm:inline">
                — {HERO_SPOTLIGHT_OFFER.highlight}
              </span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
              {HERO_SPOTLIGHT_OFFER.description}
            </p>
          </div>

          {/* Countdown + Actions */}
          <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-emerald-200/75">
                Offer Ends In
              </p>
              <div className="flex items-center gap-2">
                {[
                  { label: "HRS", value: hours },
                  { label: "MIN", value: minutes },
                  { label: "SEC", value: seconds },
                ].map((unit, idx) => (
                  <div key={unit.label} className="flex items-center gap-2">
                    <div className="flex min-w-[54px] flex-col items-center rounded-xl border border-white/15 bg-white/10 px-2.5 py-2 backdrop-blur-md">
                      <span className="font-mono text-lg font-extrabold leading-none text-white sm:text-xl">
                        {unit.value}
                      </span>
                      <span className="mt-1 text-[9px] font-bold tracking-wider text-emerald-200/75">
                        {unit.label}
                      </span>
                    </div>
                    {idx < 2 && (
                      <span className="text-lg font-bold text-[#B7F36B]">:</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Promo Code Copy Pill */}
              <button
                type="button"
                onClick={() => onCopyCode(HERO_SPOTLIGHT_OFFER.code)}
                className="group flex items-center gap-2.5 rounded-xl border border-dashed border-[#B7F36B]/50 bg-black/20 px-4 py-3 text-left transition hover:bg-black/30"
              >
                <div>
                  <span className="block text-[9px] font-bold uppercase tracking-widest text-emerald-200/75">
                    Promo Code
                  </span>
                  <span className="font-mono text-sm font-extrabold tracking-wider text-[#B7F36B]">
                    {HERO_SPOTLIGHT_OFFER.code}
                  </span>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white transition group-hover:bg-[#B7F36B] group-hover:text-[#0D3323]">
                  {isCopied ? <Check size={15} /> : <Copy size={15} />}
                </span>
              </button>

              {/* Apply / Claim CTA */}
              <button
                type="button"
                onClick={onClaimToggle}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold shadow-lg transition-all ${
                  isClaimed
                    ? "bg-white text-[#103D2A] hover:bg-emerald-50"
                    : "bg-[#B7F36B] text-[#103D2A] hover:-translate-y-0.5 hover:bg-[#c8f888]"
                }`}
              >
                {isClaimed ? (
                  <>
                    <Check size={17} strokeWidth={2.6} />
                    Applied to Basket
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    Claim Offer
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-emerald-200/70">
            Min. spend {HERO_SPOTLIGHT_OFFER.minSpend} • Estimated member
            savings up to ${HERO_SPOTLIGHT_OFFER.savingsEstimate.toFixed(2)}
          </p>
        </div>

        {/* Right Visual */}
        <div className="relative min-h-[240px] lg:col-span-5 lg:min-h-[340px]">
          <Image
            src={HERO_SPOTLIGHT_OFFER.image}
            alt={HERO_SPOTLIGHT_OFFER.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D3323] via-[#0D3323]/25 to-transparent lg:bg-gradient-to-r lg:from-[#18573B] lg:via-[#18573B]/20 lg:to-transparent" />

          {/* Floating Savings Badge */}
          <div className="absolute bottom-5 right-5 rounded-2xl border border-white/20 bg-white/95 px-4 py-3 text-[#103D2A] shadow-xl backdrop-blur-md">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Instant Member Perk
            </p>
            <p className="mt-0.5 text-lg font-extrabold">
              Save up to ${HERO_SPOTLIGHT_OFFER.savingsEstimate.toFixed(2)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

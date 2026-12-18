"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  Leaf,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Send,
  Clock,
  CreditCard,
  ShieldCheck,
  Truck,
  Globe,
  Camera,
  PlayCircle,
  MessageCircle,
} from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [year, setYear] = useState(2026);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setYear(new Date().getFullYear());
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) return;

    setMessage("Thank you for subscribing!");
    setEmail("");
  };

  const socialLinks = [
    {
      icon: Globe,
      href: "https://facebook.com",
      label: "Facebook",
    },
    {
      icon: Camera,
      href: "https://instagram.com",
      label: "Instagram",
    },
    {
      icon: PlayCircle,
      href: "https://youtube.com",
      label: "YouTube",
    },
    {
      icon: MessageCircle,
      href: "https://twitter.com",
      label: "Twitter",
    },
  ];

  return (
    <footer className="bg-[#123B20] text-white">
      {/* Newsletter Section */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row lg:px-8 lg:py-12">
          <div className="max-w-lg text-center md:text-left">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#C7F28B]">
              Stay Connected
            </span>

            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Get Fresh Deals in Your Inbox
            </h2>

            <p className="mt-2 text-sm leading-6 text-white/65">
              Subscribe to receive exclusive offers, new arrivals
              and exciting grocery deals.
            </p>
          </div>

          <div className="w-full max-w-md">
            <form
              onSubmit={handleSubscribe}
              className="flex rounded-lg bg-white p-1.5"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="min-w-0 flex-1 bg-transparent px-3 text-sm text-[#222] outline-none placeholder:text-gray-400"
              />

              <button
                type="submit"
                className="flex shrink-0 items-center gap-2 rounded-md bg-[#347A35] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#28642A] sm:text-sm"
              >
                Subscribe
                <Send size={15} />
              </button>
            </form>

            {message && (
              <p className="mt-2 text-center text-xs text-[#C7F28B] md:text-left">
                {message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Brand Information */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C7F28B] text-[#174D2A]">
                <Leaf size={25} />
              </div>

              <div>
                <h2 className="text-xl font-bold tracking-tight">
                  Green<span className="text-[#C7F28B]">Basket</span>
                </h2>
                <p className="text-[10px] tracking-widest text-white/50">
                  FRESHNESS EVERY DAY
                </p>
              </div>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-white/65">
              Your trusted online grocery marketplace. We bring
              fresh fruits, vegetables and everyday essentials
              straight to your doorstep.
            </p>

            {/* Social Media */}
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-white">
                Follow Us
              </p>

              <div className="flex items-center gap-2.5">
                {socialLinks.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/75 transition-all hover:border-[#C7F28B] hover:bg-[#C7F28B] hover:text-[#174D2A]"
                    >
                      <Icon size={17} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-base font-bold text-white">
              Quick Links
            </h3>

            <div className="mt-5 flex flex-col gap-3.5">
              {[
                { name: "Home", href: "/" },
                { name: "Shop", href: "/shop" },
                { name: "My Cart", href: "/cart" },
                { name: "My Account", href: "/login" },
                { name: "Register", href: "/register" },
              ].map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-[#C7F28B]"
                >
                  <ArrowRight size={13} />
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Customer Services */}
          <div>
            <h3 className="text-base font-bold text-white">
              Customer Services
            </h3>

            <div className="mt-5 flex flex-col gap-3.5">
              {[
                "Order Tracking",
                "Delivery Information",
                "Payment Methods",
                "Return & Refund Policy",
                "Privacy Policy",
                "Terms & Conditions",
              ].map((item) => (
                <a
                  key={item}
                  href="#"
                  className="flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-[#C7F28B]"
                >
                  <ArrowRight size={13} />
                  {item}
                </a>
              ))}
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-base font-bold text-white">
              Get In Touch
            </h3>

            <div className="mt-5 flex flex-col gap-5">
              <div className="flex items-start gap-3">
                <MapPin
                  size={19}
                  className="mt-0.5 shrink-0 text-[#C7F28B]"
                />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Our Location
                  </p>
                  <p className="mt-1 text-sm leading-6 text-white/60">
                    Bangladesh
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  size={19}
                  className="mt-0.5 shrink-0 text-[#C7F28B]"
                />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Phone Number
                  </p>
                  <p className="mt-1 text-sm text-white/60">
                    Contact information coming soon
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  size={19}
                  className="mt-0.5 shrink-0 text-[#C7F28B]"
                />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Email Address
                  </p>
                  <p className="mt-1 break-all text-sm text-white/60">
                    support@greenbasket.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  size={19}
                  className="mt-0.5 shrink-0 text-[#C7F28B]"
                />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Working Hours
                  </p>
                  <p className="mt-1 text-sm text-white/60">
                    Everyday: 9:00 AM – 10:00 PM
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Service Benefits */}
        <div className="mt-12 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
          <div className="flex items-center justify-center gap-3 rounded-lg bg-white/[0.05] p-4">
            <Truck className="text-[#C7F28B]" size={23} />
            <div>
              <p className="text-sm font-semibold">Fast Delivery</p>
              <p className="text-xs text-white/50">
                Freshness at your doorstep
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 rounded-lg bg-white/[0.05] p-4">
            <ShieldCheck className="text-[#C7F28B]" size={23} />
            <div>
              <p className="text-sm font-semibold">
                Quality Guaranteed
              </p>
              <p className="text-xs text-white/50">
                Carefully selected products
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 rounded-lg bg-white/[0.05] p-4">
            <CreditCard className="text-[#C7F28B]" size={23} />
            <div>
              <p className="text-sm font-semibold">
                Secure Payments
              </p>
              <p className="text-xs text-white/50">
                Safe and reliable checkout
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-center sm:px-6 md:flex-row lg:px-8">
          <p className="text-xs text-white/50">
            © {year} GreenBasket. All rights reserved.
          </p>

          <p className="text-xs text-white/50">
            Made with <span className="text-red-400">♥</span> for a
            fresher lifestyle.
          </p>

          <div className="flex items-center gap-2 text-xs text-white/50">
            <span>Payment Secured By</span>
            <span className="rounded bg-white px-2 py-1 font-bold text-[#174D2A]">
              Stripe
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
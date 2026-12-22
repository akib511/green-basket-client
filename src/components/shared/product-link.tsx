"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { useAuthGuard } from "@/lib/auth-guard";

type ProductLinkProps = ComponentProps<typeof Link>;

export default function ProductLink({
  href,
  onClick,
  children,
  ...props
}: ProductLinkProps) {
  const { requireLogin } = useAuthGuard();
  const target = typeof href === "string" ? href : undefined;

  return (
    <Link
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }

        if (!requireLogin("Please log in to view product details.", target)) {
          event.preventDefault();
        }
      }}
      {...props}
    >
      {children}
    </Link>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "@/components/shared/navbar";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";
import { fetchCart, type CartData } from "@/lib/api";

type SessionUser = {
  name?: string | null;
  email?: string | null;
  role?: string | null;
};

export default function NavbarClient() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [cartCount, setCartCount] = useState(0);

  const user = session?.user as SessionUser | undefined;
  const role = normalizeRole(user?.role);

  const navbarUser = user?.email
    ? {
        name: user.name?.trim() || "User",
        email: user.email,
        role:
          role === "manager"
            ? ("store_manager" as const)
            : role === "admin"
              ? ("admin" as const)
              : ("customer" as const),
      }
    : null;

  const updateCartCount = useCallback(async () => {
    try {
      const result = await fetchCart();

      if (result.success && result.data) {
        setCartCount(result.data.totalQuantity);
      }
    } catch (error) {
      console.error("Cart Count Error:", error);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!navbarUser) {
      setCartCount(0);
      return;
    }

    updateCartCount();

    const handleCartUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<CartData>;

      if (customEvent.detail) {
        setCartCount(customEvent.detail.totalQuantity);
      } else {
        updateCartCount();
      }
    };

    window.addEventListener("cart-updated", handleCartUpdate);

    return () => {
      window.removeEventListener("cart-updated", handleCartUpdate);
    };
  }, [isPending, navbarUser?.email, updateCartCount]);

  const handleLogout = async () => {
    await authClient.signOut();
    setCartCount(0);
    router.push("/login");
    router.refresh();
  };

  if (isPending) {
    return <Navbar user={null} cartCount={0} />;
  }

  return (
    <Navbar
      user={navbarUser}
      cartCount={cartCount}
      onLogout={navbarUser ? handleLogout : undefined}
    />
  );
}

export function getSessionDashboardPath(role: unknown) {
  return getDashboardPathForRole(role);
}
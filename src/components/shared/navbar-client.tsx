"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Navbar from "@/components/shared/navbar";
import { authClient } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";
import {
  fetchCart,
  fetchUnreadNotificationCount,
  type CartData,
} from "@/lib/api";

type SessionUser = {
  name?: string | null;
  email?: string | null;
  role?: string | null;
  image?: string | null;
  photoURL?: string | null;
};

type ProfileUpdate = {
  name: string;
  photoURL: string;
};

export default function NavbarClient() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [cartCount, setCartCount] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);

  const [profileOverride, setProfileOverride] =
    useState<ProfileUpdate | null>(null);

  const user = session?.user as SessionUser | undefined;
  const role = normalizeRole(user?.role);

  // Listen for profile updates
  useEffect(() => {
    const handleProfileUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<ProfileUpdate>;

      if (customEvent.detail) {
        setProfileOverride(customEvent.detail);
      }
    };

    window.addEventListener("profile-updated", handleProfileUpdate);

    return () => {
      window.removeEventListener("profile-updated", handleProfileUpdate);
    };
  }, []);

  // Clear temporary override when session updates
  useEffect(() => deferInEffect(() => {
    if (user) {
      setProfileOverride(null);
    }
  }), [user?.email, user?.name, user?.image, user?.photoURL]);

  // Navbar user data
  const navbarUser = user?.email
    ? {
        name:
          profileOverride?.name ||
          user.name?.trim() ||
          "User",

        email: user.email,

        photoURL:
          profileOverride?.photoURL ??
          user.image ??
          user.photoURL ??
          "",

        role:
          role === "manager"
            ? ("store_manager" as const)
            : role === "admin"
              ? ("admin" as const)
              : ("customer" as const),
      }
    : null;

  // Update cart count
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

  // Update unread notification count
  const updateNotificationCount = useCallback(async () => {
    try {
      if (role !== "customer" && role !== "manager" && role !== "admin") return;
      const result = await fetchUnreadNotificationCount(role);

      if (result.success && result.data) {
        setNotificationCount(result.data.count);
      }
    } catch (error) {
      console.error("Notification Count Error:", error);
    }
  }, [role]);

  // Cart Count
  useEffect(() => deferInEffect(() => {
    if (isPending) return;

    if (!navbarUser) {
      setCartCount(0);
      return;
    }

    if (role !== "customer") {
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
  }), [isPending, navbarUser?.email, role, updateCartCount]);

  // Notification Count - Poll every 3 seconds (customer + manager + admin)
  useEffect(() => deferInEffect(() => {
    if (isPending) return;

    if (!navbarUser || (role !== "customer" && role !== "manager" && role !== "admin")) {
      setNotificationCount(0);
      return;
    }

    // Fetch immediately
    updateNotificationCount();

    // Fetch every 3 seconds
    const intervalId = window.setInterval(() => {
      updateNotificationCount();
    }, 3000);

    return () => {
      window.clearInterval(intervalId);
    };
  }), [
    isPending,
    navbarUser?.email,
    role,
    updateNotificationCount,
  ]);

  // Logout
  const handleLogout = async () => {
    await authClient.signOut();

    setCartCount(0);
    setNotificationCount(0);
    setProfileOverride(null);

    showToast.success("Logged out", "You have been signed out successfully.");
    router.push("/login");
    router.refresh();
  };

  if (isPending) {
    return <Navbar user={null} cartCount={0} notificationCount={0} />;
  }

  return (
    <Navbar
      user={navbarUser}
      cartCount={cartCount}
      notificationCount={notificationCount}
      onLogout={navbarUser ? handleLogout : undefined}
    />
  );
}

export function getSessionDashboardPath(role: unknown) {
  return getDashboardPathForRole(role);
}
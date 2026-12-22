"use client";

import { authClient } from "@/lib/auth-client";
import { showLoginRequired } from "@/lib/toast";

export function useAuthGuard() {
  const { data: session, isPending } = authClient.useSession();
  const isLoggedIn = Boolean(session?.user);

  const requireLogin = (description: string, callbackUrl?: string): boolean => {
    if (isPending) return false;

    if (isLoggedIn) return true;

    showLoginRequired(description, callbackUrl);
    return false;
  };

  return { session, isPending, isLoggedIn, requireLogin };
}

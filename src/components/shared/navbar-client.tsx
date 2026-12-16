"use client";

import { useRouter } from "next/navigation";
import Navbar from "@/components/shared/navbar";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";

type SessionUser = {
  name?: string | null;
  email?: string | null;
  role?: string | null;
};

export default function NavbarClient() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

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

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  // Avoid flicker/layout mismatch by rendering the existing navbar during load.
  // Once loaded, it reflects the real session state.
  if (isPending) {
    return <Navbar user={null} cartCount={0} />;
  }

  return (
    <Navbar
      user={navbarUser}
      cartCount={0}
      onLogout={navbarUser ? handleLogout : undefined}
    />
  );
}

// Helper for places that need a role-aware dashboard path from session data.
export function getSessionDashboardPath(role: unknown) {
  return getDashboardPathForRole(role);
}

"use client";

import { toast } from "@/components/ui/toast";

export type ToastKind = "success" | "error" | "info" | "warning";

function push(
  title: string,
  type: ToastKind,
  description?: string,
  id?: string,
) {
  toast.add({
    ...(id ? { id } : {}),
    title,
    description,
    type,
    timeout: type === "error" || type === "warning" ? 4500 : 3500,
  });
}

export const showToast = {
  success: (title: string, description?: string, id?: string) =>
    push(title, "success", description, id),
  error: (title: string, description?: string, id?: string) =>
    push(title, "error", description, id),
  info: (title: string, description?: string, id?: string) =>
    push(title, "info", description, id),
  warning: (title: string, description?: string, id?: string) =>
    push(title, "warning", description, id),
};

export function showLoginRequired(
  description: string,
  callbackUrl?: string,
) {
  const href = callbackUrl
    ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
    : "/login";

  toast.add({
    title: "Login required",
    description,
    type: "warning",
    timeout: 6000,
    actionProps: {
      children: "Log in",
      onClick: () => {
        window.location.assign(href);
      },
    },
  });
}

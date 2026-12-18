"use client";

import { useSyncExternalStore } from "react";
import { env } from "@/lib/env";

const noopSubscribe = () => () => {};

/** Server render and hydration use NEXT_PUBLIC_SITE_URL, so the markup always matches. */
export function useAbsoluteUrl(path: string) {
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => env.siteUrl,
  );
  return `${origin}${path}`;
}

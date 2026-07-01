import { useEffect, useState } from "react";

/** Renders children only after mount — avoids Recharts / browser-only SSR hydration issues. */
export function ClientOnly({
  children,
  fallback = null
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return fallback;
  return children;
}
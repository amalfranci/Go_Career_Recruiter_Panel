import { useEffect } from "react";
import { useTheme } from "@/lib/theme";

/** Applies persisted light/dark class on auth routes (login layout is outside main Layout). */
export function AuthThemeBoot() {
  const theme = useTheme((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return null;
}

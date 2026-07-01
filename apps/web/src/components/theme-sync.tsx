"use client";

import { useEffect } from "react";

import { useUiStore } from "@/store/use-ui-store";

export function ThemeSync() {
  const theme = useUiStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return null;
}

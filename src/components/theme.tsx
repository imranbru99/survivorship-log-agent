"use client";

import { useEffect } from "react";

const KEY = "after-clinic-theme";

export function ApplyTheme({ theme }: { theme?: string }) {
  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    const choice = stored || theme || "system";
    const dark =
      choice === "dark" ||
      (choice !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  }, [theme]);
  return null;
}

export function ThemeToggle() {
  return (
    <button
      className="btn btn-ghost"
      type="button"
      onClick={() => {
        const next = document.documentElement.classList.toggle("dark");
        localStorage.setItem(KEY, next ? "dark" : "light");
      }}
    >
      Dark / light
    </button>
  );
}

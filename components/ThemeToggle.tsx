"use client";

import { useEffect } from "react";

export default function ThemeToggle() {
  useEffect(() => {
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const root = document.documentElement;
    const sync = (event: StorageEvent | MediaQueryListEvent) => {
      if ("key" in event && event.key !== null && event.key !== "theme") return;
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("theme");
      } catch {
        // Keep the in-page selection when storage is unavailable.
        return;
      }
      root.classList.toggle("dark", saved === "dark" || (saved !== "light" && system.matches));
    };

    system.addEventListener("change", sync);
    window.addEventListener("storage", sync);
    return () => {
      system.removeEventListener("change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggleTheme() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Private browsing may disable persistent storage.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-amber-300 dark:hover:bg-gray-800"
    >
      <span className="sr-only dark:hidden">다크 모드로 전환</span>
      <span className="sr-only hidden dark:block">라이트 모드로 전환</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
        <path className="dark:hidden" d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z" />
        <g className="hidden dark:block">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </g>
      </svg>
    </button>
  );
}

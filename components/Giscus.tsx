"use client";

import { useEffect } from "react";

interface GiscusProps {
  repo: string;
  repoId: string;
  categoryId: string;
  mapping?: string;
  strict?: string;
  reactionsEnabled?: string;
  emitMetadata?: string;
  inputPosition?: string;
  theme?: string;
  lang?: string;
  loading?: string;
}

export default function Giscus({
  repo,
  repoId,
  categoryId,
  mapping = "pathname",
  strict = "0",
  reactionsEnabled = "1",
  emitMetadata = "0",
  inputPosition = "bottom",
  theme = "light",
  lang = "ko",
  loading = "lazy",
}: GiscusProps) {
  useEffect(() => {
    // 환경 변수가 없으면 Giscus를 로드하지 않음
    if (!repo || !repoId || !categoryId) {
      return;
    }

    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = true;
    script.crossOrigin = "anonymous";

    script.setAttribute("data-repo", repo);
    script.setAttribute("data-repo-id", repoId);
    script.setAttribute("data-category-id", categoryId);
    script.setAttribute("data-mapping", mapping);
    script.setAttribute("data-strict", strict);
    script.setAttribute("data-reactions-enabled", reactionsEnabled);
    script.setAttribute("data-emit-metadata", emitMetadata);
    script.setAttribute("data-input-position", inputPosition);
    const currentTheme = () =>
      document.documentElement.classList.contains("dark") ? "dark" : theme;
    script.setAttribute("data-theme", currentTheme());
    script.setAttribute("data-lang", lang);
    script.setAttribute("data-loading", loading);

    const container = document.getElementById("giscus-container");
    if (!container) return;

    // Change the active iframe in place to preserve a comment being edited.
    const syncTheme = () => {
      const nextTheme = currentTheme();
      script.setAttribute("data-theme", nextTheme);
      container.querySelector("iframe")?.contentWindow?.postMessage(
        { giscus: { setConfig: { theme: nextTheme } } },
        "https://giscus.app",
      );
    };
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    container.addEventListener("load", syncTheme, true);
    container.appendChild(script);

    return () => {
      observer.disconnect();
      container.removeEventListener("load", syncTheme, true);
      container.querySelector("iframe")?.remove();
      script.remove();
    };
  }, [
    repo,
    repoId,
    categoryId,
    mapping,
    strict,
    reactionsEnabled,
    emitMetadata,
    inputPosition,
    theme,
    lang,
    loading,
  ]);

  return (
    <div
      id="giscus-container"
      className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700"
    />
  );
}

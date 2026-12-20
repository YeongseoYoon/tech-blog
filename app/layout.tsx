import type { Metadata } from "next";
import Image from "next/image";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";
import { getSiteUrl, siteConfig } from "@/lib/siteConfig";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.author }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    title: siteConfig.name,
    description: siteConfig.description,
    url: siteUrl,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    images: [
      {
        url: "/static/images/logo.png",
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: ["/static/images/logo.png"],
  },
  icons: {
    icon: [
      {
        url: "/static/favicons/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      },
      {
        url: "/static/favicons/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      { url: "/static/favicons/favicon.ico", sizes: "any" },
    ],
    apple: [
      {
        url: "/static/favicons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: "/static/favicons/site.webmanifest",
};

// Apply the saved theme before the browser paints the page.
const initTheme = `(function () {
  var saved;
  try { saved = localStorage.getItem("theme"); } catch {}
  document.documentElement.classList.toggle("dark",
    saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
  );
})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initTheme }} />
      </head>
      <body className="antialiased">
        <nav className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-100 dark:border-gray-800">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <a
                href="/"
                className="flex items-center gap-1 sm:gap-2 text-base sm:text-xl font-bold text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-300 transition-colors"
              >
                <Image
                  src="/static/images/logo.png"
                  alt="yeongseo-blog logo"
                  width={32}
                  height={32}
                  className="rounded-full"
                />
                yeongseo-blog
              </a>
              <div className="flex items-center gap-3 sm:gap-6">
                <a
                  href="/"
                  className="text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium"
                >
                  홈
                </a>
                <a
                  href="/about"
                  className="text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors font-medium"
                >
                  About
                </a>
                <ThemeToggle />
              </div>
            </div>
          </div>
        </nav>
        <main className="min-h-screen">{children}</main>
        <footer className="border-t border-gray-100 dark:border-gray-800 mt-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
            <div className="text-center text-sm text-gray-500 dark:text-gray-400">
              <p>&copy; 2025 yeongseo-blog. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

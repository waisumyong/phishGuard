import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: { default: "URL Scanner | PhishGuard", template: "%s | PhishGuard" },
  description: "Inspect links for potential phishing indicators with explainable, rule-based URL analysis.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-30 focus:rounded-md focus:bg-sidebar focus:px-4 focus:py-3"
        >
          Skip to content
        </a>
        <div className="min-h-dvh lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
          <div className="bg-sidebar lg:border-r lg:border-stroke"><Navbar /></div>
          <div className="mx-auto flex w-full min-w-0 max-w-[1536px] flex-col px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
            <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">{children}</main>
            <Footer />
          </div>
        </div>
      </body>
    </html>
  );
}

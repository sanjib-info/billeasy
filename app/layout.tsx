import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { AuthSessionProvider } from "@/components/auth-session-provider";
import { SessionStatus } from "@/components/session-status";
import { BillEasyMark } from "@/components/billeasy-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { ScrollToTop } from "@/components/scroll-to-top";
import { StickyHeader } from "@/components/sticky-header";
import { MobileMenu } from "@/components/mobile-menu";
import { themeBootstrap } from "@/lib/theme";
import { isPreviewDeployment, siteUrl } from "@/lib/site-url";
import "./globals.css";

const displayFont = localFont({
  src: "./fonts/Fraunces.ttf",
  weight: "100 900",
  variable: "--font-display",
  display: "swap",
});

const bodyFont = localFont({
  src: "./fonts/DM-Sans.ttf",
  weight: "100 1000",
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "BillEasy | Simple billing for small businesses",
  description: "Create and print clear bills for your small business.",
  robots: { index: !isPreviewDeployment, follow: !isPreviewDeployment },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${displayFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className="site-body antialiased">
        <AuthSessionProvider>
          <StickyHeader>
            <div className="site-header-inner">
              <Link href="/" className="site-brand" aria-label="BillEasy">
                <span className="site-mark"><BillEasyMark /></span>
                <span>BillEasy</span>
              </Link>
              <nav aria-label="Explore BillEasy" className="site-nav public-site-nav">
                <Link href="/#how-it-works">How it works</Link>
                <Link href="/#who-its-for">Who it’s for</Link>
                <Link href="/#faq">FAQ</Link>
              </nav>
              <div className="header-actions">
                <ThemeToggle />
                <Suspense fallback={<span className="account-name">Loading account…</span>}>
                  <SessionStatus />
                </Suspense>
                <Suspense fallback={<span className="mobile-menu-placeholder" aria-hidden="true" />}>
                  <MobileMenu />
                </Suspense>
              </div>
            </div>
          </StickyHeader>
          {children}
          <footer className="site-footer">
            <div className="site-footer-inner">
              <span>BillEasy · Simple billing for independent businesses</span>
              <span>No payment processing. Just clear bills you can print.</span>
              <nav aria-label="Legal" className="footer-links">
                <Link href="/privacy">Privacy</Link>
                <Link href="/terms">Terms</Link>
              </nav>
            </div>
          </footer>
          <ScrollToTop />
        </AuthSessionProvider>
      </body>
    </html>
  );
}

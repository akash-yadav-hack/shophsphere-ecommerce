import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { Suspense } from "react";

import { CartProvider } from "@/components/cart/cart-store";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const inter = Inter({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ShopSphere",
  description: "ShopSphere — a premium e-commerce experience for modern everyday style.",
  icons: {
    icon: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/shopsphere-icon-transparent.png",
    shortcut: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/shopsphere-icon-transparent.png",
    apple: "https://ik.imagekit.io/37l7ovare/ecommerce/public/images/shopsphere-icon-transparent.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8F6F2] text-[#141414]">
        <CartProvider>
          <Suspense fallback={<div className="h-[76px] border-b border-[#E5E0D8] bg-[#F8F6F2]" />}>
            <SiteHeader />
          </Suspense>
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <Toaster richColors />
        </CartProvider>
      </body>
    </html>
  );
}

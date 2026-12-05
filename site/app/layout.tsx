import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Sonu Swarnkala Kendra | Jewellery in Ballia, Uttar Pradesh",
  description:
    "Sonu Swarnkala Kendra, Ballia: earrings, necklaces, bangles, rings, mangalsutra and bridal jewellery. Browse the collection and enquire on call or WhatsApp.",
  openGraph: {
    title: "Sonu Swarnkala Kendra | Jewellery in Ballia",
    description: "Browse our jewellery collection and enquire directly on call or WhatsApp.",
    type: "website",
    locale: "en_IN",
    siteName: "Sonu Swarnkala Kendra",
  },
};

export const viewport: Viewport = { themeColor: "#050508", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}

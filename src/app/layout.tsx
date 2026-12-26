import type { Metadata, Viewport } from "next";
import { colors, site } from "@/content";
import { scienceGothic } from "@/fonts";
import "./globals.css";

// Vercel fills this in. It turns the address of the share picture into a full one
const address = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(address ? `https://${address}` : "http://localhost:3000"),
  title: site.name,
  description: site.description,
  openGraph: { type: "website", title: site.name, description: site.description, siteName: site.name },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: colors.orange };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={scienceGothic.variable}>
      <body>{children}</body>
    </html>
  );
}

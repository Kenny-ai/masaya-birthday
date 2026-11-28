import type { Metadata, Viewport } from "next";
import { siteContent } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  title: siteContent.title,
  description: siteContent.subtitle,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

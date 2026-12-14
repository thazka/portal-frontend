import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

// Brand-specific metadata (title template, description, Open Graph) is set in app/sites/[site]/layout.tsx.
export const metadata: Metadata = {
  title: "Portal",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}

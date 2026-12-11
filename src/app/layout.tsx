import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Card Benefits Tracker",
  description: "Track credit card benefits, usage and points.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

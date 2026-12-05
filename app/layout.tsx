import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Editable Wrapped 2026 — fan-made template",
  description: "Edit every text and photo of a Wrapped-style story set, then download the frames as PNG. Fan-made, not affiliated with Spotify.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

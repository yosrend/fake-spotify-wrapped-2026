import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/figtree";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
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

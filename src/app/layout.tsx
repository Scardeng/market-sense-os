import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Market Sense OS",
  description: "A mobile-first market sense training dashboard."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

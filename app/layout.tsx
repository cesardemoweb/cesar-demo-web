import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cesar Demo Web",
  description: "A safe public demo storefront for automotive accessories."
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

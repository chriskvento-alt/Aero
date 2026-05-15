import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AeroTrace | Aircraft Parts RFQ and AOG Sourcing",
  description:
    "Source verified aircraft parts faster with RFQs, AOG workflows, quote comparison, documents, and marketplace discovery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

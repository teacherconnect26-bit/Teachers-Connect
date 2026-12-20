import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Teachers Connect | Education Conclave & Initiatives",
  description: "Education Conclave, teacher recruitment and professional learning from Teachers Connect.",
};

export const viewport: Viewport = {
  themeColor: "#16382e",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}

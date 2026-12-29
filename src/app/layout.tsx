import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudWise · ABES Cloud Service-Model & Cost Advisor",
  description:
    "Cloud Hackathon 2026 Problem 2 — Service-model, deployment-model, cost comparison, and elasticity simulator.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}

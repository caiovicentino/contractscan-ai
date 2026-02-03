import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ContractScan AI - AI-Powered Contract Analysis",
  description: "Never sign a bad contract again. Our AI analyzes contracts in seconds, highlighting risks, obligations, and red flags in plain language.",
  keywords: "contract analysis, AI, legal, freelancer, small business, contract review",
  openGraph: {
    title: "ContractScan AI - AI-Powered Contract Analysis",
    description: "Never sign a bad contract again. Our AI analyzes contracts in seconds.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}

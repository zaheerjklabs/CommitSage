import type { Metadata } from "next";
import { Inter, Fira_Code } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira-code",
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CommitSage — by Zaheer JK Labs",
  description:
    "Craft your GitHub contribution history with precision. A tool by Zaheer JK Labs.",
  keywords: ["GitHub", "commits", "contribution graph", "Zaheer JK Labs", "mdzaheerjk", "zaheerjklabs"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${firaCode.variable} font-sans antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}

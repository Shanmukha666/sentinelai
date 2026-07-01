import type { Metadata } from "next";

import { Providers } from "@/components/providers";
import { ThemeSync } from "@/components/theme-sync";

import "./globals.css";

export const metadata: Metadata = {
  title: "Sentinel AI",
  description: "Your AI Chief of Staff that predicts failures before they happen and actively helps you succeed.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <ThemeSync />
          {children}
        </Providers>
      </body>
    </html>
  );
}

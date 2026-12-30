import type { Metadata } from "next";
import "./globals.css";
import { Geist, Inter, Space_Grotesk } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-space-grotesk" });

export const metadata: Metadata = {
  title: "Shaun Michael T. Belono-Ac | Information Technology Portfolio",
  description:
    "Professional portfolio of Shaun Michael T. Belono-Ac, an Information Technology student specializing in system development and digital arts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable, inter.variable, spaceGrotesk.variable)}>
      <body>{children}</body>
    </html>
  );
}

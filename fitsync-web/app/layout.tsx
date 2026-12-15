import type { Metadata } from "next";
import { Inter, Roboto_Condensed } from "next/font/google";
import { Toaster } from "@/components/ui/toast";
import "./globals.css";

// Both are variable fonts, so every weight the designs use (Inter 400-700,
// Roboto Condensed 600-800) comes from one file each.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const robotoCondensed = Roboto_Condensed({
  variable: "--font-roboto-condensed",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FitSync",
  description:
    "AI-powered personal health and fitness management for gym members, coaches and staff.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // `dark` is the default theme; a theme toggle will swap it for `light` later.
    <html
      lang="en"
      className={`${inter.variable} ${robotoCondensed.variable} dark h-full`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}

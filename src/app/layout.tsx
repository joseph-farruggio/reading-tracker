import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Navigation } from "@/components/Navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Reading Tracker",
  description: "Track your reading streak",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full`}>
      <body className="h-full bg-stone-50 dark:bg-stone-950">
        <AuthProvider>
          <div className="mx-auto max-w-md min-h-full flex flex-col">
            <main className="flex-1 pb-20">{children}</main>
            <Navigation />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

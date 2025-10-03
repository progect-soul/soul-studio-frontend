import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import ClientLayout from "./ClientLayout";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900`}>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}

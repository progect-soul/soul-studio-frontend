"use client";

import { Navbar } from "@/components/navigation";
import { SplashCursor } from "@/components/ui/splash-cursor";
import { AuthProvider } from "@/contexts/AuthContext";
import { SparkleBackground } from "@/components/ui/sparkle-background";
import { Toaster } from "@/components/ui/toaster";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ClientOnly } from "@/components/common/client-only";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ClientOnly>
        <SplashCursor />
      </ClientOnly>
      <div className="relative w-full h-full min-h-screen">
        <ClientOnly>
          <SparkleBackground />
        </ClientOnly>
        <AuthProvider>
          <div className="relative z-20">
            <Navbar />
            <div className="pt-16">
              <div className="container mx-auto relative z-10">
                {children}
              </div>
            </div>
            <ClientOnly>
              <Toaster />
            </ClientOnly>
          </div>
        </AuthProvider>
      </div>
      <SpeedInsights />
    </>
  );
}

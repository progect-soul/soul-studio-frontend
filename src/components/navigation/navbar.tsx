"use client"

import * as React from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  Menu,
  X,
  FileText,
  BarChart,
  Image as ImageIcon,
  Video as VideoIcon,
  Settings,
  Home as HomeIcon,
  LogIn,
  User,
  DollarSign,
  MessageCircle
} from "lucide-react";
import { useAuth } from '@/contexts/AuthContext';
import dynamic from 'next/dynamic';

// Dynamically import SparklesCore, disabling SSR
const SparklesCore = dynamic(() =>
  import('@/components/ui/sparkles').then((mod) => mod.SparklesCore),
  { ssr: false }
);

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
}

export function Navbar(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { user, loading } = useAuth();



  // Close mobile menu when route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const navItems: NavItem[] = [
    {
      label: "Create",
      href: "/getting-started",
      icon: <FileText className="h-4 w-4" />
    },
    {
      label: "My Videos",
      href: "/my-videos",
      icon: <VideoIcon className="h-4 w-4" />
    },
    {
      label: "Assets",
      href: "/media-assets",
      icon: <ImageIcon className="h-4 w-4" />
    },
    {
      label: "Pricing",
      href: "/pricing",
      icon: <DollarSign className="h-4 w-4" />
    }
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/60 backdrop-blur-xl border-b border-white/10 shadow-2xl shadow-purple-900/20">
      {/* Subtle sparkles in the background */}
      <div className="absolute inset-0 w-full h-full z-[-5] opacity-30">
        <SparklesCore
          id="tsparticlesnavbar"
          background="transparent"
          minSize={0.2}
          maxSize={0.6}
          particleDensity={30}
          className="w-full h-full"
          particleColor="#FFFFFF"
        />
      </div>
      {/* Navbar Content with improved spacing */}
      <div className="container mx-auto">
        <div className="flex h-16 items-center justify-between px-6">
          {/* Logo - properly sized */}
          <Link 
            href="/" 
            className="flex items-center gap-3 group"
            aria-label="Soul Studio Home"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 via-indigo-500 to-sky-500 text-white shadow-lg shadow-purple-900/40 transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl">
              <FileText className="h-5 w-5" />
            </span>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400 transition-colors group-hover:text-slate-300">
                Soul
              </span>
              <span className="text-base font-bold leading-none text-white">
                Studio
              </span>
            </div>
          </Link>

            {/* Desktop navigation - improved styling */}
            <div className="hidden md:flex items-center gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all duration-300",
                    pathname === item.href
                      ? "bg-gradient-to-r from-purple-600/90 to-indigo-600/90 text-white shadow-lg shadow-purple-900/30"
                      : "text-gray-300 hover:text-white hover:bg-white/10" 
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
              
              {/* Auth link for desktop - improved styling */}
              <Link
                href={user ? "/profile" : "/auth"}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all duration-300 ml-2",
                  pathname === "/auth" || pathname === "/profile"
                    ? "bg-gradient-to-r from-purple-600/90 to-indigo-600/90 text-white shadow-lg shadow-purple-900/30"
                    : user ? "bg-gradient-to-r from-emerald-600/90 to-green-600/90 text-white shadow-lg shadow-green-900/30" : "text-gray-300 hover:text-white hover:bg-white/10"
                )}
              >
                {user ? <User className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
                {loading ? "..." : user ? (user.email?.split('@')[0] || "Profile") : "Sign In"}
              </Link>
            </div>

            {/* Mobile menu button - improved styling */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden rounded-xl bg-white/5 hover:bg-white/10 text-white transition-all duration-300"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>
        </div>

        {/* Mobile navigation - improved styling */}
        {isOpen && (
          <div className="md:hidden border-t border-white/10 bg-black/80 backdrop-blur-xl">
            <div className="container mx-auto px-6 py-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300",
                    pathname === item.href
                      ? "bg-gradient-to-r from-purple-600/90 to-indigo-600/90 text-white shadow-lg shadow-purple-900/30"
                      : "text-gray-300 hover:text-white hover:bg-white/10"
                  )}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
              
              {/* Auth link for mobile - improved styling */}
              <Link
                href={user ? "/profile" : "/auth"}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300",
                  pathname === "/auth" || pathname === "/profile"
                    ? "bg-gradient-to-r from-purple-600/90 to-indigo-600/90 text-white shadow-lg shadow-purple-900/30"
                    : user ? "bg-gradient-to-r from-emerald-600/90 to-green-600/90 text-white shadow-lg shadow-green-900/30" : "text-gray-300 hover:text-white hover:bg-white/10"
                )}
              >
                {user ? <User className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
                {loading ? "..." : user ? (user.email?.split('@')[0] || "Profile") : "Sign In"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

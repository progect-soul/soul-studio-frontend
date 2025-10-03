"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
}

/**
 * PageContainer component that provides consistent styling across all pages
 * with semi-transparent background, blur effect, and proper spacing
 */
export function PageContainer({
  children,
  className,
  fullWidth = false,
  ...props
}: PageContainerProps) {
  return (
    <main
      className={cn(
        "flex flex-col py-8 px-4 relative z-10",
        !fullWidth && "max-w-7xl mx-auto",
        className
      )}
      {...props}
    >
      {children}
    </main>
  );
}

/**
 * PageSection component for consistent section styling within pages
 */
export function PageSection({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      className={cn("w-full py-6 relative z-10", className)}
      {...props}
    >
      {children}
    </section>
  );
}

/**
 * PageHeader component for consistent page header styling
 */
export function PageHeader({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-4 text-center mb-12",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * PageTitle component for consistent page title styling
 * Supports different heading levels via the as prop
 */
interface PageTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export function PageTitle({
  children,
  className,
  as = 'h1',
  ...props
}: PageTitleProps) {
  const Heading = as;
  
  return (
    <Heading
      className={cn(
        "text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.5)]",
        className
      )}
      {...props}
    >
      {children}
    </Heading>
  );
}

/**
 * PageDescription component for consistent page description styling
 */
export function PageDescription({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "max-w-[800px] text-gray-200 md:text-xl drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]",
        className
      )}
      {...props}
    >
      {children}
    </p>
  );
}

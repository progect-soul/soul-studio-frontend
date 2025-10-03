"use client";

import Link from "next/link";
import { Dock, DockIcon, DockItem, DockLabel } from "@/components/ui/dock";
import { Plus, Video, Image as ImageIcon, FileText, RefreshCw, Settings } from "lucide-react";

export function QuickAccessDock() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
      <div className="pointer-events-auto">
        <Dock className="items-end pb-3">
          <Link href="/" passHref aria-label="New Video">
            <DockItem 
              className="aspect-square rounded-full bg-gray-200 dark:bg-neutral-800"
              aria-label="New Video"
            >
              <DockLabel>New Video</DockLabel>
              <DockIcon><Plus className="h-full w-full text-neutral-600 dark:text-neutral-300" /></DockIcon>
            </DockItem>
          </Link>
          <Link href="/media-assets" passHref aria-label="Media Assets">
            <DockItem 
              className="aspect-square rounded-full bg-gray-200 dark:bg-neutral-800"
              aria-label="Media Assets"
            >
              <DockLabel>Media Assets</DockLabel>
              <DockIcon><ImageIcon className="h-full w-full text-neutral-600 dark:text-neutral-300" /></DockIcon>
            </DockItem>
          </Link>
          <Link href="/uploads" passHref aria-label="Uploads">
            <DockItem 
              className="aspect-square rounded-full bg-gray-200 dark:bg-neutral-800"
              aria-label="Uploads"
            >
              <DockLabel>Uploads</DockLabel>
              <DockIcon><Video className="h-full w-full text-neutral-600 dark:text-neutral-300" /></DockIcon>
            </DockItem>
          </Link>
          <Link href="/getting-started" passHref aria-label="Documentation">
            <DockItem 
              className="aspect-square rounded-full bg-gray-200 dark:bg-neutral-800"
              aria-label="Documentation"
            >
              <DockLabel>Documentation</DockLabel>
              <DockIcon><FileText className="h-full w-full text-neutral-600 dark:text-neutral-300" /></DockIcon>
            </DockItem>
          </Link>
          <Link href="/settings" passHref aria-label="Settings">
            <DockItem
              className="aspect-square rounded-full bg-gray-200 dark:bg-neutral-800"
              aria-label="Settings"
            >
              <DockLabel>Settings</DockLabel>
              <DockIcon><Settings className="h-full w-full text-neutral-600 dark:text-neutral-300" /></DockIcon>
            </DockItem>
          </Link>
          {/* Refresh Button - onClick moved to DockItem */}
          <DockItem
            className="aspect-square rounded-full bg-gray-200 dark:bg-neutral-800" 
            aria-label="Refresh Page" 
            onClick={() => window.location.reload()} // Add onClick here
          >
            {/* Remove the wrapping button */}
            <DockLabel>Refresh</DockLabel>
            <DockIcon><RefreshCw className="h-full w-full text-neutral-600 dark:text-neutral-300" /></DockIcon>
          </DockItem>
        </Dock>
      </div>
    </div>
  );
}

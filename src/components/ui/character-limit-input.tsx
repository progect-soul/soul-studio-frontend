"use client";

import React from "react";
import { Input } from "@/components/ui/input"; // Updated path
// import { Label } from "@/components/ui/label"; // Removed Label import
// import { useId } from "react"; // Removed useId import

// Define props interface
// Updated props for simple display
interface CharacterLimitDisplayProps {
  id: string; // ID for aria-describedby
  currentLength: number;
  maxLength: number;
}

// Renamed component to reflect its purpose
function CharacterLimitDisplay({
  id,
  currentLength,
  maxLength,
}: CharacterLimitDisplayProps) {
  // No internal state or hook needed anymore

  return (
    // Only render the count display div
    // The Input itself will be handled separately in page.tsx
    <div
      id={id} // Use the passed ID for association
      className="absolute inset-y-0 end-0 flex items-center justify-center pe-3 text-xs tabular-nums text-muted-foreground peer-disabled:opacity-50 pointer-events-none" // Made non-interactive
      aria-live="polite"
      role="status"
    >
      {currentLength}/{maxLength}
    </div>
    // Removed closing tag for outer div
  );
}

export { CharacterLimitDisplay }; // Export with new name

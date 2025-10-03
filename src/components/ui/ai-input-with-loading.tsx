"use client";

import React from "react";
import { CornerRightUp } from "lucide-react"; // Removed Paperclip import
import { useState } from "react"; // Removed useEffect, ReactUseRef
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useAutoResizeTextarea } from "@/components/hooks/use-auto-resize-textarea";

interface AIInputWithLoadingProps {
  id?: string;
  placeholder?: string;
  minHeight?: number;
  maxHeight?: number;
  loadingDuration?: number; // Keep for potential internal loading fallback? Or remove if always external. Let's keep for now.
  // onSubmit now only takes value
  onSubmit?: (value: string) => void | Promise<void>;
  className?: string;
  isLoading?: boolean; // Add isLoading prop
}

export function AIInputWithLoading({
  id = "ai-input-with-loading",
  placeholder = "Ask me anything!",
  minHeight = 56,
  maxHeight = 200,
  loadingDuration = 3000, // Keep default for internal timeout fallback
  onSubmit,
  className,
  isLoading // Destructure isLoading
}: AIInputWithLoadingProps) {
  const [inputValue, setInputValue] = useState(""); // Initialize state directly with empty string
  // Removed file state and ref
  const [submittedInternal, setSubmittedInternal] = useState(false); // Keep for clearing input

  // Determine loading state: prioritize external prop
  const loading = isLoading !== undefined ? isLoading : submittedInternal;

  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight,
    maxHeight,
  });

  // Removed file handling functions

  const handleSubmit = async () => {
    // Prevent submission if loading or no input value
    if (loading || !inputValue.trim()) return;

    setSubmittedInternal(true);
    // Pass only value to onSubmit
    await onSubmit?.(inputValue);
    setInputValue("");
    adjustHeight(true);

    // Reset internal submitted state after a short delay (or based on loadingDuration if not externally controlled)
    // This part might need adjustment depending on how isLoading behaves
    if (isLoading === undefined) { // Only run timeout if not externally controlled
        setTimeout(() => {
            setSubmittedInternal(false);
        }, loadingDuration);
    } else {
        // If isLoading is controlled externally, reset internal state immediately after submit call finishes
        // Assuming isLoading will become false eventually from the parent
        setSubmittedInternal(false);
    }
  };

  return (
    <div className={cn("w-full py-4", className)}>
      <div className="relative max-w-xl w-full mx-auto flex items-start flex-col gap-2">
        <div className="relative max-w-xl w-full mx-auto">
          <Textarea
            id={id}
            placeholder={placeholder}
            className={cn(
              "w-full rounded-2xl pl-6 pr-12 py-4",
              "resize-none text-wrap leading-[1.2]",
              `min-h-[${minHeight}px]`
            )}
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              adjustHeight();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            disabled={loading}
          />
          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            className={cn(
              "absolute right-4 top-1/2 -translate-y-1/2 rounded-xl p-2",
              loading ? "bg-transparent" : "bg-purple-800/50 hover:bg-purple-700/60 shadow-md transition-colors"
            )}
            type="button"
            aria-label="Submit message"
            title="Submit message"
            disabled={loading || !inputValue.trim()}
          >
            {loading ? (
              <div
                className="w-5 h-5 border-2 border-t-transparent border-white/80 rounded-full animate-spin transition duration-700"
              />
            ) : (
              <CornerRightUp
                className={cn(
                  "w-5 h-5 transition-all text-white",
                  inputValue ? "opacity-100" : "opacity-40"
                )}
              />
            )}
          </button>
        </div>
        {/* Status text */}
        <p className="pl-4 h-4 text-xs mx-auto text-gray-400">
          {loading ? "Crew is working..." : "Ready to submit!"}
        </p>
      </div>
    </div>
  );
}

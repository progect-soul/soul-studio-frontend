"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AssistantMessage } from "./types";

interface AssistantDialogContentProps {
  assistantMessages: AssistantMessage[];
  isAssistantLoading: boolean;
  assistantInput: string;
  setAssistantInput: (value: string) => void;
  handleAssistantSend: () => void;
  assistantError: string | null;
}

export function AssistantDialogContent({
  assistantMessages,
  isAssistantLoading,
  assistantInput,
  setAssistantInput,
  handleAssistantSend,
  assistantError,
}: AssistantDialogContentProps) {
  return (
    <div className="flex flex-col h-[400px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {assistantMessages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`p-2 rounded-lg ${
                msg.role === "user"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-700 text-white"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
      </div>
      <div className="p-4 border-t border-gray-800">
        <div className="flex space-x-2">
          <Input
            value={assistantInput}
            onChange={(e) => setAssistantInput(e.target.value)}
            placeholder="Ask for prompt ideas..."
            onKeyDown={(e) => e.key === "Enter" && handleAssistantSend()}
            className="flex-1 bg-gray-800 border-gray-700"
          />
          <Button
            onClick={handleAssistantSend}
            disabled={isAssistantLoading}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {isAssistantLoading ? "..." : "Send"}
          </Button>
        </div>
        {assistantError && (
          <p className="text-red-500 text-sm mt-2">{assistantError}</p>
        )}
      </div>
    </div>
  );
}

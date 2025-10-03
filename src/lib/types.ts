export type Role = "user" | "assistant" | "tool" | "system";
export type ToolCall = { id: string; name: string; args: unknown };
export type ToolResult = { id: string; name: string; output: unknown };
export type ChatMessage = {
id: string;
role: Role;
content: string;
toolCalls?: ToolCall[];
toolResults?: ToolResult[];
meta?: { tokens?: number; cost?: number; timeMs?: number };
};
export interface AssistantMessage {
  role: "user" | "model";
  content: string;
}

export enum VideoStyle {
  Storytelling = "storytelling",
  Technical = "technical",
  Narrative = "narrative",
  Persuasive = "persuasive",
  Formal = "formal",
  Professional = "professional",
  Casual = "casual",
  Humorous = "humorous",
  Inspirational = "inspirational",
  Educational = "educational",
  Dramatic = "dramatic",
  News = "news",
  Children = "children",
  Music = "music",
  Sports = "sports",
  Gaming = "gaming",
  Travel = "travel",
  Food = "food"
}

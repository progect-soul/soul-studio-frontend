import { VideoStyle } from "./types"; // Import the enum from the types file

// Define Bilingual Genre options for the Combobox
export const genreOptions = [
  { value: "technology", labelEn: "Technology", labelAr: "تكنولوجيا" },
  { value: "science", labelEn: "Science", labelAr: "علوم" },
  { value: "history", labelEn: "History", labelAr: "تاريخ" },
  { value: "business", labelEn: "Business", labelAr: "أعمال" },
  { value: "art_culture", labelEn: "Art & Culture", labelAr: "فن وثقافة" },
  { value: "health_wellness", labelEn: "Health & Wellness", labelAr: "صحة وعافية" },
  { value: "travel", labelEn: "Travel", labelAr: "سفر" },
  { value: "food", labelEn: "Food", labelAr: "طعام" },
  { value: "gaming", labelEn: "Gaming", labelAr: "ألعاب" },
  { value: "education", labelEn: "Education", labelAr: "تعليم" },
  { value: "finance", labelEn: "Finance", labelAr: "مالية" },
  { value: "news_politics", labelEn: "News & Politics", labelAr: "أخبار وسياسة" },
  { value: "lifestyle", labelEn: "Lifestyle", labelAr: "أسلوب حياة" },
  { value: "comedy", labelEn: "Comedy", labelAr: "كوميديا" },
  { value: "sports", labelEn: "Sports", labelAr: "رياضة" },
  { value: "music", labelEn: "Music", labelAr: "موسيقى" },
  { value: "diy_crafts", labelEn: "DIY & Crafts", labelAr: "أعمال يدوية وحرف" },
  { value: "automotive", labelEn: "Automotive", labelAr: "سيارات" },
  { value: "environment", labelEn: "Environment", labelAr: "بيئة" },
  { value: "spirituality", labelEn: "Spirituality", labelAr: "روحانيات" },
];

// Define Bilingual Classification options for the Select
export const classificationOptions = [
  { value: "explainer", labelEn: "Explainer", labelAr: "شرحي" },
  { value: "tutorial", labelEn: "Tutorial", labelAr: "تعليمي" },
  { value: "documentary", labelEn: "Documentary", labelAr: "وثائقي" },
  { value: "review", labelEn: "Review", labelAr: "مراجعة" },
  { value: "promo", labelEn: "Promo", labelAr: "ترويجي" },
  { value: "news_report", labelEn: "News Report", labelAr: "تقرير إخباري" },
  { value: "interview", labelEn: "Interview", labelAr: "مقابلة" },
  { value: "vlog", labelEn: "Vlog", labelAr: "مدونة فيديو" },
  { value: "presentation", labelEn: "Presentation", labelAr: "عرض تقديمي" },
];

// Define Bilingual Purpose options for the Select
export const purposeOptions = [
  { value: "inform", labelEn: "Inform", labelAr: "إعلام" },
  { value: "educate", labelEn: "Educate", labelAr: "تثقيف" },
  { value: "entertain", labelEn: "Entertain", labelAr: "ترفيه" },
  { value: "persuade", labelEn: "Persuade", labelAr: "إقناع" },
  { value: "raise_awareness", labelEn: "Raise Awareness", labelAr: "زيادة الوعي" },
  { value: "sell_promote", labelEn: "Sell/Promote", labelAr: "بيع/ترويج" },
  { value: "inspire", labelEn: "Inspire", labelAr: "إلهام" },
];

// Define Bilingual Duration options for the ToggleGroup
export const durationToggleOptions = [
  { value: "3", labelEn: "Short (1-3m)", labelAr: "قصير (1-3 د)" },
  { value: "5", labelEn: "Medium (4-7m)", labelAr: "متوسط (4-7 د)" },
  { value: "10", labelEn: "Long (8+m)", labelAr: "طويل (8+ د)" },
];

// Bilingual Style data constants
interface StyleDescription {
  en: string;
  ar: string;
}
export const styleDescriptions: Record<VideoStyle, StyleDescription> = {
  [VideoStyle.Storytelling]: { en: "Narrative-focused with emotional appeal and character development", ar: "يركز على السرد مع جاذبية عاطفية وتطور الشخصيات" },
  [VideoStyle.Technical]: { en: "Detailed explanations with precise information and demonstrations", ar: "شروحات مفصلة بمعلومات دقيقة وعروض توضيحية" },
  [VideoStyle.Narrative]: { en: "Story-driven with a clear plot structure and development", ar: "يعتمد على القصة ببنية حبكة واضحة وتطور" },
  [VideoStyle.Persuasive]: { en: "Convincing Video designed to change opinions or motivate action", ar: "فيديو مقنع مصمم لتغيير الآراء أو تحفيز العمل" },
  [VideoStyle.Formal]: { en: "Professional and structured with traditional Video format", ar: "احترافي ومنظم بتنسيق فيديو تقليدي" },
  [VideoStyle.Professional]: { en: "Business-oriented with an emphasis on expertise and authority", ar: "موجه للأعمال مع التركيز على الخبرة والسلطة" },
  [VideoStyle.Casual]: { en: "Conversational and relaxed approach with informal language", ar: "نهج حواري ومريح بلغة غير رسمية" },
  [VideoStyle.Humorous]: { en: "Entertainment-focused with jokes and light-hearted content", ar: "يركز على الترفيه بالنكات والمحتوى الخفيف" },
  [VideoStyle.Inspirational]: { en: "Uplifting content designed to motivate and encourage viewers", ar: "محتوى راقٍ مصمم لتحفيز وتشجيع المشاهدين" },
  [VideoStyle.Educational]: { en: "Learning-focused with clear explanations of concepts", ar: "يركز على التعلم بشروحات واضحة للمفاهيم" },
  [VideoStyle.Dramatic]: { en: "Emotionally intense with heightened stakes and tension", ar: "مكثف عاطفياً مع مخاطر وتوتر متزايد" }, // Updated translation
  [VideoStyle.News]: { en: "Information-focused with current events and factual reporting", ar: "يركز على المعلومات بالأحداث الجارية والتقارير الواقعية" },
  [VideoStyle.Children]: { en: "Kid-friendly with simple language and engaging visuals", ar: "مناسب للأطفال بلغة بسيطة ومرئيات جذابة" },
  [VideoStyle.Music]: { en: "Rhythm-driven with emphasis on audio and visual synchronization", ar: "يعتمد على الإيقاع مع التركيز على التزامن الصوتي والمرئي" },
  [VideoStyle.Sports]: { en: "Action-focused with dynamic coverage of athletic activities", ar: "يركز على الحركة بتغطية ديناميكية للأنشطة الرياضية" },
  [VideoStyle.Gaming]: { en: "Game-centered content with gameplay footage and commentary", ar: "محتوى يركز على الألعاب مع لقطات لعب وتعليق" },
  [VideoStyle.Travel]: { en: "Location-based with exploration of places and cultures", ar: "يعتمد على الموقع باستكشاف الأماكن والثقافات" },
  [VideoStyle.Food]: { en: "Culinary-focused with recipes, techniques, and food presentation", ar: "يركز على الطهي بالوصفات والتقنيات وتقديم الطعام" }
};

interface StyleCategory {
  nameEn: string;
  nameAr: string;
  styles: VideoStyle[];
}
export const styleCategories: StyleCategory[] = [
  { nameEn: "Video Styles", nameAr: "أنماط الفيديو", styles: [VideoStyle.Educational, VideoStyle.Technical, VideoStyle.Formal, VideoStyle.Professional, VideoStyle.Persuasive] },
  { nameEn: "Narrative Styles", nameAr: "الأنماط السردية", styles: [VideoStyle.Storytelling, VideoStyle.Narrative, VideoStyle.Dramatic, VideoStyle.Inspirational] },
  { nameEn: "Entertainment Styles", nameAr: "الأنماط الترفيهية", styles: [VideoStyle.Casual, VideoStyle.Humorous, VideoStyle.Children, VideoStyle.Music] },
  { nameEn: "Specialized Content", nameAr: "المحتوى المتخصص", styles: [VideoStyle.News, VideoStyle.Sports, VideoStyle.Gaming, VideoStyle.Travel, VideoStyle.Food] }
];

export const arabicStyleNames: Record<VideoStyle, string> = {
  [VideoStyle.Storytelling]: "قصصي",
  [VideoStyle.Technical]: "تقني",
  [VideoStyle.Narrative]: "سردي",
  [VideoStyle.Persuasive]: "مقنع",
  [VideoStyle.Formal]: "رسمي",
  [VideoStyle.Professional]: "احترافي",
  [VideoStyle.Casual]: "غير رسمي وحواري",
  [VideoStyle.Humorous]: "فكاهي",
  [VideoStyle.Inspirational]: "ملهم",
  [VideoStyle.Educational]: "تعليمي",
  [VideoStyle.Dramatic]: "درامي", // Corrected Arabic translation for Dramatic
  [VideoStyle.News]: "اخبار",
  [VideoStyle.Children]: "اطفال",
  [VideoStyle.Music]: "موسيقى",
  [VideoStyle.Sports]: "رياضة",
  [VideoStyle.Gaming]: "ألعاب",
  [VideoStyle.Travel]: "سفر",
  [VideoStyle.Food]: "طعام"
};
// Smart Brand Name & Intent Extraction Utilities
// Prevents raw conversational instructions (English or Hinglish) from leaking into website titles/headings.

const INSTRUCTION_WORDS = new Set([
  // Hinglish / Hindi instruction & filler words
  "todha", "thoda", "todhi", "thodi", "bhi", "lga", "laga", "lagao", "lagana",
  "dena", "do", "dijiye", "de", "rakhana", "rakhna", "rakho", "bnao", "banao",
  "bnana", "banaye", "bana", "banado", "banani", "karo", "kardo", "krdo",
  "kijiye", "chahiye", "chahie", "rahega", "rahegi", "hoga", "hogi", "hai",
  "ho", "ye", "yeh", "vo", "woh", "vahi", "sirf", "bas", "ke", "ka", "ki",
  "ko", "se", "me", "mein", "pe", "par", "aur", "liye", "wala", "wali", "ek",
  "likhu", "likh", "raha", "hu", "hoon", "minmim", "minimum", "min", "kam",
  "sasta", "saste", "acha", "accha", "badiya", "badhiya", "sundar", "tasveer",
  "naam", "mera", "mere", "meri", "apna", "apni", "koi", "kuch", "sab", "isse",
  // English instruction & filler words
  "create", "build", "generate", "make", "design", "develop", "website",
  "websiye", "web", "webpage", "site", "page", "app", "image", "images", "img",
  "photo", "photos", "pic", "pics", "picture", "pictures", "gallery", "add",
  "include", "insert", "put", "update", "change", "modify", "edit", "rename",
  "set", "price", "prices", "pricing", "rate", "rates", "low", "cheap",
  "affordable", "budget", "modern", "responsive", "beautiful", "clean",
  "simple", "best", "new", "dark", "light", "theme", "color", "section",
  "with", "having", "including", "for", "of", "the", "a", "an", "and", "or",
  "to", "in", "on", "at", "by", "from", "please", "pls", "plz", "only",
  "this", "that", "should", "be", "is", "named", "called", "title", "name",
  "brand", "project",
]);

const GENERIC_TITLES = new Set([
  "",
  "my ai website",
  "new website",
  "my project",
  "ai website",
  "untitled",
  "untitled project",
]);

function toTitleCase(str: string): string {
  return str
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Extracts an explicit brand/website name when the user states what the name should be
 * in English or Hinglish (e.g. "website ka name Tasty Bite rahega", "change name to FitZone").
 */
export function extractExplicitBrandName(text: string): string | null {
  if (!text) return null;
  const trimmed = text.trim();

  // 1. Explicit naming phrases (Hinglish & English)
  const explicitPatterns: RegExp[] = [
    /(?:website|websiye|site|project|brand|business|shop|store|cafe|gym|restaurant|app)\s*(?:ka|ki|ke)?\s*(?:name|naam|title)\s*(?:is|should\s+be|be|to|ko|:|=|ye|yeh|sirf)?\s*["']?([^"'\n,.!?]{2,55})/i,
    /(?:change|set|update|rename)\s+(?:the\s+)?(?:website|websiye|site|project|brand)?\s*(?:name|naam|title)?\s*(?:to|as|into|:|=)\s*["']?([^"'\n,.!?]{2,55})/i,
    /(?:named|called)\s+["']?([^"'\n,.!?]{2,45})/i,
    /["']([^"']{2,40})["']\s*(?:name|naam|rakhna|rakho|rahega|kar\s*do)/i,
  ];

  for (const regex of explicitPatterns) {
    const match = trimmed.match(regex);
    if (match?.[1]) {
      let candidate = match[1].trim();
      // Strip leading filler like "ye rahega" or "ki" if user wrote "name ye rahega Burger Hub"
      candidate = candidate
        .replace(/^(?:ye|yeh|vo|ki|to|is|be|as|sirf|bas)\s+/i, "")
        .replace(/^(?:rahega|rahegi|hoga|rakhna|rakho)\s+/i, "")
        // Cut off trailing Hinglish/English clause markers
        .split(/\b(?:rahega|rahegi|rakhna|rakho|rakh\s+do|rakh\s+dena|kar\s+do|kardo|karo|krdo|kijiye|hona\s+chahiye|chahiye|hoga|hogi|hai|aur|and|with|also|please|pls|plz|sirf|only|bhi|to\s+sirf)\b/i)[0]
        .replace(/["'`]/g, "")
        .trim();

      // Ensure candidate isn't purely filler/instruction words
      const meaningfulWords = candidate
        .split(/\s+/)
        .filter((w) => w.length > 0 && !INSTRUCTION_WORDS.has(w.toLowerCase()));

      if (candidate.length >= 2 && meaningfulWords.length >= 1) {
        return toTitleCase(candidate.split(/\s+/).slice(0, 4).join(" "));
      }
    }
  }

  // 2. Standalone quoted name in short prompt: e.g. Create website for "Royal Bite"
  const quoteMatch = trimmed.match(/["']([^"']{2,35})["']/);
  if (quoteMatch?.[1]) {
    const q = quoteMatch[1].trim();
    const meaningful = q.split(/\s+/).filter((w) => !INSTRUCTION_WORDS.has(w.toLowerCase()));
    if (meaningful.length >= 1) {
      return toTitleCase(q);
    }
  }

  return null;
}

/**
 * Checks whether a string looks like a conversational prompt/instruction rather than a clean business name.
 */
export function isPromptLikeInstruction(text: string): boolean {
  if (!text) return true;
  const clean = text.trim().toLowerCase();
  if (GENERIC_TITLES.has(clean)) return true;

  const words = clean.replace(/[^\w\s]/g, " ").split(/\s+/).filter(Boolean);
  if (words.length > 4) return true;

  let instructionHits = 0;
  for (const w of words) {
    if (INSTRUCTION_WORDS.has(w)) {
      instructionHits++;
    }
  }
  // If any strong Hinglish/instruction action word appears or >= 2 filler words appear
  const strongActionWords = [
    "todha", "thoda", "lga", "laga", "lagao", "dena", "rakhana", "rakhna",
    "bnao", "banao", "banado", "minmim", "minimum", "karo", "kardo", "chahiye",
    "rahega", "likhu", "add", "image", "photo", "price", "create", "build",
    "generate", "make", "website", "websiye",
  ];
  if (words.some((w) => strongActionWords.includes(w))) return true;
  return instructionHits >= 2;
}

/**
 * Maps a raw prompt or noisy title into a clean, realistic, short brand name.
 */
export function detectCleanBrandForDomain(text: string): string {
  const lower = text.toLowerCase();

  if (lower.includes("burger")) return "FlameGrill Burgers";
  if (lower.includes("pizza")) return "CrustCraft Pizza";
  if (lower.includes("momo")) return "HotSteam Momos";
  if (lower.includes("fastfood") || lower.includes("fast food") || lower.includes("snack")) {
    return "QuickBite Fast Food";
  }
  if (lower.includes("biryani") || lower.includes("dhaba")) return "SpiceDarbar Kitchen";
  if (lower.includes("bakery") || lower.includes("cake") || lower.includes("sweet")) {
    return "SugarCrust Bakery";
  }
  if (lower.includes("coffee") || lower.includes("cafe") || lower.includes("chai") || lower.includes("tea")) {
    return "RoastCraft Cafe";
  }
  if (lower.includes("restaurant") || lower.includes("bistro") || lower.includes("food") || lower.includes("hotel")) {
    return "Royal Spice Bistro";
  }
  if (lower.includes("gym") || lower.includes("fit") || lower.includes("workout")) {
    return "IronPulse Fitness";
  }
  if (lower.includes("clinic") || lower.includes("doctor") || lower.includes("medical") || lower.includes("hospital") || lower.includes("health")) {
    return "CarePlus Health Clinic";
  }
  if (lower.includes("salon") || lower.includes("parlour") || lower.includes("beauty")) {
    return "GlowStudio Salon";
  }
  if (lower.includes("school") || lower.includes("coaching") || lower.includes("academy") || lower.includes("tuition") || lower.includes("college")) {
    return "BrightMind Academy";
  }
  if (lower.includes("shop") || lower.includes("store") || lower.includes("ecommerce") || lower.includes("mart") || lower.includes("fashion") || lower.includes("shoes")) {
    return "UrbanMart Store";
  }
  if (lower.includes("portfolio") || lower.includes("resume") || lower.includes("analyst") || lower.includes("developer")) {
    return "StudioCraft Portfolio";
  }
  if (lower.includes("saas") || lower.includes("software") || lower.includes("startup") || lower.includes("agency")) {
    return "CloudScale Studio";
  }

  // Fallback: extract up to 2 non-instruction meaningful words
  const meaningful = text
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !INSTRUCTION_WORDS.has(w.toLowerCase()));

  if (meaningful.length >= 1) {
    const base = toTitleCase(meaningful.slice(0, 2).join(" "));
    return meaningful.length === 1 ? `${base} Hub` : base;
  }

  return "Veblix Studio";
}

/**
 * Resolves the cleanest possible website/project brand name from a prompt and/or existing title.
 */
export function resolveCleanBrandName(rawTitle?: string | null, prompt?: string | null): string {
  // 1. Check for explicit naming in prompt first (or rawTitle)
  if (prompt) {
    const explicitFromPrompt = extractExplicitBrandName(prompt);
    if (explicitFromPrompt) return explicitFromPrompt;
  }
  if (rawTitle) {
    const explicitFromTitle = extractExplicitBrandName(rawTitle);
    if (explicitFromTitle) return explicitFromTitle;
  }

  // 2. If rawTitle is already a clean, genuine business name, preserve it
  const trimmedTitle = (rawTitle || "").trim();
  if (trimmedTitle && !isPromptLikeInstruction(trimmedTitle)) {
    return trimmedTitle.length <= 40 ? toTitleCase(trimmedTitle) : toTitleCase(trimmedTitle.split(/\s+/).slice(0, 4).join(" "));
  }

  // 3. Otherwise, derive a clean brand name from the prompt/title domain
  return detectCleanBrandForDomain(`${trimmedTitle} ${prompt || ""}`);
}

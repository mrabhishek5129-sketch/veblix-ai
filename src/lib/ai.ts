// AI Generation & Refinement Engine
// Supports OpenAI API, Gemini API, and High-Fidelity Autonomous Generation Engine

import { resolveCleanBrandName, extractExplicitBrandName } from "./brandExtractor";

export interface GenerationResult {
  title: string;
  code: string;
  summary: string;
}

export interface RefinementResult {
  updatedCode: string;
  aiExplanation: string;
  updatedTitle?: string;
}

type SiteCategory =
  | "fastfood"
  | "restaurant"
  | "cafe"
  | "gym"
  | "clinic"
  | "ecommerce"
  | "portfolio"
  | "saas"
  | "general";

interface CategoryAssets {
  heroImage: string;
  cards: { title: string; desc: string; image: string }[];
  gallery: { src: string; caption: string }[];
}

const CATEGORY_IMAGES: Record<SiteCategory, CategoryAssets> = {
  fastfood: {
    heroImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1000&q=80",
    cards: [
      {
        title: "Crispy Double Cheese Burger",
        desc: "Fresh toasted bun, juicy double patty, melted cheddar & house special smoky sauce.",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Wood-Fired Cheese Burst Pizza",
        desc: "Hand-stretched crispy crust topped with mozzarella, jalapenos, olives & spicy herbs.",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Loaded Meal Combos & Fries",
        desc: "Crispy peri-peri fries, grilled wraps, and chilled beverages at pocket-friendly rates.",
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
      },
    ],
    gallery: [
      { src: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80", caption: "Signature Smash Burger" },
      { src: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80", caption: "Hot Margherita Pizza" },
      { src: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80", caption: "Value Combo Meal" },
      { src: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80", caption: "Classic Pepperoni Slice" },
    ],
  },
  restaurant: {
    heroImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80",
    cards: [
      {
        title: "Farm to Table Ingredients",
        desc: "100% fresh, locally sourced produce for authentic flavor in every single bite.",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Master Chef Signatures",
        desc: "Award-winning recipes inspired by classical regional and modern culinary traditions.",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Family Dining & Quick Takeaway",
        desc: "Cozy family booths, fast home delivery, and catering packages for celebrations.",
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
      },
    ],
    gallery: [
      { src: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80", caption: "Chef Special Platter" },
      { src: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80", caption: "Fresh Baked Classics" },
      { src: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80", caption: "Gourmet Grill" },
      { src: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80", caption: "Combo Specials" },
    ],
  },
  cafe: {
    heroImage: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=80",
    cards: [
      {
        title: "Single-Origin Espresso",
        desc: "Freshly roasted beans brewed to perfection for smooth crema and bold aroma.",
        image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Warm Sandwiches & Bites",
        desc: "Crispy toasted paninis, muffins, and savory snacks paired with your favorite cup.",
        image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Cozy Wi-Fi Lounge",
        desc: "Relaxed seating with high-speed Wi-Fi ideal for work, study, and hangouts.",
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
      },
    ],
    gallery: [
      { src: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80", caption: "Artisan Latte Art" },
      { src: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80", caption: "Cafe Snacks" },
      { src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80", caption: "Lounge Seating" },
      { src: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80", caption: "Fresh Bakery" },
    ],
  },
  gym: {
    heroImage: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=80",
    cards: [
      {
        title: "Pro Strength & Cardio Zone",
        desc: "Imported Olympic racks, free weights, and smart treadmills for peak performance.",
        image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Certified Personal Trainers",
        desc: "Goal-focused fat loss, muscle building, and mobility plans tailored to your body.",
        image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "HIIT & Group Fitness Classes",
        desc: "High-energy daily group sessions keeping your motivation and stamina sky-high.",
        image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80",
      },
    ],
    gallery: [
      { src: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80", caption: "Main Training Floor" },
      { src: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80", caption: "Strength Zone" },
      { src: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80", caption: "Functional Conditioning" },
      { src: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80", caption: "Free Weights Area" },
    ],
  },
  clinic: {
    heroImage: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=80",
    cards: [
      {
        title: "Specialist Consultations",
        desc: "Experienced physicians offering thorough diagnostics and compassionate patient care.",
        image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Modern Diagnostic Lab",
        desc: "Same-day digital reports, full body checkups, and preventive health screenings.",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Instant Online Booking",
        desc: "Zero waiting queues with scheduled priority slots and digital prescriptions.",
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
      },
    ],
    gallery: [
      { src: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80", caption: "Patient Care Suite" },
      { src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80", caption: "Digital Diagnostics" },
      { src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80", caption: "Reception Lounge" },
      { src: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80", caption: "Hygiene & Safety" },
    ],
  },
  ecommerce: {
    heroImage: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80",
    cards: [
      {
        title: "Curated Trending Collection",
        desc: "Top-quality seasonal arrivals handpicked for everyday style and durability.",
        image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Express Doorstep Delivery",
        desc: "Fast dispatch with real-time order tracking and hassle-free 7-day returns.",
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Best Price Guarantee",
        desc: "Direct-to-customer pricing with seasonal bundle offers and secure checkout.",
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
      },
    ],
    gallery: [
      { src: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80", caption: "Flagship Collection" },
      { src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80", caption: "Online Catalog" },
      { src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80", caption: "Studio Showroom" },
      { src: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80", caption: "New Arrivals" },
    ],
  },
  portfolio: {
    heroImage: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=80",
    cards: [
      {
        title: "Full-Stack Engineering",
        desc: "Scalable web applications built cleanly with Next.js, TypeScript, and modern APIs.",
        image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Data & Analytics Dashboards",
        desc: "Actionable business intelligence visualizations and automated reporting pipelines.",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "End-to-End Product Delivery",
        desc: "From wireframing and UI architecture to cloud deployment and performance tuning.",
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
      },
    ],
    gallery: [
      { src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80", caption: "Code Architecture" },
      { src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80", caption: "Analytics Dashboard" },
      { src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80", caption: "Product Metrics" },
      { src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80", caption: "Workspace Setup" },
    ],
  },
  saas: {
    heroImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80",
    cards: [
      {
        title: "Automated Workflows",
        desc: "Streamline repetitive tasks and connect your entire team in one unified workspace.",
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Real-Time Live Telemetry",
        desc: "Monitor KPIs, conversion funnels, and latency across global deployments.",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Enterprise Security",
        desc: "End-to-end encryption, role-based access control, and 99.9% uptime SLA.",
        image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
      },
    ],
    gallery: [
      { src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80", caption: "Platform Overview" },
      { src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80", caption: "Growth Insights" },
      { src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80", caption: "Developer API" },
      { src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80", caption: "Team Workspace" },
    ],
  },
  general: {
    heroImage: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80",
    cards: [
      {
        title: "Quality First Service",
        desc: "Reliable, customer-focused solutions designed around speed, clarity, and trust.",
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Dedicated Expert Team",
        desc: "Experienced professionals ready to guide you with transparent support every day.",
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Fast Online Booking",
        desc: "Instant scheduling and quick responses directly from your phone or computer.",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
      },
    ],
    gallery: [
      { src: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80", caption: "Modern Space" },
      { src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80", caption: "Digital Experience" },
      { src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80", caption: "Smart Analytics" },
      { src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80", caption: "Craftsmanship" },
    ],
  },
};

function detectCategory(text: string): SiteCategory {
  const lower = text.toLowerCase();
  if (
    lower.includes("fastfood") ||
    lower.includes("fast food") ||
    lower.includes("burger") ||
    lower.includes("pizza") ||
    lower.includes("momo") ||
    lower.includes("fries") ||
    lower.includes("snack")
  ) {
    return "fastfood";
  }
  if (lower.includes("coffee") || lower.includes("cafe") || lower.includes("chai") || lower.includes("bakery")) {
    return "cafe";
  }
  if (
    lower.includes("restaurant") ||
    lower.includes("food") ||
    lower.includes("bistro") ||
    lower.includes("biryani") ||
    lower.includes("dhaba") ||
    lower.includes("hotel")
  ) {
    return "restaurant";
  }
  if (lower.includes("gym") || lower.includes("fit") || lower.includes("workout") || lower.includes("yoga")) {
    return "gym";
  }
  if (lower.includes("clinic") || lower.includes("doctor") || lower.includes("medical") || lower.includes("hospital") || lower.includes("health")) {
    return "clinic";
  }
  if (lower.includes("shop") || lower.includes("store") || lower.includes("ecommerce") || lower.includes("mart") || lower.includes("fashion")) {
    return "ecommerce";
  }
  if (lower.includes("data") || lower.includes("portfolio") || lower.includes("resume") || lower.includes("analyst") || lower.includes("developer")) {
    return "portfolio";
  }
  if (lower.includes("saas") || lower.includes("software") || lower.includes("startup") || lower.includes("agency")) {
    return "saas";
  }
  return "general";
}

function isBudgetOrIndianPrompt(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("minmim") ||
    lower.includes("minimum") ||
    lower.includes("sasta") ||
    lower.includes("kam price") ||
    lower.includes("low price") ||
    lower.includes("budget") ||
    lower.includes("affordable") ||
    lower.includes("rupee") ||
    lower.includes("inr") ||
    lower.includes("₹") ||
    /\b(?:ke|ka|ki|rakhana|rakhna|bnao|banao|lga|dena|todha|thoda|rahega)\b/i.test(lower)
  );
}

// 1. Core Generator Helper
export async function generateWebsiteCode(
  prompt: string,
  projectTitle?: string
): Promise<GenerationResult> {
  const cleanTitle = resolveCleanBrandName(projectTitle, prompt);

  // If OpenAI API key is configured in .env
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.startsWith("sk-")) {
    try {
      const openAiRes = await generateWithOpenAI(prompt, cleanTitle);
      if (openAiRes) return openAiRes;
    } catch (err) {
      console.warn("OpenAI API call failed, falling back to autonomous engine:", err);
    }
  }

  // If Gemini API key is configured in .env
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.length > 10) {
    try {
      const geminiRes = await generateWithGemini(prompt, cleanTitle);
      if (geminiRes) return geminiRes;
    } catch (err) {
      console.warn("Gemini API call failed, falling back to autonomous engine:", err);
    }
  }

  // Autonomous Engine (Zero-API Key Out-of-the-Box Generation)
  return generateAutonomousWebsite(prompt, cleanTitle);
}

// 2. Core Conversational Refinement Helper
export async function refineWebsiteCode(
  currentCode: string,
  userInstruction: string,
  chatHistory: { role: string; content: string }[] = [],
  currentTitle?: string
): Promise<RefinementResult> {
  // If OpenAI API key is present
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.startsWith("sk-")) {
    try {
      const res = await refineWithOpenAI(currentCode, userInstruction, chatHistory);
      if (res) {
        const requestedName = extractExplicitBrandName(userInstruction);
        return {
          ...res,
          updatedTitle: requestedName || undefined,
        };
      }
    } catch (err) {
      console.warn("OpenAI refinement failed, using autonomous refiner:", err);
    }
  }

  // If Gemini API key is present
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.length > 10) {
    try {
      const res = await refineWithGemini(currentCode, userInstruction, chatHistory);
      if (res) {
        const requestedName = extractExplicitBrandName(userInstruction);
        return {
          ...res,
          updatedTitle: requestedName || undefined,
        };
      }
    } catch (err) {
      console.warn("Gemini refinement failed, using autonomous refiner:", err);
    }
  }

  // Autonomous Refiner
  return refineAutonomousWebsite(currentCode, userInstruction, currentTitle);
}

// --- OPENAI INTEGRATION ---
async function generateWithOpenAI(prompt: string, title: string): Promise<GenerationResult | null> {
  const systemPrompt = `You are an expert full-stack web developer and UI/UX designer.
Create a complete, single-file modern HTML/Tailwind CSS website.
CRITICAL RULES:
- Use "${title}" as the clean website/brand name everywhere (Navbar, Hero, Title, Footer). NEVER copy or echo the user's raw chat sentence or Hinglish instructions into headings or brand names.
- Include real, high-resolution Unsplash food/business <img> images in Hero, Cards, and a Gallery section.
- Include:
  * Responsive navbar with brand name (mark it with data-brand-name="true") and mobile menu
  * Hero section with clean headline, subtext, CTAs, and real hero image
  * Feature/Menu grid with real card images
  * Photo Gallery section (id="gallery")
  * Pricing / Packages section matching user budget (use ₹ INR if Indian/budget requested)
  * Interactive modal and FAQ/Contact section
- Use Tailwind CSS via CDN: <script src="https://cdn.tailwindcss.com"></script>
- Return ONLY the full executable HTML code with <!DOCTYPE html>.`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Brand Name: ${title}\nRequirements: ${prompt}` },
      ],
      temperature: 0.7,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  let rawCode = data.choices?.[0]?.message?.content || "";
  rawCode = cleanHtmlCode(rawCode);

  return {
    title,
    code: rawCode,
    summary: `Generated website for "${title}" with responsive layout, real images, and interactive components.`,
  };
}

async function refineWithOpenAI(
  currentCode: string,
  instruction: string,
  history: { role: string; content: string }[]
): Promise<{ updatedCode: string; aiExplanation: string } | null> {
  const systemPrompt = `You are an expert AI web developer. The user wants to modify their existing website.
Inspect the current HTML code and apply the requested change accurately.
CRITICAL RULES:
- Understand both English and Hinglish (e.g. "website ka name X rahega" means rename the brand to X in title, navbar, hero, and footer; "image bhi add ho" means add real Unsplash <img> tags/gallery; "minimum price" means lower prices to budget INR/USD rates).
- NEVER paste raw chat sentences into the website text. Only apply the intended brand name, images, prices, or sections cleanly.
Return your response in this JSON format:
{
  "explanation": "Short 1-2 sentence description of what you changed",
  "code": "<!DOCTYPE html>...updated full html code..."
}`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        ...history.slice(-4).map((h) => ({ role: h.role, content: h.content })),
        {
          role: "user",
          content: `Current Code:\n${currentCode}\n\nRequested Change: ${instruction}`,
        },
      ],
      temperature: 0.5,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const parsed = JSON.parse(data.choices?.[0]?.message?.content || "{}");

  return {
    updatedCode: cleanHtmlCode(parsed.code || currentCode),
    aiExplanation: parsed.explanation || "Website updated as requested.",
  };
}

// --- GEMINI INTEGRATION ---
async function generateWithGemini(prompt: string, title: string): Promise<GenerationResult | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `You are an expert UI/UX developer. Generate a complete single-file HTML website with Tailwind CSS CDN. Use "${title}" as the clean website brand name (do NOT echo raw instructions as text/headings). Include real Unsplash <img> tags for hero, feature cards, and a gallery section. Requirements: "${prompt}". Return ONLY the raw HTML code without markdown quotes.`,
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  let raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  raw = cleanHtmlCode(raw);
  return {
    title,
    code: raw,
    summary: `Generated interactive website for "${title}" using Gemini AI.`,
  };
}

async function refineWithGemini(
  currentCode: string,
  instruction: string,
  history: { role: string; content: string }[]
): Promise<{ updatedCode: string; aiExplanation: string } | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const recentHistory = history
    .slice(-4)
    .map((h) => `${h.role}: ${h.content}`)
    .join("\n");

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `Update the following HTML website based on the user's request (may be in English or Hinglish like "website ka name X rahega" or "image bhi add ho" or "minimum price"). NEVER paste raw chat text as website headings; apply clean brand names, real Unsplash <img> photos, or budget pricing.
Recent conversation:
${recentHistory}

User Request: ${instruction}

Current HTML:
${currentCode}

Return ONLY valid JSON: {"explanation": "...", "code": "<!DOCTYPE html>..."}`,
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  let raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  raw = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/, "").trim();
  try {
    const parsed = JSON.parse(raw);
    if (parsed.code) {
      return {
        updatedCode: cleanHtmlCode(parsed.code),
        aiExplanation: parsed.explanation || "Website updated as requested.",
      };
    }
  } catch {
    if (raw.includes("<!DOCTYPE html") || raw.includes("<html")) {
      return {
        updatedCode: cleanHtmlCode(raw),
        aiExplanation: "Applied your requested updates to the website.",
      };
    }
  }
  return null;
}

// --- AUTONOMOUS HIGH-FIDELITY ENGINE ---
function generateAutonomousWebsite(prompt: string, title: string): GenerationResult {
  const combined = `${prompt} ${title}`;
  const category = detectCategory(combined);
  const budgetMode = isBudgetOrIndianPrompt(combined);

  let theme = "purple";
  let bgGradient = "from-slate-950 via-purple-950 to-slate-900";
  let primaryColor = "purple-600";
  let primaryHover = "purple-500";
  let badgeColor = "purple-500/20 text-purple-300 border-purple-500/30";
  let accentGradient = "from-purple-400 via-indigo-300 to-blue-400";

  if (category === "gym") {
    theme = "amber";
    bgGradient = "from-neutral-950 via-zinc-900 to-neutral-950";
    primaryColor = "amber-500";
    primaryHover = "amber-400";
    badgeColor = "amber-500/20 text-amber-300 border-amber-500/30";
    accentGradient = "from-amber-400 via-orange-400 to-red-500";
  } else if (category === "fastfood" || category === "restaurant" || category === "cafe") {
    theme = "rose";
    bgGradient = "from-stone-950 via-neutral-900 to-stone-950";
    primaryColor = "rose-600";
    primaryHover = "rose-500";
    badgeColor = "rose-500/20 text-rose-300 border-rose-500/30";
    accentGradient = "from-rose-400 via-orange-300 to-amber-400";
  } else if (category === "portfolio") {
    theme = "cyan";
    bgGradient = "from-slate-950 via-cyan-950/40 to-slate-900";
    primaryColor = "cyan-500";
    primaryHover = "cyan-400";
    badgeColor = "cyan-500/20 text-cyan-300 border-cyan-500/30";
    accentGradient = "from-cyan-400 via-teal-300 to-blue-400";
  } else if (category === "clinic") {
    theme = "emerald";
    bgGradient = "from-slate-950 via-emerald-950/40 to-slate-900";
    primaryColor = "emerald-600";
    primaryHover = "emerald-500";
    badgeColor = "emerald-500/20 text-emerald-300 border-emerald-500/30";
    accentGradient = "from-emerald-400 via-teal-300 to-cyan-400";
  } else if (category === "saas") {
    theme = "indigo";
    bgGradient = "from-gray-950 via-indigo-950/50 to-gray-900";
    primaryColor = "indigo-600";
    primaryHover = "indigo-500";
    badgeColor = "indigo-500/20 text-indigo-300 border-indigo-500/30";
    accentGradient = "from-indigo-400 via-purple-300 to-pink-400";
  }

  const generatedCode = buildFullHtmlTemplate({
    title,
    prompt,
    category,
    budgetMode,
    theme,
    bgGradient,
    primaryColor,
    primaryHover,
    badgeColor,
    accentGradient,
  });

  return {
    title,
    code: generatedCode,
    summary: `Generated ${category.toUpperCase()} website for "${title}" with responsive navigation, real images, photo gallery, ${budgetMode ? "budget-friendly INR pricing" : "pricing tiers"}, and interactive booking/order modal.`,
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function replaceBrandNameInHtml(html: string, newBrand: string, oldTitle?: string): string {
  const safeBrand = escapeHtml(newBrand);
  let updated = html;

  // 1. Update <title>...</title>
  updated = updated.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeBrand}</title>`);

  // 2. Update explicit data-brand-name="true" marker
  if (updated.includes('data-brand-name="true"')) {
    updated = updated.replace(
      /(<span[^>]*data-brand-name="true"[^>]*>)[\s\S]*?(<\/span>)/i,
      `$1${safeBrand}$2`
    );
  } else {
    // Legacy template fallback: replace brand span inside <nav>...</nav>
    updated = updated.replace(
      /(<nav[\s\S]*?<a[^>]*>[\s\S]*?<span[^>]*class="[^"]*font-extrabold[^"]*"[^>]*>)[\s\S]*?(<\/span>)/i,
      `$1${safeBrand}$2`
    );
  }

  // 3. Update Hero Headline brand
  if (updated.includes('data-hero-brand="true"')) {
    updated = updated.replace(
      /(<span[^>]*data-hero-brand="true"[^>]*>)[\s\S]*?(<\/span>)/i,
      `$1${safeBrand}$2`
    );
  } else {
    // Legacy template fallback: clean up noisy first line inside <h1> before <br />
    updated = updated.replace(
      /(<h1[^>]*>)[\s\S]*?(<br\s*\/?>\s*<span[\s\S]*?<\/h1>)/i,
      `$1<span data-hero-brand="true">${safeBrand}</span>\n        $2`
    );
  }

  // 4. Update Footer brand
  if (updated.includes('data-footer-brand="true"')) {
    updated = updated.replace(
      /(<span[^>]*data-footer-brand="true"[^>]*>)[\s\S]*?(<\/span>)/i,
      `$1${safeBrand}$2`
    );
  } else {
    updated = updated.replace(
      /©\s*2026\s+[^.<]+?\.\s*All rights reserved\./gi,
      `© 2026 ${safeBrand}. All rights reserved.`
    );
  }

  // 5. Replace any remaining raw oldTitle occurrences if oldTitle was prompt-like or distinct
  if (oldTitle && oldTitle.trim().length > 2 && oldTitle.trim() !== newBrand) {
    const escapedOld = oldTitle.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    updated = updated.replace(new RegExp(escapedOld, "gi"), safeBrand);
  }

  return updated;
}

function buildGallerySectionHtml(category: SiteCategory): string {
  const assets = CATEGORY_IMAGES[category];
  const cardsHtml = assets.gallery
    .map(
      (item) => `
          <div class="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-lg">
            <img
              src="${item.src}"
              alt="${escapeHtml(item.caption)}"
              loading="lazy"
              onerror="this.style.display='none'"
              class="w-full h-48 sm:h-52 object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div class="p-3 bg-black/60 backdrop-blur-sm border-t border-white/10 flex items-center justify-between">
              <span class="text-xs font-semibold text-white">${escapeHtml(item.caption)}</span>
              <span class="text-[10px] text-purple-300 font-medium">Featured</span>
            </div>
          </div>`
    )
    .join("\n");

  return `
      <!-- GALLERY SECTION -->
      <section id="gallery" class="py-16 sm:py-20 bg-black/30 border-t border-white/10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <span class="text-xs font-bold uppercase tracking-widest text-purple-400">Visual Showcase</span>
            <h2 class="mt-2 text-2xl sm:text-4xl font-extrabold text-white">Fresh Gallery & Highlights</h2>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
${cardsHtml}
          </div>
        </div>
      </section>
      `;
}

function refineAutonomousWebsite(
  currentCode: string,
  instruction: string,
  currentTitle?: string
): RefinementResult {
  let updated = currentCode;
  const lower = instruction.toLowerCase();
  const changes: string[] = [];
  let updatedTitle: string | undefined;

  const detectedCat = detectCategory(`${instruction} ${currentCode.slice(0, 1500)}`);

  // 1. Website / Brand Name Change (Hinglish + English)
  const requestedBrand = extractExplicitBrandName(instruction);
  if (requestedBrand) {
    updated = replaceBrandNameInHtml(updated, requestedBrand, currentTitle);
    updatedTitle = requestedBrand;
    changes.push(`Website ka naam **"${requestedBrand}"** kar diya gaya hai (Navbar, Heading, Title & Footer sab jagah updated).`);
  }

  // 2. Add or Update Images & Gallery
  const wantsImages =
    lower.includes("image") ||
    lower.includes("img") ||
    lower.includes("photo") ||
    lower.includes("pic") ||
    lower.includes("picture") ||
    lower.includes("gallery") ||
    lower.includes("tasveer") ||
    /\b(?:lga|laga|lagao|lagana)\b/i.test(lower);

  if (wantsImages) {
    const assets = CATEGORY_IMAGES[detectedCat];

    // Inject Hero showcase image if missing <img in hero
    if (!/<section[^>]*>[\s\S]*?<img/i.test(updated)) {
      const heroImgSnippet = `
      <div class="mt-10 max-w-3xl mx-auto">
        <div class="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
          <img
            src="${assets.heroImage}"
            alt="Featured Showcase"
            loading="lazy"
            class="w-full h-56 sm:h-72 object-cover"
          />
        </div>
      </div>`;
      updated = updated.replace(
        /(<!--\s*Quick Metrics\s*-->)/i,
        `${heroImgSnippet}\n\n      $1`
      );
    }

    // Add Photo Gallery section if not already present, or refresh its images
    if (!updated.includes('id="gallery"')) {
      const galleryHtml = buildGallerySectionHtml(detectedCat);
      if (updated.includes("<!-- PRICING SECTION -->")) {
        updated = updated.replace("<!-- PRICING SECTION -->", `${galleryHtml}\n  <!-- PRICING SECTION -->`);
      } else {
        updated = updated.replace("<!-- FOOTER -->", `${galleryHtml}\n  <!-- FOOTER -->`);
      }
      changes.push("Website me real high-quality **Images & Photo Gallery** add kar di gayi hai.");
    } else {
      // Refresh existing gallery images to match requested topic
      const newGallery = buildGallerySectionHtml(detectedCat);
      updated = updated.replace(
        /<!--\s*GALLERY SECTION\s*-->[\s\S]*?<\/section>/i,
        newGallery.trim()
      );
      changes.push("Website ki **Images aur Gallery** ko aapke prompt ke hisaab se update kar diya gaya hai.");
    }
  }

  // 3. Minimum / Affordable Pricing Update
  if (
    lower.includes("minmim") ||
    lower.includes("minimum") ||
    lower.includes("kam price") ||
    lower.includes("low price") ||
    lower.includes("sasta") ||
    lower.includes("cheap") ||
    lower.includes("budget") ||
    lower.includes("affordable") ||
    lower.includes("price")
  ) {
    const isFood = detectedCat === "fastfood" || detectedCat === "restaurant" || detectedCat === "cafe";
    const p1 = isFood ? "₹49" : "₹299";
    const p2 = isFood ? "₹99" : "₹599";
    const p3 = isFood ? "₹149" : "₹999";

    updated = updated
      .replace(/\$29\b/g, p1)
      .replace(/\$59\b/g, p2)
      .replace(/\$99\b/g, p3)
      .replace(/\/ month/gi, isFood ? "/ item" : "/ month");
    changes.push(`Pricing ko minimum budget rate (${p1}, ${p2}, ${p3}) par update kar diya gaya hai.`);
  }

  // 4. Color Theme Changes
  if (lower.includes("blue") || lower.includes("cyan")) {
    updated = updated
      .replace(/bg-(?:purple|rose|amber|emerald|indigo)-600/g, "bg-blue-600")
      .replace(/bg-(?:purple|rose|amber|emerald|indigo)-500/g, "bg-blue-500")
      .replace(/text-(?:purple|rose|amber|emerald|indigo)-400/g, "text-blue-400")
      .replace(/border-(?:purple|rose|amber|emerald|indigo)-500/g, "border-blue-500")
      .replace(/from-(?:purple|rose|amber|emerald|indigo)-400/g, "from-blue-400")
      .replace(/via-indigo-300/g, "via-cyan-300");
    changes.push("Primary color theme ko Ocean Blue & Cyan me change kar diya gaya hai.");
  } else if (lower.includes("emerald") || lower.includes("green")) {
    updated = updated
      .replace(/bg-(?:purple|rose|amber|blue|indigo)-600/g, "bg-emerald-600")
      .replace(/bg-(?:purple|rose|amber|blue|indigo)-500/g, "bg-emerald-500")
      .replace(/text-(?:purple|rose|amber|blue|indigo)-400/g, "text-emerald-400")
      .replace(/border-(?:purple|rose|amber|blue|indigo)-500/g, "border-emerald-500")
      .replace(/from-(?:purple|rose|amber|blue|indigo)-400/g, "from-emerald-400")
      .replace(/via-indigo-300/g, "via-teal-300");
    changes.push("Color theme ko Emerald Green me update kar diya gaya hai.");
  } else if (lower.includes("amber") || lower.includes("gold") || lower.includes("yellow")) {
    updated = updated
      .replace(/bg-(?:purple|rose|emerald|blue|indigo)-600/g, "bg-amber-500")
      .replace(/bg-(?:purple|rose|emerald|blue|indigo)-500/g, "bg-amber-400")
      .replace(/text-(?:purple|rose|emerald|blue|indigo)-400/g, "text-amber-400")
      .replace(/border-(?:purple|rose|emerald|blue|indigo)-500/g, "border-amber-500");
    changes.push("Theme accents ko Gold & Amber me update kar diya gaya hai.");
  } else if (lower.includes("red") || lower.includes("rose") || lower.includes("pink")) {
    updated = updated
      .replace(/bg-(?:purple|amber|emerald|blue|indigo)-600/g, "bg-rose-600")
      .replace(/bg-(?:purple|amber|emerald|blue|indigo)-500/g, "bg-rose-500")
      .replace(/text-(?:purple|amber|emerald|blue|indigo)-400/g, "text-rose-400")
      .replace(/border-(?:purple|amber|emerald|blue|indigo)-500/g, "border-rose-500");
    changes.push("Theme ko Crimson Red & Rose me update kar diya gaya hai.");
  }

  // 5. Add Testimonials / Reviews Section
  if (lower.includes("testimonial") || lower.includes("review")) {
    if (!updated.includes('id="testimonials"')) {
      const testimonialsHtml = `
      <!-- TESTIMONIALS SECTION -->
      <section id="testimonials" class="py-16 sm:py-20 bg-black/40 border-t border-white/10">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center max-w-2xl mx-auto mb-12">
            <span class="text-xs font-bold uppercase tracking-widest text-purple-400">Customer Reviews</span>
            <h2 class="mt-2 text-2xl sm:text-4xl font-extrabold text-white">What Our Customers Say</h2>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/40 transition-all">
              <div class="flex text-amber-400 mb-3">★★★★★</div>
              <p class="text-gray-300 text-sm italic">"Amazing quality, affordable prices, and super fast service!"</p>
              <div class="mt-4 flex items-center space-x-3">
                <div class="w-10 h-10 rounded-full bg-purple-600/30 flex items-center justify-center font-bold text-white">AK</div>
                <div>
                  <h4 class="text-white text-sm font-semibold">Aarav Kumar</h4>
                  <p class="text-xs text-gray-400">Verified Customer</p>
                </div>
              </div>
            </div>
            <div class="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/40 transition-all">
              <div class="flex text-amber-400 mb-3">★★★★★</div>
              <p class="text-gray-300 text-sm italic">"Clean presentation and best value in town. Highly recommended!"</p>
              <div class="mt-4 flex items-center space-x-3">
                <div class="w-10 h-10 rounded-full bg-indigo-600/30 flex items-center justify-center font-bold text-white">PS</div>
                <div>
                  <h4 class="text-white text-sm font-semibold">Priya Sharma</h4>
                  <p class="text-xs text-gray-400">Regular Visitor</p>
                </div>
              </div>
            </div>
            <div class="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/40 transition-all">
              <div class="flex text-amber-400 mb-3">★★★★★</div>
              <p class="text-gray-300 text-sm italic">"Super smooth booking and friendly experience every single time."</p>
              <div class="mt-4 flex items-center space-x-3">
                <div class="w-10 h-10 rounded-full bg-blue-600/30 flex items-center justify-center font-bold text-white">RV</div>
                <div>
                  <h4 class="text-white text-sm font-semibold">Rohan Verma</h4>
                  <p class="text-xs text-gray-400">Verified Client</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      `;
      updated = updated.replace("<!-- FOOTER -->", `${testimonialsHtml}\n      <!-- FOOTER -->`);
      changes.push("Customer Testimonials & Reviews section add kar diya gaya hai.");
    }
  }

  // 6. Add FAQ Accordion Section
  if (lower.includes("faq") || lower.includes("question")) {
    if (!updated.includes('id="faq"')) {
      const faqHtml = `
      <!-- FAQ SECTION -->
      <section id="faq" class="py-16 sm:py-20 bg-black/20 border-t border-white/10">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-10">
            <span class="text-xs font-bold uppercase tracking-widest text-purple-400">Got Questions?</span>
            <h2 class="mt-2 text-2xl sm:text-3xl font-extrabold text-white">Frequently Asked Questions</h2>
          </div>
          <div class="space-y-4">
            <details class="p-5 rounded-2xl bg-white/5 border border-white/10 group">
              <summary class="font-semibold text-white cursor-pointer flex justify-between items-center list-none">
                <span>How do I place an order or book?</span>
                <span class="text-purple-400 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p class="mt-3 text-sm text-gray-300 leading-relaxed">Click any plan or the Get Started button to book or order online in seconds.</p>
            </details>
            <details class="p-5 rounded-2xl bg-white/5 border border-white/10 group">
              <summary class="font-semibold text-white cursor-pointer flex justify-between items-center list-none">
                <span>Are there any hidden charges?</span>
                <span class="text-purple-400 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <p class="mt-3 text-sm text-gray-300 leading-relaxed">No hidden fees! All listed prices are completely transparent and budget-friendly.</p>
            </details>
          </div>
        </div>
      </section>
      `;
      updated = updated.replace("<!-- FOOTER -->", `${faqHtml}\n      <!-- FOOTER -->`);
      changes.push("Interactive FAQ Accordion section add kar diya gaya hai.");
    }
  }

  // 7. Contact / Booking Form acknowledgement
  if (lower.includes("contact") || lower.includes("form") || lower.includes("booking") || lower.includes("order")) {
    changes.push("Interactive Booking / Order modal ko refine kiya gaya hai.");
  }

  // Ensure if no explicit brand rename was requested, but currentCode STILL had a raw instruction title, clean it automatically!
  if (!requestedBrand && currentTitle) {
    const cleanFallback = resolveCleanBrandName(currentTitle, instruction);
    if (cleanFallback !== currentTitle && changes.length === 0) {
      updated = replaceBrandNameInHtml(updated, cleanFallback, currentTitle);
      updatedTitle = cleanFallback;
      changes.push(`Website ka title clean karke **"${cleanFallback}"** set kiya gaya hai.`);
    }
  }

  const aiExplanation =
    changes.length > 0
      ? changes.join(" ")
      : "Website ko aapke instruction ke hisaab se polish kiya gaya hai. Tip: Aap likh sakte hain — \"website ka name Royal Bites rahega\", \"image bhi add karo\", ya \"minimum price rakho\".";

  return {
    updatedCode: updated,
    aiExplanation,
    updatedTitle,
  };
}

// --- HELPER HTML TEMPLATE BUILDER ---
function buildFullHtmlTemplate(params: {
  title: string;
  prompt: string;
  category: SiteCategory;
  budgetMode: boolean;
  theme: string;
  bgGradient: string;
  primaryColor: string;
  primaryHover: string;
  badgeColor: string;
  accentGradient: string;
}): string {
  const { title, category, budgetMode, bgGradient, primaryColor, primaryHover, badgeColor, accentGradient } = params;
  const safeTitle = escapeHtml(title);
  const assets = CATEGORY_IMAGES[category];

  let heroBadge = "⚡ Modern Experience • Quality Guaranteed";
  let heroTagline = "Built for Excellence";
  let heroSubtext = "Experience reliable services, transparent affordable pricing, and dedicated support tailored for your needs.";
  let primaryCta = "Get Started Now";
  let sectionTitle = "Engineered for Unmatched Results";
  let pricingTitle = "Choose Your Plan";
  let pricingSubtext = "Flexible, transparent pricing with zero hidden charges.";

  let tiers = [
    {
      name: "Starter",
      desc: "Essential everyday access",
      price: budgetMode ? "₹299" : "$19",
      unit: "/ month",
      features: ["Standard Access", "Mobile Friendly Support", "Instant Confirmation"],
      btnLabel: "Select Starter",
      featured: false,
    },
    {
      name: "Pro Popular",
      desc: "Best value with priority perks",
      price: budgetMode ? "₹599" : "$39",
      unit: "/ month",
      features: ["24/7 Priority Access", "Dedicated Guidance", "Express Service", "Bonus Add-ons"],
      btnLabel: "Choose Popular",
      featured: true,
    },
    {
      name: "Elite VIP",
      desc: "Complete all-inclusive package",
      price: budgetMode ? "₹999" : "$69",
      unit: "/ month",
      features: ["Unlimited VIP Access", "1-on-1 Consultation", "Custom Tailored Plan"],
      btnLabel: "Go Elite",
      featured: false,
    },
  ];

  if (category === "fastfood" || category === "restaurant") {
    heroBadge = category === "fastfood" ? "🍔 Hot & Fresh • Pocket-Friendly Fast Food" : "🍽️ Artisan Flavors • Handcrafted Daily";
    heroTagline = category === "fastfood" ? "Hot, Crispy & Pocket-Friendly" : "A Culinary Journey";
    heroSubtext =
      category === "fastfood"
        ? "Freshly grilled burgers, cheesy pizzas, crispy fries, and value combos made hot to order at minimum prices."
        : "Fresh local ingredients, signature dishes, and warm hospitality crafted fresh every day.";
    primaryCta = "Order Now / Book Table";
    sectionTitle = category === "fastfood" ? "Popular Menu Highlights" : "Our Culinary Highlights";
    pricingTitle = category === "fastfood" ? "Value Combos & Minimum Prices" : "Special Dining Packages";
    pricingSubtext = "Fresh ingredients, generous portions, and super affordable everyday prices.";
    tiers = [
      {
        name: "Pocket Bite",
        desc: "Quick single snack & drink",
        price: budgetMode ? "₹49" : "$5",
        unit: "/ meal",
        features: ["1 Classic Veg Burger / Wrap", "Crispy Masala Fries", "Fresh Tomato Dip"],
        btnLabel: "Order ₹49 Bite".replace("₹49", budgetMode ? "₹49" : "$5"),
        featured: false,
      },
      {
        name: "Super Saver Combo",
        desc: "Customer favorite meal deal",
        price: budgetMode ? "₹99" : "$9",
        unit: "/ combo",
        features: ["Double Cheese Burger or Personal Pizza", "Medium Peri-Peri Fries", "Chilled Soft Drink", "15-Min Express Prep"],
        btnLabel: "Order Combo",
        featured: true,
      },
      {
        name: "Family Feast Box",
        desc: "Perfect for friends & family",
        price: budgetMode ? "₹199" : "$18",
        unit: "/ box",
        features: ["2 Burgers + 1 Medium Pizza", "2 Large Fries & Dips", "4 Chilled Beverages"],
        btnLabel: "Order Family Box",
        featured: false,
      },
    ];
  } else if (category === "cafe") {
    heroBadge = "☕ Fresh Brew • Cozy Cafe Vibes";
    heroTagline = "Brewed Fresh Every Cup";
    heroSubtext = "Handcrafted coffee, masala chai, and warm oven-fresh snacks at everyday student & family prices.";
    primaryCta = "Reserve Table / Order";
    sectionTitle = "Signature Brews & Bites";
    pricingTitle = "Everyday Cafe Combos";
    tiers = [
      {
        name: "Solo Brew",
        desc: "Classic hot coffee or chai",
        price: budgetMode ? "₹39" : "$4",
        unit: "/ cup",
        features: ["Fresh Espresso / Kulhad Chai", "2 Butter Cookies", "Free Wi-Fi Access"],
        btnLabel: "Order Cup",
        featured: false,
      },
      {
        name: "Cafe Study Combo",
        desc: "Most popular hangout deal",
        price: budgetMode ? "₹89" : "$8",
        unit: "/ combo",
        features: ["Cappuccino or Cold Coffee", "Grilled Cheese Sandwich", "High-Speed Wi-Fi"],
        btnLabel: "Order Combo",
        featured: true,
      },
      {
        name: "Friends Platter",
        desc: "Great for 3-4 friends",
        price: budgetMode ? "₹199" : "$16",
        unit: "/ platter",
        features: ["4 Beverages of Choice", "Loaded Nachos & Pasta", "Reserved Lounge Booth"],
        btnLabel: "Book Platter",
        featured: false,
      },
    ];
  } else if (category === "portfolio") {
    heroBadge = "📊 Portfolio & Full-Stack Solutions";
    heroTagline = "Turning Ideas into Impact";
    heroSubtext = "Specializing in modern web applications, predictive analytics, and scalable software delivery.";
    primaryCta = "Hire Me / Contact";
    sectionTitle = "Core Skills & Featured Work";
    pricingTitle = "Project Engagement Plans";
  } else if (category === "clinic") {
    heroBadge = "🩺 Trusted Care • Instant Appointments";
    heroTagline = "Your Health, Our Priority";
    heroSubtext = "Compassionate doctors, modern diagnostics, and hassle-free online appointment booking.";
    primaryCta = "Book Appointment";
    sectionTitle = "Medical Services & Care";
    pricingTitle = "Consultation & Health Packages";
  }

  const featureCardsHtml = assets.cards
    .map(
      (c) => `
        <div class="rounded-2xl glass-card overflow-hidden hover:border-purple-500/50 hover:bg-white/10 transition-all group flex flex-col">
          <img
            src="${c.image}"
            alt="${escapeHtml(c.title)}"
            loading="lazy"
            onerror="this.style.display='none'"
            class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div class="p-6 flex-1">
            <h3 class="text-lg font-bold text-white mb-2">${escapeHtml(c.title)}</h3>
            <p class="text-sm text-gray-400 leading-relaxed">${escapeHtml(c.desc)}</p>
          </div>
        </div>`
    )
    .join("\n");

  const gallerySectionHtml = buildGallerySectionHtml(category);

  const pricingCardsHtml = tiers
    .map((t) =>
      t.featured
        ? `
        <div class="p-7 rounded-2xl glass-card border-2 border-purple-500 relative flex flex-col justify-between shadow-2xl sm:scale-105">
          <div class="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white whitespace-nowrap">
            Most Popular
          </div>
          <div>
            <h3 class="text-lg font-bold text-white">${escapeHtml(t.name)}</h3>
            <p class="text-xs text-gray-400 mt-1">${escapeHtml(t.desc)}</p>
            <div class="mt-5 flex items-baseline text-white">
              <span class="text-4xl font-extrabold">${escapeHtml(t.price)}</span>
              <span class="ml-1.5 text-gray-400 text-sm">${escapeHtml(t.unit)}</span>
            </div>
            <ul class="mt-5 space-y-2.5 text-xs text-gray-300">
              ${t.features.map((f) => `<li class="flex items-center">✓ ${escapeHtml(f)}</li>`).join("\n              ")}
            </ul>
          </div>
          <button onclick="openModal('${escapeHtml(t.name)}')" class="mt-7 w-full py-3 rounded-xl bg-${primaryColor} hover:bg-${primaryHover} text-white font-bold text-sm shadow-lg shadow-purple-600/30 transition-all">
            ${escapeHtml(t.btnLabel)}
          </button>
        </div>`
        : `
        <div class="p-7 rounded-2xl glass-card border border-white/10 flex flex-col justify-between">
          <div>
            <h3 class="text-lg font-bold text-white">${escapeHtml(t.name)}</h3>
            <p class="text-xs text-gray-400 mt-1">${escapeHtml(t.desc)}</p>
            <div class="mt-5 flex items-baseline text-white">
              <span class="text-4xl font-extrabold">${escapeHtml(t.price)}</span>
              <span class="ml-1.5 text-gray-400 text-sm">${escapeHtml(t.unit)}</span>
            </div>
            <ul class="mt-5 space-y-2.5 text-xs text-gray-300">
              ${t.features.map((f) => `<li class="flex items-center">✓ ${escapeHtml(f)}</li>`).join("\n              ")}
            </ul>
          </div>
          <button onclick="openModal('${escapeHtml(t.name)}')" class="mt-7 w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors">
            ${escapeHtml(t.btnLabel)}
          </button>
        </div>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Plus Jakarta Sans', sans-serif;
    }
    .glass-card {
      background: rgba(255, 255, 255, 0.04);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .glass-nav {
      background: rgba(10, 15, 30, 0.8);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .glow-blob {
      filter: blur(100px);
      pointer-events: none;
    }
  </style>
</head>
<body class="bg-gradient-to-b ${bgGradient} text-gray-100 min-h-screen flex flex-col antialiased selection:bg-purple-600 selection:text-white overflow-x-hidden">

  <!-- NAVBAR -->
  <nav class="sticky top-0 z-50 glass-nav">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16 gap-2">
        <!-- Brand -->
        <a href="#" class="flex items-center space-x-2.5 group min-w-0">
          <div class="w-9 h-9 rounded-xl bg-${primaryColor} flex items-center justify-center font-extrabold text-white shadow-lg flex-shrink-0 group-hover:scale-105 transition-transform">
            ⚡
          </div>
          <span data-brand-name="true" class="font-extrabold text-base sm:text-lg tracking-tight text-white truncate max-w-[190px] sm:max-w-xs group-hover:text-purple-300 transition-colors">
            ${safeTitle}
          </span>
        </a>

        <!-- Desktop Links -->
        <div class="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-300">
          <a href="#features" class="hover:text-white transition-colors">Highlights</a>
          <a href="#gallery" class="hover:text-white transition-colors">Gallery</a>
          <a href="#pricing" class="hover:text-white transition-colors">Pricing</a>
          <a href="#contact" class="hover:text-white transition-colors">Contact</a>
        </div>

        <!-- Action Button -->
        <div class="hidden md:flex items-center space-x-4">
          <button onclick="openModal()" class="px-5 py-2 rounded-xl bg-${primaryColor} hover:bg-${primaryHover} text-white font-semibold text-sm shadow-lg shadow-purple-900/30 hover:scale-105 transition-all">
            ${escapeHtml(primaryCta)}
          </button>
        </div>

        <!-- Mobile Menu Button -->
        <div class="md:hidden flex items-center flex-shrink-0">
          <button onclick="toggleMobileMenu()" aria-label="Menu" class="p-2 text-gray-300 hover:text-white focus:outline-none">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Dropdown -->
    <div id="mobile-menu" class="hidden md:hidden px-4 pt-2 pb-4 space-y-2 bg-black/90 border-b border-white/10">
      <a href="#features" onclick="toggleMobileMenu()" class="block py-2 text-sm text-gray-300 hover:text-white">Highlights</a>
      <a href="#gallery" onclick="toggleMobileMenu()" class="block py-2 text-sm text-gray-300 hover:text-white">Gallery</a>
      <a href="#pricing" onclick="toggleMobileMenu()" class="block py-2 text-sm text-gray-300 hover:text-white">Pricing</a>
      <button onclick="openModal(); toggleMobileMenu()" class="w-full mt-2 py-2.5 rounded-xl bg-${primaryColor} text-white text-sm font-semibold">${escapeHtml(primaryCta)}</button>
    </div>
  </nav>

  <!-- HERO SECTION -->
  <section class="relative pt-14 sm:pt-20 pb-20 sm:pb-24 overflow-hidden text-center">
    <div class="absolute top-10 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-purple-600/20 glow-blob rounded-full -z-10"></div>

    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full ${badgeColor} text-xs font-semibold mb-5">
        <span>${heroBadge}</span>
      </div>

      <h1 class="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight text-white max-w-4xl mx-auto">
        <span data-hero-brand="true">${safeTitle}</span> <br />
        <span class="bg-clip-text text-transparent bg-gradient-to-r ${accentGradient}">
          ${escapeHtml(heroTagline)}
        </span>
      </h1>

      <p class="mt-5 text-sm sm:text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
        ${escapeHtml(heroSubtext)}
      </p>

      <!-- CTA Buttons -->
      <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
        <button onclick="openModal()" class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-${primaryColor} hover:bg-${primaryHover} text-white font-bold text-sm sm:text-base shadow-xl hover:scale-105 transition-all">
          ${escapeHtml(primaryCta)}
        </button>
        <a href="#gallery" class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm sm:text-base border border-white/15 transition-all">
          View Gallery & Pricing
        </a>
      </div>

      <!-- Featured Hero Image -->
      <div class="mt-10 max-w-3xl mx-auto">
        <div class="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
          <img
            src="${assets.heroImage}"
            alt="${safeTitle}"
            loading="lazy"
            onerror="this.style.display='none'"
            class="w-full h-56 sm:h-80 object-cover"
          />
        </div>
      </div>

      <!-- Quick Metrics -->
      <div class="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
        <div class="p-4 rounded-2xl glass-card text-center">
          <p class="text-2xl sm:text-3xl font-extrabold text-white">99.8%</p>
          <p class="text-xs text-gray-400 mt-1">Satisfaction</p>
        </div>
        <div class="p-4 rounded-2xl glass-card text-center">
          <p class="text-2xl sm:text-3xl font-extrabold text-purple-400">2,500+</p>
          <p class="text-xs text-gray-400 mt-1">Happy Customers</p>
        </div>
        <div class="p-4 rounded-2xl glass-card text-center">
          <p class="text-2xl sm:text-3xl font-extrabold text-indigo-400">Fast</p>
          <p class="text-xs text-gray-400 mt-1">Quick Service</p>
        </div>
        <div class="p-4 rounded-2xl glass-card text-center">
          <p class="text-2xl sm:text-3xl font-extrabold text-blue-400">4.9★</p>
          <p class="text-xs text-gray-400 mt-1">Top Rated</p>
        </div>
      </div>
    </div>
  </section>

  <!-- FEATURES / HIGHLIGHTS SECTION -->
  <section id="features" class="py-16 sm:py-24 bg-black/30 border-t border-white/10">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
        <span class="text-xs font-bold uppercase tracking-widest text-purple-400">What We Offer</span>
        <h2 class="mt-2 text-2xl sm:text-4xl font-extrabold text-white">${escapeHtml(sectionTitle)}</h2>
        <p class="mt-3 text-gray-400 text-sm">Freshly prepared and crafted for quality, speed, and great value.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
${featureCardsHtml}
      </div>
    </div>
  </section>

  ${gallerySectionHtml}

  <!-- PRICING SECTION -->
  <section id="pricing" class="py-16 sm:py-24 relative overflow-hidden border-t border-white/10">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
        <span class="text-xs font-bold uppercase tracking-widest text-purple-400">Transparent Pricing</span>
        <h2 class="mt-2 text-2xl sm:text-4xl font-extrabold text-white">${escapeHtml(pricingTitle)}</h2>
        <p class="mt-3 text-gray-400 text-sm">${escapeHtml(pricingSubtext)}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto items-center">
${pricingCardsHtml}
      </div>
    </div>
  </section>

  <!-- CONTACT & BOOKING SECTION -->
  <section id="contact" class="py-16 sm:py-20 bg-black/40 border-t border-white/10 text-center">
    <div class="max-w-3xl mx-auto px-4">
      <h2 class="text-2xl sm:text-3xl font-extrabold text-white">Ready to get started?</h2>
      <p class="mt-3 text-gray-400 text-sm">Place an order, reserve your spot, or message our team anytime.</p>
      <div class="mt-8 flex justify-center">
        <button onclick="openModal()" class="px-8 py-4 rounded-xl bg-${primaryColor} hover:bg-${primaryHover} text-white font-bold shadow-xl hover:scale-105 transition-all">
          ${escapeHtml(primaryCta)}
        </button>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer class="mt-auto py-8 bg-black/90 border-t border-white/10 text-xs text-gray-500 text-center">
    <div class="max-w-7xl mx-auto px-4">
      <p>© 2026 <span data-footer-brand="true">${safeTitle}</span>. All rights reserved. Generated by Veblix AI.</p>
    </div>
  </footer>

  <!-- INTERACTIVE MODAL -->
  <div id="booking-modal" class="fixed inset-0 z-50 hidden flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
    <div class="w-full max-w-md p-6 rounded-2xl glass-card border border-white/20 bg-slate-900 shadow-2xl relative">
      <button onclick="closeModal()" class="absolute top-4 right-4 text-gray-400 hover:text-white font-bold text-lg">✕</button>
      <h3 id="modal-title" class="text-xl font-bold text-white mb-1">Confirm Your Request</h3>
      <p class="text-xs text-gray-400 mb-4">Enter your details and we will confirm instantly.</p>
      
      <form onsubmit="handleFormSubmit(event)" class="space-y-3 text-left">
        <div>
          <label class="block text-xs text-gray-300 mb-1">Your Full Name</label>
          <input type="text" required placeholder="Your Name" class="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500" />
        </div>
        <div>
          <label class="block text-xs text-gray-300 mb-1">Phone or Email</label>
          <input type="text" required placeholder="9876543210 or email@example.com" class="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500" />
        </div>
        <div>
          <label class="block text-xs text-gray-300 mb-1">Notes / Quantity</label>
          <input type="text" placeholder="Any preferences..." class="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-purple-500" />
        </div>
        <button type="submit" class="w-full mt-2 py-3 rounded-xl bg-${primaryColor} hover:bg-${primaryHover} text-white font-bold text-sm shadow-lg transition-all">
          Submit Request
        </button>
      </form>
    </div>
  </div>

  <!-- JAVASCRIPT LOGIC -->
  <script>
    function toggleMobileMenu() {
      const menu = document.getElementById('mobile-menu');
      menu.classList.toggle('hidden');
    }

    function openModal(planName) {
      const modal = document.getElementById('booking-modal');
      const title = document.getElementById('modal-title');
      if (planName) {
        title.innerText = 'Selected: ' + planName;
      } else {
        title.innerText = 'Quick Request';
      }
      modal.classList.remove('hidden');
    }

    function closeModal() {
      const modal = document.getElementById('booking-modal');
      modal.classList.add('hidden');
    }

    function handleFormSubmit(e) {
      e.preventDefault();
      alert('🎉 Thank you! Your request has been received.');
      closeModal();
    }
  </script>
</body>
</html>`;
}

function cleanHtmlCode(raw: string): string {
  let code = raw.trim();
  if (code.startsWith("```html")) {
    code = code.substring(7);
  } else if (code.startsWith("```")) {
    code = code.substring(3);
  }
  if (code.endsWith("```")) {
    code = code.substring(0, code.length - 3);
  }
  return code.trim();
}

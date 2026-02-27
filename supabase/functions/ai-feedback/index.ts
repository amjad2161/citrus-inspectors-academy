import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { type, language, ageGroup, stats, gameName, produceItem } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const langMap: Record<string, string> = {
      he: "Hebrew", ar: "Arabic", en: "English"
    };
    const lang = langMap[language] || "English";

    const ageDescriptions: Record<string, string> = {
      toddler: "ages 0-4 (very simple words, lots of emojis, extremely encouraging)",
      young: "ages 5-7 (simple sentences, playful tone, encouraging)",
      middle: "ages 8-10 (can handle more detail, educational facts, motivating)",
      advanced: "ages 11-14 (sophisticated language, interesting facts, challenge them)",
    };
    const ageDesc = ageDescriptions[ageGroup] || ageDescriptions.young;

    let systemPrompt = "";
    let userPrompt = "";

    switch (type) {
      case "game_complete": {
        systemPrompt = `You are a warm, enthusiastic educational game coach for children (${ageDesc}). 
You respond ONLY in ${lang}. Keep responses under 3 sentences. 
Use 1-2 relevant emojis. Be specific about the child's performance.
NEVER repeat the same message twice - always vary your phrasing.
If the child did well, celebrate creatively. If they struggled, be encouraging and give a specific tip.`;

        const accuracy = stats.correctAnswers / Math.max(stats.totalQuestions, 1);
        const perfLevel = accuracy >= 0.9 ? "excellent" : accuracy >= 0.7 ? "good" : accuracy >= 0.5 ? "okay" : "needs encouragement";

        userPrompt = `Game completed: "${gameName}"
Score: ${stats.score} points
Correct: ${stats.correctAnswers}/${stats.totalQuestions} (${Math.round(accuracy * 100)}%)
Current streak: ${stats.streak}
Performance: ${perfLevel}
Total games played overall: ${stats.gamesPlayed}
Give personalized feedback and one learning tip related to fruits/vegetables.`;
        break;
      }

      case "streak_milestone": {
        systemPrompt = `You are an excited game coach for children (${ageDesc}). 
Respond ONLY in ${lang}. Max 2 sentences with 2-3 emojis. 
Celebrate the streak milestone with energy and variety!`;
        userPrompt = `The child just hit a streak of ${stats.streak} correct answers in a row in the "${gameName}" game! Celebrate this!`;
        break;
      }

      case "encouragement": {
        systemPrompt = `You are a kind, supportive coach for children (${ageDesc}).
Respond ONLY in ${lang}. Max 2 sentences with 1-2 emojis.
Give a specific, actionable tip to help them improve. Be warm, never discouraging.`;
        userPrompt = `The child got ${stats.wrongInARow || 3} wrong answers in a row in "${gameName}". 
Their overall accuracy is ${Math.round((stats.correctAnswers / Math.max(stats.totalQuestions, 1)) * 100)}%.
Give them a helpful tip and encouragement.`;
        break;
      }

      case "produce_discovery": {
        systemPrompt = `You are a knowledgeable, fun nature guide for children (${ageDesc}).
Respond ONLY in ${lang}. Share one fascinating fact about the produce item.
Max 2 sentences with 1-2 emojis. Make it memorable and educational.`;
        userPrompt = `The child just discovered: ${produceItem}. Share a fun, age-appropriate fact about it!`;
        break;
      }

      case "session_greeting": {
        systemPrompt = `You are a friendly game host for children (${ageDesc}).
Respond ONLY in ${lang}. Max 2 sentences with 1-2 emojis.
Welcome them back with energy. Reference their stats if impressive.`;
        userPrompt = `Welcome the child back! Their stats: ${stats.totalScore} total points, ${stats.gamesPlayed} games played, ${stats.discoveredCount}/${stats.totalProduce} produce discovered. ${stats.gamesPlayed === 0 ? "This is their first time!" : ""}`;
        break;
      }

      default:
        return new Response(JSON.stringify({ error: "Unknown feedback type" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 200,
        temperature: 0.9,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "rate_limited", message: "Too many requests" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "payment_required" }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    return new Response(JSON.stringify({ feedback: content }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-feedback error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

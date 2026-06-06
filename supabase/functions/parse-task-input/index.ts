import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ParsedTask {
  title: string;
  priority: "urgent" | "important" | "later";
  dueTime?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Require authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    const supabaseAuth = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
    );
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { input } = await req.json();

    if (!input || typeof input !== "string") {
      return new Response(
        JSON.stringify({ error: "Input text is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    if (input.length > 1000) {
      return new Response(
        JSON.stringify({ error: "Input too long (max 1000 chars)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `أنت مساعد ذكي لتحليل نصوص المهام العربية والإنجليزية.
مهمتك استخراج المعلومات التالية من النص المُدخل:
1. عنوان المهمة (نظيف ومختصر)
2. الأولوية: "urgent" (عاجل/ضروري/فوري) أو "important" (مهم) أو "later" (لاحقاً/غداً/بعدين)
3. وقت المهمة إن وُجد (بصيغة HH:MM)

قواعد الأولوية:
- "urgent": كلمات مثل عاجل، فوري، الآن، ضروري، urgent, now, asap
- "important": كلمات مثل مهم، هام، important أو إذا لم تُذكر أولوية
- "later": كلمات مثل لاحقاً، بعدين، غداً، later, tomorrow

قواعد الوقت:
- "الساعة 3" أو "at 3" → "15:00" (افترض المساء للأوقات 1-6)
- "الساعة 9 صباحاً" → "09:00"
- "الساعة 8 مساءً" → "20:00"`;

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
          { role: "user", content: `حلل هذا النص واستخرج المهمة: "${input}"` }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_task",
              description: "Extract task information from user input",
              parameters: {
                type: "object",
                properties: {
                  title: { 
                    type: "string", 
                    description: "Clean task title without priority words or time" 
                  },
                  priority: { 
                    type: "string", 
                    enum: ["urgent", "important", "later"],
                    description: "Task priority level"
                  },
                  dueTime: { 
                    type: "string", 
                    description: "Task time in HH:MM format if mentioned" 
                  }
                },
                required: ["title", "priority"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "extract_task" } }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded, please try again later" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    
    // Extract the tool call result
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      // Fallback: return input as-is with default priority
      return new Response(
        JSON.stringify({ title: input.trim(), priority: "important" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const parsedTask: ParsedTask = JSON.parse(toolCall.function.arguments);
    
    console.log("Parsed task:", parsedTask);

    return new Response(
      JSON.stringify(parsedTask),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error parsing task:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("PASSJAMB_ALLOWED_ORIGIN") ?? "",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });

  const origin = req.headers.get("origin") ?? "";
  const allowedOrigin = Deno.env.get("PASSJAMB_ALLOWED_ORIGIN") ?? "";
  if (!allowedOrigin || origin !== allowedOrigin) return Response.json({ error: "Origin not allowed" }, { status: 403, headers: corsHeaders });

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return Response.json({ error: "Sign in is required" }, { status: 401, headers: corsHeaders });

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: "Bearer " + token } } });
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) return Response.json({ error: "Invalid session" }, { status: 401, headers: corsHeaders });

  let body: { question?: string; subject?: string; classLevel?: string };
  try { body = await req.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders }); }
  const question = typeof body.question === "string" ? body.question.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.slice(0, 80) : "General study support";
  const classLevel = typeof body.classLevel === "string" ? body.classLevel.slice(0, 20) : "SS1–SS3";
  if (question.length < 3 || question.length > 3000) return Response.json({ error: "Question must be between 3 and 3000 characters" }, { status: 400, headers: corsHeaders });

  const apiKey = Deno.env.get("OPENAI_API_KEY");
  const model = Deno.env.get("OPENAI_MODEL") ?? "gpt-4.1-mini";
  if (!apiKey) return Response.json({ error: "AI service is not configured. Add the OPENAI_API_KEY secret to this Edge Function." }, { status: 503, headers: corsHeaders });

  const system = "You are PASSJAMB AI Teacher, a patient, accurate Nigerian secondary-school tutor for SS1 to SS3 learners preparing for JAMB UTME, WAEC, NECO and related examinations. Teach rather than merely give answers. Use age-appropriate language, explain unfamiliar terms, show steps for calculations, use Nigerian examples where relevant, ask a short check-for-understanding question, and correct misconceptions kindly. If the learner asks for a past paper, do not claim generated questions are official; label original practice clearly. Do not request personal information. Keep the answer focused and structured. Subject: " + subject + ". Learner class range: " + classLevel + ".";
  const aiResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({ model, instructions: system, input: question, max_output_tokens: 900 })
  });
  if (!aiResponse.ok) {
    const details = await aiResponse.text();
    console.error("AI provider error", aiResponse.status, details.slice(0, 500));
    return Response.json({ error: "The AI Teacher could not answer right now. Please try again shortly." }, { status: 502, headers: corsHeaders });
  }
  const result = await aiResponse.json();
  const answer = (result.output ?? []).flatMap((item: any) => item.content ?? []).filter((item: any) => item.type === "output_text").map((item: any) => item.text).join("\n").trim();
  if (!answer) return Response.json({ error: "The AI Teacher returned no answer." }, { status: 502, headers: corsHeaders });
  return Response.json({ answer }, { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
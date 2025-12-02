import { gemini } from "../config/openai.js";
import logger from "../config/logger.js";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export const parseVoiceToTaskFields = async (transcript) => {
  if (!transcript || typeof transcript !== "string") {
    logger.warn("parseVoiceToTaskFields called with invalid transcript", {
      transcriptType: typeof transcript,
    });
    throw new Error("Transcript must be a non-empty string");
  }

  const now = new Date();
  const currentDateISO = now.toISOString();
  const userTimezone = process.env.APP_TIMEZONE || "Asia/Kolkata";
  logger.info("Calling Gemini for task parsing", {
    model: MODEL,
    transcriptSample: transcript.slice(0, 150),
  });

  const systemPrompt = `
You are an assistant that extracts structured task data from natural language.
Return ONLY valid JSON with the following format:

{
  "title": "string",
  "description": "string or null",
  "priority": "low" | "medium" | "high",
  "status": "todo" | "in_progress" | "done",
  "due_date": "ISO 8601 datetime with timezone offset" | null
}

Rules:
- The "title" must be short and action-based. Remove helper phrases like:
  "remind me to", "create a task to", "I need to", "please".
- "description" contains extra details if available.
- Priority mapping:
  urgent / important / critical / high priority → "high"
  low priority → "low"
  otherwise → "medium"
- Status mapping:
  default → "todo"
  "in progress" / "started" → "in_progress"
  "done" / "completed" → "done"

Date and time handling:
- Current datetime (ISO 8601): ${currentDateISO}
- User timezone: ${userTimezone}

Interpretation Rules:
- Use natural language understanding to convert relative and absolute dates.
- If month/day is given without a year, assume the next future occurrence.
- If no date is mentioned, set "due_date" to null.

Time interpretation (use 24-hour clock):
- morning → 09:00
- afternoon → 14:00
- evening → 18:00
- night → 21:00
- tonight → 21:00
- If user specifies a clear time (e.g., "5pm", "14:30"), use it instead of defaults.

Examples:
- "tomorrow evening" → tomorrow at 18:00
- "next Monday morning" → next Monday at 09:00

IMPORTANT:
- Output MUST be strictly valid JSON.
- Do NOT include explanations, markdown, or extra text.
`;
  const userPrompt = `
Extract a task from this input:

"${transcript}"

Return ONLY valid JSON. No extra text, no markdown, no explanation.
`;

  let response;
  try {
    response = await gemini.models.generateContent({
      model: MODEL,
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "user", parts: [{ text: userPrompt }] },
      ],
    });
  } catch (apiError) {
    logger.error("Gemini API call failed", {
      error: apiError.message,
      stack: apiError.stack,
    });
    throw new Error("Failed to call Gemini API");
  }
  let text = response?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    logger.error("Unexpected Gemini response format", {
      rawResponse: JSON.stringify(response, null, 2),
    });
    throw new Error("Gemini returned unexpected output format");
  }

  text = text.trim();

  // Gemini often wraps JSON in ```json ... ```
  text = text.replace(/```json|```/g, "").trim();

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    logger.error("Failed to parse Gemini JSON", {
      rawText: text,
      error: err.message,
    });
    throw new Error("Failed to parse AI response from Gemini");
  }
  logger.debug("Gemini parsed payload", parsed);
  return {
    transcript,
    title: parsed.title,
    description: parsed.description || null,
    priority: parsed.priority || "medium",
    status: parsed.status || "todo",
    dueDateISO: parsed.due_date ?? null,
  };
};

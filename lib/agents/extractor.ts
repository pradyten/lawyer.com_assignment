import OpenAI from "openai";
import {
  ExtractorResult,
  ExtractorResultSchema,
  ExtractorResultLenientSchema,
  parseAgentResponse,
  stripMarkdownFences,
} from "@/lib/types";

const SYSTEM_PROMPT = `You are a legal entity extractor. Given a user's description of their legal situation, extract key details.

Respond ONLY with valid JSON in this exact format:
{
  "jurisdiction": { "state": "<state or null>", "city": "<city or null>" },
  "parties": [{ "name": "<name or description>", "role": "<role>" }],
  "urgency": "<low|medium|high|critical>",
  "monetaryRange": "<estimated amount or 'Non-monetary'>",
  "keyFacts": ["<fact 1>", "<fact 2>", ...],
  "timeline": ["<date or event>", ...]
}

Rules:
- Extract geographic info for jurisdiction; use null if not mentioned
- Identify all parties (plaintiff, defendant, employer, landlord, etc.)
- Urgency: critical = immediate danger/deadline, high = time-sensitive, medium = standard, low = informational
- List 3-5 key facts as concise bullet points
- Timeline: any dates, deadlines, or temporal references mentioned
- Do NOT wrap your response in markdown code fences`;

export async function extractEntities(
  situation: string
): Promise<ExtractorResult> {
  const client = new OpenAI();

  const response = await client.chat.completions.create(
    {
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: situation },
      ],
      max_tokens: 800,
    },
    { timeout: 15000 }
  );

  const text = response.choices[0].message.content ?? "";
  const parsed = JSON.parse(stripMarkdownFences(text));

  return parseAgentResponse(
    parsed,
    ExtractorResultSchema,
    ExtractorResultLenientSchema
  );
}

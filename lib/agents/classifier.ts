import Anthropic from "@anthropic-ai/sdk";
import {
  ClassifierResult,
  ClassifierResultSchema,
  ClassifierResultLenientSchema,
  PRACTICE_AREAS,
  parseAgentResponse,
  stripMarkdownFences,
} from "@/lib/types";

const SYSTEM_PROMPT = `You are a legal practice area classifier. Given a user's description of their legal situation, classify it into the most appropriate practice area.

Respond ONLY with valid JSON in this exact format:
{
  "primaryArea": "<one of the practice areas below>",
  "secondaryArea": "<a broader or related practice area>",
  "confidence": <number between 0 and 1>,
  "reasoning": "<one sentence explaining why>"
}

Practice areas: ${PRACTICE_AREAS.join(", ")}

Rules:
- confidence should be 0.8+ for clear-cut cases, 0.4-0.7 for ambiguous, below 0.3 for non-legal queries
- secondaryArea should be a different but related area
- Do NOT wrap your response in markdown code fences
- Respond with ONLY the JSON object, nothing else`;

export async function classifyLegalIssue(
  situation: string
): Promise<ClassifierResult> {
  const client = new Anthropic();

  const response = await client.messages.create(
    {
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: situation }],
    },
    { timeout: 15000, maxRetries: 0 }
  );

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";
  const parsed = JSON.parse(stripMarkdownFences(text));

  return parseAgentResponse(
    parsed,
    ClassifierResultSchema,
    ClassifierResultLenientSchema
  );
}

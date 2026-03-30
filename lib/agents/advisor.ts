import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  AdvisorResult,
  AdvisorResultSchema,
  AdvisorResultLenientSchema,
  parseAgentResponse,
  stripMarkdownFences,
} from "@/lib/types";

const SYSTEM_INSTRUCTION = `You are a legal guidance advisor. Given a user's description of their legal situation, provide helpful guidance.

Respond ONLY with valid JSON in this exact format:
{
  "summary": "<2-3 sentence plain-English explanation of the legal situation>",
  "questionsForLawyer": ["<question 1>", "<question 2>", ...],
  "documentsToGather": ["<document 1>", "<document 2>", ...]
}

Rules:
- Summary should be in plain English, not legalese
- Provide 4-5 important questions to ask a lawyer during a first consultation
- List 3-5 documents or things to bring to the consultation
- Be practical and actionable
- Do NOT wrap your response in markdown code fences`;

export async function generateGuidance(
  situation: string
): Promise<AdvisorResult> {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY ?? "");
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      maxOutputTokens: 800,
    },
    systemInstruction: SYSTEM_INSTRUCTION,
  });

  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("Gemini timeout after 15s")), 15000)
  );

  const apiPromise = model.generateContent(situation);
  const response = await Promise.race([apiPromise, timeoutPromise]);
  const text = response.response.text();
  const parsed = JSON.parse(stripMarkdownFences(text));

  return parseAgentResponse(
    parsed,
    AdvisorResultSchema,
    AdvisorResultLenientSchema
  );
}

import { z } from "zod";

// ─── Practice Areas ──────────────────────────────────────────────
export const PRACTICE_AREAS = [
  "Personal Injury",
  "Family Law",
  "Criminal Defense",
  "Immigration",
  "Landlord-Tenant / Real Estate",
  "Employment / Labor Law",
  "Business / Corporate",
  "Bankruptcy / Debt",
  "Estate Planning / Probate",
  "Intellectual Property",
  "Tax Law",
  "Consumer Protection",
  "Medical Malpractice",
  "Civil Rights",
  "Environmental Law",
  "Insurance",
  "Workers Compensation",
  "Social Security / Disability",
  "Traffic / DUI",
  "Contract Disputes",
] as const;

export type PracticeArea = (typeof PRACTICE_AREAS)[number];

// ─── Agent 1: Classifier ────────────────────────────────────────
export const ClassifierResultSchema = z.object({
  primaryArea: z.string(),
  secondaryArea: z.string(),
  confidence: z.number().min(0).max(1),
  reasoning: z.string(),
});

export const ClassifierResultLenientSchema = z.object({
  primaryArea: z.string(),
  secondaryArea: z.string().optional().default("General Practice"),
  confidence: z.number().min(0).max(1).optional().default(0.5),
  reasoning: z.string().optional().default(""),
});

export type ClassifierResult = z.infer<typeof ClassifierResultSchema>;

// ─── Agent 2: Extractor ─────────────────────────────────────────
const PartySchema = z.object({
  name: z.string(),
  role: z.string(),
});

export const ExtractorResultSchema = z.object({
  jurisdiction: z.object({
    state: z.string().nullable(),
    city: z.string().nullable(),
  }),
  parties: z.array(PartySchema),
  urgency: z.enum(["low", "medium", "high", "critical"]),
  monetaryRange: z.string(),
  keyFacts: z.array(z.string()),
  timeline: z.array(z.string()),
});

export const ExtractorResultLenientSchema = z.object({
  jurisdiction: z
    .object({
      state: z.string().nullable().optional().default(null),
      city: z.string().nullable().optional().default(null),
    })
    .optional()
    .default({ state: null, city: null }),
  parties: z.array(PartySchema).optional().default([]),
  urgency: z
    .enum(["low", "medium", "high", "critical"])
    .optional()
    .default("medium"),
  monetaryRange: z.string().optional().default("Unknown"),
  keyFacts: z.array(z.string()).optional().default([]),
  timeline: z.array(z.string()).optional().default([]),
});

export type ExtractorResult = z.infer<typeof ExtractorResultSchema>;

// ─── Agent 3: Advisor ───────────────────────────────────────────
export const AdvisorResultSchema = z.object({
  summary: z.string(),
  questionsForLawyer: z.array(z.string()),
  documentsToGather: z.array(z.string()),
});

export const AdvisorResultLenientSchema = z.object({
  summary: z.string().optional().default(""),
  questionsForLawyer: z.array(z.string()).optional().default([]),
  documentsToGather: z.array(z.string()).optional().default([]),
});

export type AdvisorResult = z.infer<typeof AdvisorResultSchema>;

// ─── Parse helper: strict → lenient → throw ─────────────────────
export function parseAgentResponse<T>(
  data: unknown,
  strictSchema: z.ZodSchema<T>,
  lenientSchema: z.ZodSchema<T>
): T {
  const strict = strictSchema.safeParse(data);
  if (strict.success) return strict.data;

  const lenient = lenientSchema.safeParse(data);
  if (lenient.success) return lenient.data;

  throw new Error(
    `Failed to parse agent response: ${strict.error.message}`
  );
}

// ─── SSE Event Types ────────────────────────────────────────────
export type AgentName = "classifier" | "extractor" | "advisor";

export interface AgentResultEvent {
  type: "agent-result";
  agent: AgentName;
  success: boolean;
  data?: ClassifierResult | ExtractorResult | AdvisorResult;
  error?: string;
  duration: number;
}

export interface CompleteEvent {
  type: "complete";
  totalDuration: number;
  ensembleConfidence: number;
  agentsSucceeded: number;
  agentsFailed: number;
}

export type SSEEvent = AgentResultEvent | CompleteEvent;

// ─── App State Types ────────────────────────────────────────────
export type AppView = "input" | "processing" | "results" | "error";

export type AgentStatus = "idle" | "processing" | "success" | "error";

export interface AgentState {
  status: AgentStatus;
  duration?: number;
  error?: string;
}

export interface AnalysisState {
  classifier: {
    state: AgentState;
    result?: ClassifierResult;
  };
  extractor: {
    state: AgentState;
    result?: ExtractorResult;
  };
  advisor: {
    state: AgentState;
    result?: AdvisorResult;
  };
  totalDuration?: number;
  ensembleConfidence?: number;
}

export function createInitialAnalysisState(): AnalysisState {
  return {
    classifier: { state: { status: "processing" } },
    extractor: { state: { status: "processing" } },
    advisor: { state: { status: "processing" } },
  };
}

// ─── Utility: Strip markdown fences from AI responses ───────────
export function stripMarkdownFences(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  return cleaned.trim();
}

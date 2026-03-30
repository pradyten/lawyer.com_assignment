import { classifyLegalIssue } from "@/lib/agents/classifier";
import { extractEntities } from "@/lib/agents/extractor";
import { generateGuidance } from "@/lib/agents/advisor";
import type {
  AgentName,
  AgentResultEvent,
  CompleteEvent,
  ClassifierResult,
  AdvisorResult,
} from "@/lib/types";

interface OrchestratorCallbacks {
  onAgentComplete: (event: AgentResultEvent) => void;
  onAllComplete: (event: CompleteEvent) => void;
}

async function runAgent<T>(
  name: AgentName,
  fn: () => Promise<T>,
  onComplete: (event: AgentResultEvent) => void
): Promise<{ success: boolean; data?: T }> {
  const start = performance.now();
  try {
    const data = await fn();
    const duration = Math.round(performance.now() - start);
    onComplete({
      type: "agent-result",
      agent: name,
      success: true,
      data: data as AgentResultEvent["data"],
      duration,
    });
    return { success: true, data };
  } catch (err) {
    const duration = Math.round(performance.now() - start);
    const message = err instanceof Error ? err.message : "Unknown error";
    onComplete({
      type: "agent-result",
      agent: name,
      success: false,
      error: message,
      duration,
    });
    return { success: false };
  }
}

function computeEnsembleConfidence(
  classifierResult?: ClassifierResult,
  advisorResult?: AdvisorResult
): number {
  if (!classifierResult) return 0;

  let confidence = classifierResult.confidence;

  if (advisorResult?.summary) {
    const primaryLower = classifierResult.primaryArea.toLowerCase();
    const summaryLower = advisorResult.summary.toLowerCase();
    const keywords = primaryLower.split(/[\s/]+/);
    const matches = keywords.some((kw) => kw.length > 3 && summaryLower.includes(kw));
    if (matches) {
      confidence = Math.min(confidence + 0.05, 1.0);
    }
  }

  return Math.round(confidence * 100) / 100;
}

export async function orchestrateAnalysis(
  situation: string,
  callbacks: OrchestratorCallbacks
): Promise<void> {
  const totalStart = performance.now();

  const results = await Promise.allSettled([
    runAgent("classifier", () => classifyLegalIssue(situation), callbacks.onAgentComplete),
    runAgent("extractor", () => extractEntities(situation), callbacks.onAgentComplete),
    runAgent("advisor", () => generateGuidance(situation), callbacks.onAgentComplete),
  ]);

  const classifierOutcome = results[0].status === "fulfilled" ? results[0].value : null;
  const advisorOutcome = results[2].status === "fulfilled" ? results[2].value : null;

  const succeeded = results.filter(
    (r) => r.status === "fulfilled" && r.value.success
  ).length;

  const ensembleConfidence = computeEnsembleConfidence(
    classifierOutcome?.data as ClassifierResult | undefined,
    advisorOutcome?.data as AdvisorResult | undefined
  );

  const totalDuration = Math.round(performance.now() - totalStart);

  callbacks.onAllComplete({
    type: "complete",
    totalDuration,
    ensembleConfidence,
    agentsSucceeded: succeeded,
    agentsFailed: 3 - succeeded,
  });
}

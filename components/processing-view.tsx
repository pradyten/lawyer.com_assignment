"use client";

import { AgentStatusCard } from "@/components/agent-status";
import type { AnalysisState, AgentName } from "@/lib/types";

interface ProcessingViewProps {
  analysisState: AnalysisState;
}

const AGENT_ORDER: AgentName[] = ["classifier", "extractor", "advisor"];

export function ProcessingView({ analysisState }: ProcessingViewProps) {
  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in-up">
      <div className="text-center mb-8">
        <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-2 text-foreground">
          Analyzing Your Situation
        </h2>
        <p className="text-muted-foreground text-sm">
          Three AI models are working in parallel to match you with the right
          lawyer
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {AGENT_ORDER.map((agent) => (
          <AgentStatusCard
            key={agent}
            agent={agent}
            status={analysisState[agent].state.status}
            duration={analysisState[agent].state.duration}
            error={analysisState[agent].state.error}
          />
        ))}
      </div>
    </div>
  );
}

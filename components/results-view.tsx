"use client";

import { PracticeAreaCard } from "@/components/practice-area-card";
import { ExtractionCard } from "@/components/extraction-card";
import { GuidanceCard } from "@/components/guidance-card";
import { Button } from "@/components/ui/button";
import type { AnalysisState } from "@/lib/types";
import { RotateCcw, AlertTriangle } from "lucide-react";

interface ResultsViewProps {
  analysisState: AnalysisState;
  onReset: () => void;
}

export function ResultsView({ analysisState, onReset }: ResultsViewProps) {
  const { classifier, extractor, advisor } = analysisState;
  const agentsSucceeded =
    (classifier.result ? 1 : 0) +
    (extractor.result ? 1 : 0) +
    (advisor.result ? 1 : 0);
  const agentsFailed = 3 - agentsSucceeded;

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="font-heading text-2xl sm:text-3xl font-bold mb-2 text-foreground">
          Your Legal Analysis
        </h2>
        <p className="text-muted-foreground text-sm">
          {agentsSucceeded === 3
            ? "All 3 AI models completed successfully"
            : `${agentsSucceeded} of 3 AI models returned results`}
        </p>
      </div>

      {agentsFailed > 0 && (
        <div className="mb-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 shrink-0" />
          <div className="text-xs text-yellow-400">
            <span className="font-medium">
              {agentsFailed} agent{agentsFailed > 1 ? "s" : ""} failed.
            </span>{" "}
            Showing partial results from the agents that succeeded.
            {classifier.state.error && (
              <span className="block mt-1 text-yellow-400/70">
                Classifier: {classifier.state.error}
              </span>
            )}
            {extractor.state.error && (
              <span className="block mt-1 text-yellow-400/70">
                Extractor: {extractor.state.error}
              </span>
            )}
            {advisor.state.error && (
              <span className="block mt-1 text-yellow-400/70">
                Advisor: {advisor.state.error}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {classifier.result && (
          <PracticeAreaCard
            result={classifier.result}
            ensembleConfidence={analysisState.ensembleConfidence}
          />
        )}
        {extractor.result && <ExtractionCard result={extractor.result} />}
        {advisor.result && <GuidanceCard result={advisor.result} />}
      </div>

      <div className="mt-8 text-center space-y-4">
        <div className="text-xs text-muted-foreground/60">
          Analyzed by 3 AI models
          {analysisState.totalDuration && (
            <> in {(analysisState.totalDuration / 1000).toFixed(1)}s</>
          )}
        </div>
        <Button
          onClick={onReset}
          variant="outline"
          className="gap-2 rounded-xl"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Try Another Situation
        </Button>
      </div>
    </div>
  );
}

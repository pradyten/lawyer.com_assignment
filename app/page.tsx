"use client";

import { useState, useCallback } from "react";
import { HeroInput } from "@/components/hero-input";
import { ProcessingView } from "@/components/processing-view";
import { ResultsView } from "@/components/results-view";
import { Button } from "@/components/ui/button";
import { RotateCcw, ExternalLink } from "lucide-react";
import type {
  AppView,
  AnalysisState,
  AgentResultEvent,
  CompleteEvent,
  ClassifierResult,
  ExtractorResult,
  AdvisorResult,
} from "@/lib/types";
import { createInitialAnalysisState } from "@/lib/types";

export default function Home() {
  const [view, setView] = useState<AppView>("input");
  const [situation, setSituation] = useState("");
  const [analysisState, setAnalysisState] = useState<AnalysisState>(
    createInitialAnalysisState()
  );
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = useCallback(async () => {
    if (situation.trim().length < 20) return;

    setView("processing");
    setAnalysisState(createInitialAnalysisState());
    setErrorMessage("");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ situation: situation.trim() }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${response.status}`);
      }

      if (!response.body) {
        throw new Error("No response stream");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const eventStr of events) {
          if (!eventStr.trim()) continue;

          const lines = eventStr.split("\n");
          let eventType = "";
          let eventData = "";

          for (const line of lines) {
            if (line.startsWith("event: ")) {
              eventType = line.slice(7);
            } else if (line.startsWith("data: ")) {
              eventData = line.slice(6);
            }
          }

          if (!eventData) continue;

          try {
            const parsed = JSON.parse(eventData);

            if (eventType === "agent-result") {
              const agentEvent = parsed as AgentResultEvent;
              setAnalysisState((prev) => ({
                ...prev,
                [agentEvent.agent]: {
                  state: {
                    status: agentEvent.success ? "success" : "error",
                    duration: agentEvent.duration,
                    error: agentEvent.error,
                  },
                  result: agentEvent.success
                    ? (agentEvent.data as
                        | ClassifierResult
                        | ExtractorResult
                        | AdvisorResult)
                    : undefined,
                },
              }));
            } else if (eventType === "complete") {
              const completeEvent = parsed as CompleteEvent;
              setAnalysisState((prev) => ({
                ...prev,
                totalDuration: completeEvent.totalDuration,
                ensembleConfidence: completeEvent.ensembleConfidence,
              }));

              if (completeEvent.agentsSucceeded === 0) {
                setErrorMessage(
                  "All AI models failed to process your request. Please try again."
                );
                setView("error");
              } else {
                setView("results");
              }
            }
          } catch {
            // Skip malformed events
          }
        }
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred";
      setErrorMessage(message);
      setView("error");
    }
  }, [situation]);

  const handleReset = useCallback(() => {
    setView("input");
    setSituation("");
    setAnalysisState(createInitialAnalysisState());
    setErrorMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="flex flex-col min-h-full">
      <header className="w-full border-b border-border/30 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-heading text-lg font-bold text-foreground">
              LegalMatch
            </span>
            <span className="text-legal-blue font-heading text-lg font-bold">
              AI
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-muted-foreground/60 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-legal-blue/60" />
            Claude
            <span className="mx-0.5">+</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
            GPT-4o
            <span className="mx-0.5">+</span>
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500/60" />
            Gemini
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        {view === "input" && (
          <HeroInput
            situation={situation}
            onSituationChange={setSituation}
            onSubmit={handleSubmit}
            isDisabled={false}
          />
        )}

        {view === "processing" && (
          <ProcessingView analysisState={analysisState} />
        )}

        {view === "results" && (
          <ResultsView
            analysisState={analysisState}
            onReset={handleReset}
          />
        )}

        {view === "error" && (
          <div className="w-full max-w-md mx-auto text-center animate-fade-in">
            <div className="p-6 rounded-xl bg-card/50 border border-border/50 space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
                <span className="text-2xl">!</span>
              </div>
              <h2 className="font-heading text-xl font-bold text-foreground">
                Something Went Wrong
              </h2>
              <p className="text-sm text-muted-foreground">
                {errorMessage || "Our AI models are busy — please try again in a moment."}
              </p>
              <Button
                onClick={handleReset}
                variant="outline"
                className="gap-2 rounded-xl"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Try Again
              </Button>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full border-t border-border/30 py-6">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground/50">
          <span>Built by Pradyumn K Tendulkar</span>
          <a
            href="https://github.com/pradyten"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-muted-foreground transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}

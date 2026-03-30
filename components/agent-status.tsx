"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { AgentName, AgentStatus as AgentStatusType } from "@/lib/types";
import { Check, X } from "lucide-react";

const AGENT_CONFIG: Record<
  AgentName,
  { label: string; model: string; description: string }
> = {
  classifier: {
    label: "Practice Area Classifier",
    model: "Claude Sonnet",
    description: "Identifying the right type of lawyer",
  },
  extractor: {
    label: "Entity Extractor",
    model: "GPT-4o Mini",
    description: "Extracting key details and facts",
  },
  advisor: {
    label: "Guidance Advisor",
    model: "Gemini Flash",
    description: "Generating actionable guidance",
  },
};

interface AgentStatusProps {
  agent: AgentName;
  status: AgentStatusType;
  duration?: number;
  error?: string;
}

export function AgentStatusCard({
  agent,
  status,
  duration,
  error,
}: AgentStatusProps) {
  const config = AGENT_CONFIG[agent];

  return (
    <Card className="relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className="mt-1">
            <StatusDot status={status} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-sm font-semibold text-foreground truncate">
                {config.label}
              </h3>
              <Badge
                variant="secondary"
                className="text-[10px] px-1.5 py-0 h-4 shrink-0 font-mono"
              >
                {config.model}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {status === "processing" && config.description}
              {status === "success" && (
                <span className="text-emerald-400">
                  Completed in {((duration ?? 0) / 1000).toFixed(1)}s
                </span>
              )}
              {status === "error" && (
                <span className="text-red-400">
                  {error ?? "Agent failed"}
                </span>
              )}
              {status === "idle" && "Waiting..."}
            </p>
          </div>
        </div>
      </CardContent>
      {status === "processing" && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-muted overflow-hidden">
          <div className="h-full w-1/3 bg-legal-blue rounded-full animate-[shimmer_1.5s_ease-in-out_infinite]" />
        </div>
      )}
    </Card>
  );
}

function StatusDot({ status }: { status: AgentStatusType }) {
  if (status === "success") {
    return (
      <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
        <Check className="w-3 h-3 text-emerald-400" />
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center">
        <X className="w-3 h-3 text-red-400" />
      </div>
    );
  }
  if (status === "processing") {
    return (
      <div className="w-5 h-5 flex items-center justify-center">
        <div className="w-2.5 h-2.5 rounded-full bg-legal-blue animate-pulse-dot" />
      </div>
    );
  }
  return (
    <div className="w-5 h-5 flex items-center justify-center">
      <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/30" />
    </div>
  );
}

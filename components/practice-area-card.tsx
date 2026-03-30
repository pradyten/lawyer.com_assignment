"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ClassifierResult } from "@/lib/types";
import { Scale } from "lucide-react";

interface PracticeAreaCardProps {
  result: ClassifierResult;
  ensembleConfidence?: number;
}

export function PracticeAreaCard({
  result,
  ensembleConfidence,
}: PracticeAreaCardProps) {
  const confidence = ensembleConfidence ?? result.confidence;
  const confidencePercent = Math.round(confidence * 100);

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm animate-fade-in-up">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 text-muted-foreground mb-1">
          <Scale className="w-4 h-4 text-legal-blue" />
          <span className="text-xs font-medium uppercase tracking-wider">
            Practice Area Match
          </span>
        </div>
        <CardTitle className="font-heading text-2xl">
          {result.primaryArea}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            Also related: {result.secondaryArea}
          </Badge>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-muted-foreground">
              Match Confidence
            </span>
            <span className="text-xs font-semibold text-foreground">
              {confidencePercent}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 ease-out"
              style={{
                width: `${confidencePercent}%`,
                backgroundColor:
                  confidence >= 0.7
                    ? "oklch(0.72 0.19 155)"
                    : confidence >= 0.4
                    ? "oklch(0.75 0.18 75)"
                    : "oklch(0.65 0.2 25)",
              }}
            />
          </div>
        </div>

        {result.reasoning && (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {result.reasoning}
          </p>
        )}

        {confidence < 0.3 && (
          <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
            <p className="text-xs text-yellow-400">
              Low confidence — we couldn&apos;t identify a clear legal issue.
              Try providing more detail about your situation.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

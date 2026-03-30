"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdvisorResult } from "@/lib/types";
import { MessageSquare, CircleCheck } from "lucide-react";

interface GuidanceCardProps {
  result: AdvisorResult;
}

export function GuidanceCard({ result }: GuidanceCardProps) {
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm animate-fade-in-up [animation-delay:200ms]">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 text-muted-foreground mb-1">
          <MessageSquare className="w-4 h-4 text-legal-blue" />
          <span className="text-xs font-medium uppercase tracking-wider">
            Guidance
          </span>
        </div>
        <CardTitle className="font-heading text-xl">
          What You Should Know
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {result.summary && (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {result.summary}
          </p>
        )}

        {result.questionsForLawyer.length > 0 && (
          <div>
            <span className="text-xs text-muted-foreground font-medium block mb-2">
              Questions to Ask Your Lawyer
            </span>
            <ol className="space-y-2">
              {result.questionsForLawyer.map((question, i) => (
                <li
                  key={i}
                  className="text-sm text-foreground flex items-start gap-2.5"
                >
                  <span className="text-legal-blue text-xs font-semibold mt-0.5 shrink-0 w-5 h-5 rounded-full bg-legal-blue/10 flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="text-muted-foreground">{question}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {result.documentsToGather.length > 0 && (
          <div>
            <span className="text-xs text-muted-foreground font-medium block mb-2">
              Documents to Prepare
            </span>
            <ul className="space-y-1.5">
              {result.documentsToGather.map((doc, i) => (
                <li
                  key={i}
                  className="text-sm text-muted-foreground flex items-center gap-2"
                >
                  <CircleCheck className="w-3.5 h-3.5 text-legal-blue shrink-0" />
                  {doc}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

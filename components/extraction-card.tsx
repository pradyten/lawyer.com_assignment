"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ExtractorResult } from "@/lib/types";
import { FileText } from "lucide-react";

interface ExtractionCardProps {
  result: ExtractorResult;
}

const URGENCY_STYLES: Record<string, string> = {
  low: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  critical: "bg-red-500/10 text-red-400 border-red-500/20",
};

export function ExtractionCard({ result }: ExtractionCardProps) {
  const city = result.jurisdiction.city && result.jurisdiction.city !== "null" ? result.jurisdiction.city : null;
  const state = result.jurisdiction.state && result.jurisdiction.state !== "null" ? result.jurisdiction.state : null;
  const hasJurisdiction = state || city;

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm animate-fade-in-up [animation-delay:100ms]">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 text-muted-foreground mb-1">
          <FileText className="w-4 h-4 text-legal-blue" />
          <span className="text-xs font-medium uppercase tracking-wider">
            Extracted Details
          </span>
        </div>
        <CardTitle className="font-heading text-xl">Key Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {hasJurisdiction && (
            <DetailItem
              label="Jurisdiction"
              value={[city, state]
                .filter(Boolean)
                .join(", ")}
            />
          )}
          <DetailItem
            label="Urgency"
            value={
              <Badge
                variant="outline"
                className={`text-xs capitalize ${URGENCY_STYLES[result.urgency] ?? ""}`}
              >
                {result.urgency}
              </Badge>
            }
          />
          {result.monetaryRange !== "Unknown" && (
            <DetailItem label="Monetary Range" value={result.monetaryRange} />
          )}
        </div>

        {result.parties.length > 0 && (
          <div>
            <span className="text-xs text-muted-foreground font-medium block mb-2">
              Involved Parties
            </span>
            <div className="space-y-1.5">
              {result.parties.map((party, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-sm"
                >
                  <span className="text-foreground">{party.name}</span>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                    {party.role}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.keyFacts.length > 0 && (
          <div>
            <span className="text-xs text-muted-foreground font-medium block mb-2">
              Key Facts
            </span>
            <ul className="space-y-1">
              {result.keyFacts.map((fact, i) => (
                <li
                  key={i}
                  className="text-sm text-muted-foreground flex items-start gap-2"
                >
                  <span className="text-legal-blue mt-1.5 shrink-0 w-1 h-1 rounded-full bg-legal-blue" />
                  {fact}
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.timeline.length > 0 && (
          <div>
            <span className="text-xs text-muted-foreground font-medium block mb-2">
              Timeline
            </span>
            <div className="space-y-1">
              {result.timeline.map((event, i) => (
                <p key={i} className="text-sm text-muted-foreground">
                  {event}
                </p>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <span className="text-xs text-muted-foreground font-medium block mb-0.5">
        {label}
      </span>
      <div className="text-sm text-foreground">{value}</div>
    </div>
  );
}

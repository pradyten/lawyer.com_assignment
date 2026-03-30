"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Scale } from "lucide-react";

const EXAMPLE_SCENARIOS = [
  "My landlord won't return my security deposit after I moved out in Newark",
  "I was rear-ended at a red light and now have $15,000 in medical bills",
  "My employer fired me after I reported safety violations to OSHA",
  "I need to file for divorce and we have two kids and a house in Bergen County",
  "Someone copied my mobile app's UI design and is selling it on the App Store",
  "I got pulled over for DUI last Saturday night in Hoboken",
];

interface HeroInputProps {
  situation: string;
  onSituationChange: (value: string) => void;
  onSubmit: () => void;
  isDisabled: boolean;
}

export function HeroInput({
  situation,
  onSituationChange,
  onSubmit,
  isDisabled,
}: HeroInputProps) {
  const isValid = situation.trim().length >= 20;

  return (
    <div className="w-full max-w-2xl mx-auto animate-fade-in">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-legal-blue/10 border border-legal-blue/20 text-legal-blue text-xs font-medium mb-6">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-legal-blue opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-legal-blue" />
          </span>
          Powered by Claude + GPT-4o + Gemini
        </div>
        <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-tight mb-4 text-foreground">
          Find the Right Lawyer
        </h1>
        <p className="text-muted-foreground text-lg max-w-lg mx-auto">
          Describe your legal situation in plain language and get instantly
          matched with the right type of attorney.
        </p>
      </div>

      <div className="relative">
        <Textarea
          placeholder="Describe your legal situation in your own words..."
          value={situation}
          onChange={(e) => onSituationChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && isValid && !isDisabled) {
              onSubmit();
            }
          }}
          className="min-h-[140px] resize-none text-base p-4 bg-card/50 border-border/50 focus:border-legal-blue/50 focus:ring-legal-blue/20 rounded-xl"
          disabled={isDisabled}
        />
        {situation.length > 0 && situation.trim().length < 20 && (
          <p className="text-xs text-muted-foreground mt-2 ml-1">
            Please provide at least 20 characters for accurate analysis
            <span className="text-muted-foreground/50">
              {" "}({situation.trim().length}/20)
            </span>
          </p>
        )}
      </div>

      <Button
        onClick={onSubmit}
        disabled={!isValid || isDisabled}
        size="lg"
        className="w-full mt-4 h-12 text-base font-semibold bg-legal-blue hover:bg-legal-blue/90 text-white rounded-xl gap-2 transition-all"
      >
        <Scale className="w-4 h-4" />
        Find My Lawyer
      </Button>

      <div className="mt-8">
        <p className="text-xs text-muted-foreground/60 text-center mb-3">
          Or try an example:
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {EXAMPLE_SCENARIOS.map((scenario) => (
            <button
              key={scenario}
              onClick={() => onSituationChange(scenario)}
              disabled={isDisabled}
              className="text-xs px-3 py-1.5 rounded-full border border-border/50 text-muted-foreground hover:text-foreground hover:border-legal-blue/30 hover:bg-legal-blue/5 transition-all disabled:opacity-50 disabled:pointer-events-none text-left"
            >
              <span className="sm:hidden">{scenario.length > 50 ? scenario.slice(0, 50) + "..." : scenario}</span>
              <span className="hidden sm:inline">{scenario}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

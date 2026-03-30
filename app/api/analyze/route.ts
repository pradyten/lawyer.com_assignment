import { NextRequest, NextResponse } from "next/server";
import { orchestrateAnalysis } from "@/lib/orchestrator";
import type { SSEEvent } from "@/lib/types";

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  let body: { situation?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const situation = body.situation?.trim();
  if (!situation || situation.length < 20) {
    return NextResponse.json(
      { error: "Please describe your legal situation in at least 20 characters." },
      { status: 400 }
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      function sendEvent(event: SSEEvent) {
        const data = JSON.stringify(event);
        controller.enqueue(
          encoder.encode(`event: ${event.type}\ndata: ${data}\n\n`)
        );
      }

      orchestrateAnalysis(situation, {
        onAgentComplete: (event) => {
          try {
            sendEvent(event);
          } catch {
            // Stream may already be closed
          }
        },
        onAllComplete: (event) => {
          try {
            sendEvent(event);
            controller.close();
          } catch {
            // Stream may already be closed
          }
        },
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

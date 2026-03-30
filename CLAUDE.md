# CLAUDE.md - LegalMatch AI

## Project Overview
LegalMatch AI is a single-page Next.js app that uses 3 AI models in parallel (Claude, GPT-4o-mini, Gemini) to analyze a user's legal situation and match them with the right type of lawyer. Read `LEGALMATCH_PRODUCT_SPEC.md` for full product requirements.

## Tech Stack
- Next.js 14+ (App Router), TypeScript (strict mode), Tailwind CSS v4, shadcn/ui
- Anthropic SDK (`@anthropic-ai/sdk`) for Claude
- OpenAI SDK (`openai`) for GPT-4o-mini
- Google Generative AI SDK (`@google/generative-ai`) for Gemini
- Deployed on Vercel

## Project Structure
```
app/
  layout.tsx          - Root layout with fonts, metadata, theme
  page.tsx            - Main single-page app (client component orchestrating all views)
  globals.css         - Tailwind base + custom styles
  api/
    analyze/
      route.ts        - POST endpoint that orchestrates 3 AI agents in parallel

components/
  hero-input.tsx      - Textarea + "Find My Lawyer" button + example scenario chips
  processing-view.tsx - 3-agent status dashboard (the hero animation)
  results-view.tsx    - Container for all result cards
  practice-area-card.tsx
  extraction-card.tsx
  guidance-card.tsx
  agent-status.tsx    - Individual agent status indicator component

lib/
  agents/
    classifier.ts    - Agent 1: Claude API call for practice area classification
    extractor.ts     - Agent 2: OpenAI API call for entity extraction
    advisor.ts       - Agent 3: Gemini API call for guidance generation
  orchestrator.ts    - Promise.allSettled wrapper + result aggregation + ensemble scoring
  types.ts           - All shared TypeScript interfaces and types
```

## Available Tools & Integrations

### MCP Servers (configured in `.mcp.json`)
- **shadcn MCP** — Use for adding/managing shadcn/ui components. Prefer this over manual `npx shadcn` CLI commands when available.
- **Playwright MCP** — Use for ALL browser interaction, screenshots, and visual testing. Never use Puppeteer.
- **Context7 MCP** — Use to fetch up-to-date documentation for any library (Next.js, Tailwind, Zod, Anthropic SDK, OpenAI SDK, Google AI SDK, etc.). Always prefer this over guessing API syntax — training data may be outdated.

### Skills (invoke via `/skill-name`)
- **`/find-docs`** — Fetch current documentation via Context7 for any library before writing code that depends on it. Use when unsure about SDK method signatures, config options, or version-specific behavior.
- **`/claude-api`** — Use when writing or modifying code that imports `@anthropic-ai/sdk` (Agent 1 classifier). Provides Anthropic SDK-specific patterns and best practices.
- **`/frontend-design`** — Use when building UI components to get distinctive, production-grade frontend code. Invoke for hero input, processing dashboard, result cards, and layout work. Avoids generic AI aesthetics.
- **`/simplify`** — Run after completing a phase to review changed code for reuse, quality, and efficiency. Fix any issues found.
- **`/vercel:setup`** — Set up Vercel CLI and link the project.
- **`/vercel:deploy`** — Deploy the app to Vercel.
- **`/vercel:logs`** — Check deployment logs if something goes wrong.

### When to Use Which Tool
| Task | Tool/Skill |
|------|-----------|
| Look up SDK method signatures | `/find-docs` or Context7 MCP |
| Add a shadcn component | shadcn MCP server |
| Write Anthropic SDK code | `/claude-api` skill |
| Build UI components | `/frontend-design` skill |
| Screenshot & visual testing | Playwright MCP tools |
| Code quality review | `/simplify` skill |
| Deploy to production | `/vercel:setup` then `/vercel:deploy` |
| Debug failed deployment | `/vercel:logs` |

## Key Architecture Decisions

### Parallel Execution
- Use `Promise.allSettled` (NOT `Promise.all`) so partial failures are handled gracefully
- Each agent has a 15-second timeout
- If 1 or 2 agents fail, show results from the ones that succeeded
- Frontend receives status per-agent to show individual completion states

### API Route Design
- Single POST endpoint: `/api/analyze`
- Request body: `{ situation: string }`
- Response includes results from each agent + ensemble metadata (processing time, which agents succeeded)
- Use Server-Sent Events (SSE) for real-time agent status updates — each agent fires an event as it completes

### AI Agent Contracts
All agents receive the user's situation string and return structured JSON. Each agent module:
1. Constructs the system prompt with JSON-only response instruction
2. Makes the API call with the user's situation as the user message
3. Parses the JSON response
4. Returns typed result or throws on failure
5. The orchestrator catches individual failures via allSettled

**IMPORTANT:** Before modifying any agent code, use `/find-docs` to verify current SDK method signatures — these SDKs update frequently.

## Coding Standards

### TypeScript
- Strict mode enabled, no `any` types
- All API responses and agent outputs must have explicit interfaces in `lib/types.ts`
- Use Zod for runtime validation of AI model responses (models can return malformed JSON)

### Components
- All UI components are React Server Components by default; add `"use client"` only when needed (for interactivity)
- The main `page.tsx` is a client component (manages form state, loading states, results)
- Use shadcn/ui components where appropriate (Card, Button, Badge, Textarea, Skeleton)
- Use the `/frontend-design` skill for building distinctive UI — this app must impress a recruiter
- Do NOT over-abstract — this is a single-page app, keep it simple

### Styling
- Tailwind CSS v4 for all styling, no inline styles or CSS modules
- Use CSS variables for the color theme (defined in globals.css)
- Dark mode is the default — use Tailwind's dark: prefix where needed
- Fonts: Import via `next/font/google` — serif heading font + sans-serif body font

### Error Handling
- Every AI agent call wrapped in try/catch with typed error responses
- API route returns partial results (not a 500) when some agents fail
- Frontend gracefully renders whatever data is available
- User-facing error messages are friendly, not technical

## Environment Variables
```
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
GOOGLE_AI_API_KEY=
```

## Commands
- `npm run dev` — Start development server on localhost:3000
- `npm run build` — Production build
- `npm run lint` — ESLint check
- `npx tsc --noEmit` — Type check without emitting

## Screenshot & UI Testing Workflow

Use the **Playwright MCP tools** for all screenshots and browser interaction. Do not use Puppeteer.

### Testing Loop (MANDATORY — run at least 2 full cycles)

**Cycle 1: After initial build is complete**
1. Start the dev server (`npm run dev`)
2. Use `mcp__playwright__browser_navigate` to go to `http://localhost:3000`
3. Use `mcp__playwright__browser_take_screenshot` to capture the empty/landing state
4. Analyze the screenshot: check spacing, typography, colors, alignment, overall aesthetic
5. Use `mcp__playwright__browser_snapshot` to inspect the accessibility tree and verify element structure
6. Test an example scenario: use `mcp__playwright__browser_click` on one of the example chips
7. Screenshot the loading/processing state — verify the 3-agent dashboard looks correct
8. Wait for results, then screenshot the results state
9. Use `mcp__playwright__browser_resize` to test mobile viewport (375x812)
10. Screenshot mobile view — verify responsive layout works
11. Fix ALL issues found before proceeding to Cycle 2

**Cycle 2: After fixes from Cycle 1**
1. Navigate to `http://localhost:3000` again (fresh page load)
2. Screenshot landing state — verify Cycle 1 fixes are applied
3. Type a custom scenario (not an example chip) using `mcp__playwright__browser_type`
4. Screenshot processing state and results state
5. Test error state: use `mcp__playwright__browser_evaluate` to test with empty/invalid input
6. Resize to desktop (1440x900) and screenshot
7. Resize to mobile (375x812) and screenshot
8. Compare both viewports — verify nothing is broken
9. Fix any remaining issues

### What to Check in Screenshots
- Spacing and padding consistency
- Font sizes, weights, and line-heights match the design spec
- Colors match the legal-blue accent (#2563EB) and dark theme
- Alignment of cards and content
- Border-radius and shadows look professional
- Processing animation states render correctly
- Mobile layout doesn't overflow or break
- Example chips wrap properly on small screens
- Results cards are readable and well-spaced

### Playwright Commands Reference
- `mcp__playwright__browser_navigate` — Go to a URL
- `mcp__playwright__browser_take_screenshot` — Capture current viewport
- `mcp__playwright__browser_snapshot` — Get accessibility tree
- `mcp__playwright__browser_click` — Click an element (use CSS selector or text)
- `mcp__playwright__browser_type` — Type text into a focused element
- `mcp__playwright__browser_resize` — Change viewport size (e.g., 375x812 for mobile, 1440x900 for desktop)
- `mcp__playwright__browser_evaluate` — Run JavaScript in the page

## Git Workflow
- Initialize repo, commit after each major phase (scaffolding, backend, frontend, polish)
- Branch: work on `main` for speed (this is a solo project)
- Commit messages: conventional format (`feat:`, `fix:`, `style:`, `docs:`)

## Deployment
- Use `/vercel:setup` to configure Vercel CLI and link the project
- Use `/vercel:deploy` to deploy to production
- Set environment variables in Vercel dashboard (or via `vercel env add`)
- Use `/vercel:logs` to debug any deployment issues
- Verify the deployed URL works end-to-end with Playwright MCP
- Add deployed URL to README

## Post-Implementation Quality Gates
After each major phase, run:
1. `npx tsc --noEmit` — Type check
2. `npm run lint` — Lint check
3. `/simplify` — Code quality review
4. `npm run build` — Production build test (at least before deployment)
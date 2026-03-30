# LegalMatch AI - Product Spec
## AI-Powered Lawyer Matching Engine for Lawyer.com Application

---

## 1. WHAT THIS IS

A single-page web app where anyone can describe their legal situation in plain language and instantly get matched with the right type of lawyer. Three AI models work in parallel to classify the legal issue, extract key details, and generate actionable guidance — all in under 3 seconds.

**Target user:** Someone who has a legal problem but doesn't know what kind of lawyer they need.

**Why this matters to Lawyer.com:** This is literally their core business — connecting people with the right attorney. This project demonstrates building a real feature they could ship.

---

## 2. USER FLOW

1. User lands on the app
2. Sees a prominent text input: "Describe your legal situation in your own words..."
3. Below the input: 6 clickable example scenarios they can click to auto-fill
4. User types their situation (or clicks an example) and hits "Find My Lawyer"
5. A processing dashboard appears showing 3 AI agents working simultaneously:
   - Agent 1: Classifying the legal practice area
   - Agent 2: Extracting key details (location, parties, urgency, money involved)
   - Agent 3: Generating plain-English guidance and questions to ask a lawyer
6. Results appear as a card layout:
   - **Match card:** Practice area, secondary category, confidence level
   - **Details card:** Jurisdiction, urgency, parties, monetary range, key facts
   - **Guidance card:** Plain-English summary, questions to ask your lawyer, documents to prepare
   - **Stats footer:** "Analyzed by 3 AI models in X.X seconds"
7. User can click "Try another situation" to reset and try again

---

## 3. EXAMPLE SCENARIOS (Clickable on the UI)

| Example Text | Expected Practice Area |
|-------------|----------------------|
| "My landlord won't return my security deposit after I moved out in Newark" | Landlord-Tenant Law |
| "I was rear-ended at a red light and now have $15,000 in medical bills" | Personal Injury |
| "My employer fired me after I reported safety violations to OSHA" | Employment Law / Whistleblower |
| "I need to file for divorce and we have two kids and a house in Bergen County" | Family Law |
| "Someone copied my mobile app's UI design and is selling it on the App Store" | Intellectual Property |
| "I got pulled over for DUI last Saturday night in Hoboken" | Criminal Defense / DUI |

---

## 4. THE THREE AI AGENTS

### Agent 1: Legal Practice Area Classifier
- **Input:** User's situation description
- **Output:** Primary practice area, secondary/broader category, confidence score (0-1), one-sentence reasoning
- **Practice areas to classify into:** Personal Injury, Family Law, Criminal Defense, Immigration, Landlord-Tenant / Real Estate, Employment / Labor Law, Business / Corporate, Bankruptcy / Debt, Estate Planning / Probate, Intellectual Property, Tax Law, Consumer Protection, Medical Malpractice, Civil Rights, Environmental Law, Insurance, Workers Compensation, Social Security / Disability, Traffic / DUI, Contract Disputes

### Agent 2: Entity Extractor
- **Input:** User's situation description
- **Output:** Jurisdiction (state + city if mentioned), list of involved parties with roles, urgency level (low/medium/high/critical), estimated monetary range (or "non-monetary"), 3-5 key factual elements, any timeline/dates mentioned

### Agent 3: Guidance Generator
- **Input:** User's situation description
- **Output:** 2-3 sentence plain-English explanation of the legal situation, 4-5 important questions to ask the lawyer in a first consultation, 3-5 documents/things to bring to the consultation

### Parallel Execution
- All 3 agents must run simultaneously (not sequentially)
- If one agent fails (timeout, rate limit, error), the other two results still display
- Show which agents succeeded and which failed
- Compute an ensemble confidence based on whether all agents agree on the general category

---

## 5. DESIGN REQUIREMENTS

### Overall Aesthetic
- Professional legal-tech feel — clean, trustworthy, authoritative
- Dark mode default
- Legal-blue accent color (#2563EB range)
- Centered content column, generous whitespace
- Must be fully responsive (mobile-friendly — recruiter may check on phone)

### Typography
- Serif font for headings (signals "legal" authority) — something like Playfair Display or Libre Baskerville
- Clean sans-serif for body text — something like DM Sans or Outfit
- NOT generic fonts like Inter, Roboto, or Arial

### Key Visual Moment
- The 3-agent processing animation is the hero moment of the app
- Each agent should have its own status indicator showing: waiting → processing → done
- The transition from "processing" to "results" should feel smooth and polished
- This is what the recruiter will remember

### Layout Structure
```
[Header]
  Logo/Title + subtitle + "Powered by Claude + GPT-4o + Gemini" badge

[Hero Input Section]
  Large textarea + "Find My Lawyer" button + example scenario chips

[Processing State] (replaces input section while loading)
  3-column agent status dashboard with real-time indicators

[Results Section]
  Practice area card → Extracted details card → Guidance card → Stats footer

[Footer]
  "Built by Pradyumn Tandon" + GitHub link
```

---

## 6. STATES TO HANDLE

| State | What to Show |
|-------|-------------|
| Empty | Input with placeholder text + example chips |
| Loading | 3-agent processing dashboard with individual status animations |
| Success | Full results with all 3 cards + processing stats |
| Partial Success | Show results from agents that succeeded, note which failed |
| Error (all failed) | Friendly error message + retry button |
| Rate Limited | "Our AI models are busy — please try again in a moment" |
| Invalid Input | Empty or too short (< 20 chars) — show validation hint |
| Non-legal Input | Low confidence results with message: "We couldn't identify a clear legal issue" |

---

## 7. EDGE CASES

- **Very short input:** (< 20 chars) Prompt user to provide more detail
- **Non-legal queries:** ("What's the weather?") Models return low confidence, UI acknowledges this
- **Multiple legal issues in one description:** ("I'm getting divorced AND my employer owes me wages") Classification should capture primary + secondary
- **No geographic info provided:** Extraction returns null for jurisdiction, guidance still works
- **API timeout:** 15-second max per agent, then mark as failed and show partial results
- **All agents timeout:** Show error state with retry

---

## 8. SUCCESS CRITERIA

For the recruiter (Ryan Beswick) testing this:
1. **< 10 seconds to test:** No signup, no setup — type and see results
2. **Visually impressive:** The parallel processing dashboard should look polished
3. **Clearly multi-model:** It should be obvious that 3 different AI providers are working
4. **Relevant to Lawyer.com:** The use case directly maps to their business
5. **Production quality:** Error handling, responsive design, loading states — not a hack
6. **Fast:** Results should appear in under 3 seconds total

---

## 9. ENVIRONMENT VARIABLES NEEDED

- Anthropic API key (for Agent 1)
- OpenAI API key (for Agent 2)
- Google AI API key (for Agent 3)

These go into the deployment platform's environment settings. Never in the codebase.

---

## 10. DEPLOYMENT

- Deploy to Vercel
- Auto-deploy on push to main branch
- CI/CD pipeline for build validation
- Share the live URL + GitHub repo link with Ryan
# ThreadLens

ThreadLens is an independent prototype of a context-aware widget layer for AI conversations. The hackathon MVP will analyze a selected conversation, show a relevant market widget, produce a concise conversation index, and answer grounded follow-up questions.

## Current progress

The repository contains all six MVP phases:

- Next.js App Router with React and TypeScript
- Tailwind CSS
- Zod schemas for conversation analysis
- Server-only environment parsing
- Vitest contract tests
- Responsive desktop and mobile application shell
- Stocks project with four selectable local conversation fixtures
- Gold price outlook conversation selected by default
- Reusable contextual widget renderer with loading, empty, and error states
- Compact finance, software, travel, and job-search widget variants selected from conversation analysis
- Flight selections with a confirmed departure date and time become live travel-tile countdowns
- Validated market-data adapter with a realistic mock provider
- Conversation-specific quote, daily movement, last-updated time, and seven-day SVG trend chart
- Dynamic market context that follows the selected history and the latest searched entity
- Server-only GPT-5.6 Responses API conversation analysis
- Structured Outputs parsed and revalidated with Zod
- Validated fixture analysis when OpenAI is unavailable or unconfigured
- Expandable Conversation Index driven by the selected conversation analysis
- Fixed-height scrollable Conversation Index with pointers that jump to the matching question and answer
- Conversation-aware “Ask this conversation” composer with server-only GPT-5.6 responses
- New questions and answers appended to the normal conversation stream for the current browser session
- Natural general replies plus conversation-grounded answers when the current thread is relevant
- Responses API web search for live prices and other time-sensitive questions, with visible source links
- Deterministic local responses and conversation retrieval when live Q&A is unavailable
- Conversation-aware suggested questions for a fast demo path
- Keyboard-friendly mobile navigation with focus containment and restoration
- Skip navigation, visible focus states, live status messaging, and reduced-motion support

## Suggested demo flow

1. Open the default **Gold price outlook** conversation and point out the live contextual widget.
2. Expand or collapse the **Conversation Index** to show the validated structured analysis.
3. Choose **What support levels did we discuss?** and submit it to demonstrate grounded Q&A.
4. Switch to **ThreadLens release planning**, **Tokyo trip plan**, or **Product design interview** to show the software, travel, and job-search tiles in the same compact widget space.
5. Narrow the browser to a mobile width and open the project navigation to demonstrate the responsive layout.

The app labels mocked data and fixture-generated output clearly. With an OpenAI key configured, the header and generated content badges switch to the live GPT-5.6 state.

## Conversation analysis API

`POST /api/analyze` accepts a compact conversation payload:

```json
{
  "conversation": {
    "id": "gold-price-outlook",
    "title": "Gold price outlook",
    "messages": [
      { "role": "user", "content": "What is driving gold?" }
    ]
  }
}
```

With `OPENAI_API_KEY` configured, the server calls the Responses API using `OPENAI_MODEL` and validates the structured result. Without a key—or if live analysis fails—it returns a deterministic validated fixture with `source: "fixture"`, keeping the demo usable offline. The API key is only read in server code.

`POST /api/ask` accepts the same compact conversation plus a `question` string. GPT-5.6 uses that conversation as context when relevant while still responding naturally to greetings, confirmations, and general questions. The Responses API web-search tool is available for live prices and other current information; cited sources are validated and displayed below the answer. Answers are validated before being returned, and the deterministic local fallback keeps conversation-specific demo questions working without an API key.

`POST /api/market` accepts a detected entity name and symbol. With an OpenAI key, GPT-5.6 uses web search to assemble a validated live quote and seven-day series. If a reliable quote is unavailable, the route falls back to labeled local fixtures for Gold, Silver, NVIDIA, and Tesla.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

An OpenAI key is optional. Without one, the complete demo uses validated local analysis and retrieval fixtures. Secrets must remain in `.env.local` and must never use a `NEXT_PUBLIC_` prefix.

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

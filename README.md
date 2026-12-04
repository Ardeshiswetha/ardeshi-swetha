# CareerOS — AI-Powered Career Operating System for College Students

CareerOS is a unified career operating system for college students where all 8 modules read from and write to a single shared student profile (`localStorage`-persisted, zero login required).

## Architecture & Key Files

- `server.ts` — Express server + Vite dev middleware exposing `POST /api/ai` using `@google/genai` (`gemini-4-hydrogen`) with strict JSON schemas.
- `src/lib/ai.ts` — Single unified `callCareerAI(task, payload)` helper with profile-aware sample fallback payloads if the API key is missing or offline.
- `src/context/CareerStore.tsx` — Shared React Context store persisted to `localStorage` (`careeros_state_v1`) linking profile, quiz, roadmap, skill gaps, projects, opportunities, identity, interviews, and the AI Career Agent.
- `src/components/` — Modular views for Dashboard, Onboarding, and Modules `01`–`08`.

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure your Gemini API key in `.env` (see `.env.example`) or via the AI Studio **Settings > Secrets** panel:
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   ```
   *(If no API key is present, CareerOS surfaces the real status error banner with a 1-click **Load Sample Output** button so live demos never break.)*
3. Start the full-stack dev server on port `3000`:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

---

## 60-Second Demo Script

1. **0:00–0:10 — Dashboard & Onboarding**: Point out **Aarav Sharma (2nd-year CSE)**, his live **Career Readiness Score**, and the breakdown across Skills, Roadmap, Portfolio, and Pipeline. Open **Onboarding** in the top bar, add a skill (e.g., `Docker`) or adjust weekly hours, and save to show the Readiness Score and dashboard update immediately.
2. **0:10–0:18 — 01. Discover**: Click **01. Discover**, review the 4-question fit quiz, and click **Find My Top 3 Paths** (or switch the active path) to show how path selection drives the rest of the OS.
3. **0:18–0:26 — 02. Roadmap & 03. Learn & Upskill**: Open **02. Roadmap**, check off the Week 1 TypeScript milestone, then open **03. Learn & Upskill** and mark **TypeScript** as **Mastered** — notice it automatically adds `TypeScript` to the student profile and boosts readiness.
4. **0:26–0:34 — 04. Build & Showcase**: Show the 3 gap-matched project ideas (like *SyllabusRAG*), click **Start & Add to Portfolio**, and save a project to the gallery.
5. **0:34–0:42 — 05. Opportunities & 06. Identity**: Filter **05. Opportunities** by Hackathon, point out the live **Fit %** computed from profile skills, and click **Track in Pipeline**. Switch to **06. Identity** and regenerate LinkedIn Headline, About, and Resume Summary incorporating the new project.
6. **0:42–0:50 — 07. Internships & Jobs**: Show the tracked hackathon inside the **Application Tracker**, then switch to **Mock Interview Lab**, generate a role-specific question, and submit an answer for instant scoring + rubric feedback.
7. **0:50–1:00 — 08. AI Career Agent (Connecting Everything)**: In the persistent right-side **AI Career Agent** panel, ask *"What are my highest-impact steps today?"* and click one of the agent’s **1-click action buttons** (e.g., ticking a roadmap milestone or tracking an event) to prove the agent reads and mutates the live CareerOS state end-to-end.

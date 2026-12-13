# MuseCapsule AI — Frontend

React + TypeScript interface for **MuseCapsule AI — The AI Imagination Engine**.

MuseCapsule transforms spontaneous human metaphors into structured product ideas and engineering blueprints, guided by the user's explicit goals and constraints.

## Tech Stack

- React
- TypeScript
- Vite
- CSS
- FastAPI backend
- LangGraph orchestration (backend)
- React Flow (@xyflow/react)

## Features

- Inspect the selected idea's source images and exact narrative quotes
- Review linked AI hypotheses and their current statuses
- Read the complete engineering blueprint, including constraints and risks
- Create a session with a goal and constraints
- Restore an existing session by ID
- Explore metaphors through an interactive dialogue
- Generate product ideas grounded in narrative images and meaning hypotheses
- Select an idea to develop
- Generate and view an Engineering Blueprint
- Restore saved session data
- Visualize the exploration workflow with React Flow
- Display real node start and completion statuses
- Highlight observed transitions in the sequential workflow

## Local Development

### 1. Start the backend

From the repository root, with the Python environment activated:

```bash
export MUSECAPSULE_DEVKIT_DIR="../sign-in-with-chatgpt-devkit"
python -m uvicorn musecapsule.server:create_local_app --factory --reload
```

The backend runs at `http://127.0.0.1:8000`.

### 2. Start the frontend

From the `frontend` directory:

```bash
npm ci
npm run dev
```

Open `http://127.0.0.1:5173`.

The Vite development proxy forwards `/api` requests to the local FastAPI backend.

## Quality Checks

```bash
npm run test:all
npm run build
npm run lint
```

## Creative Journey

Navigation changes only the current view, never session data or backend execution.

- **Intention** — enter a goal and constraints before creating a session. After
  creation, a compact goal summary replaces the form. Session restoration remains
  available from the header.
- **Imagination** — focus on the latest narrative and Guide question. The full
  saved conversation opens in a keyboard-accessible drawer. Discoveries sit beside
  the scene on desktop and open as a modal on compact screens. Image cards reveal
  exact quotes; expandable meanings preserve statuses and previous versions.
  Submitted text appears immediately as processing; only terminal SSE completion
  confirms persistence. Failed requests retain the draft. No synthetic progress,
  image generation, or RAG integration is added. Generate ideas once saved images exist;
  answering every clarification question is optional. Unsent text is excluded.
- **Ideas** — a concept sidebar groups explicit idea ancestry, with a separate
  detail pane for the version being viewed. Browsing versions never changes the
  persisted selection. Choosing a version saves the choice, then opens Blueprint
  without generating it.
- **Blueprint** — explicitly generate an engineering plan for the saved selection.
  The selected idea and the blueprint each expose their own source references.
- **Under the hood / Agent Activity** — collapsible, available from every view.
  Node activity comes from SSE events. Only terminal session completion confirms
  persistence; a failed follow-up read does not undo that confirmation.

Creation opens Imagination. Restoration opens Blueprint when an idea is selected,
Ideas when saved ideas exist, and otherwise Imagination. Navigation remains
available during a request; mutating actions stay disabled while it runs.
Draft text survives stage navigation and is cleared when opening another session.

## Idea Versions Workspace

![Ideas workspace showing a proposed revision beside its history](../docs/images/idea-versions.png)

The screenshot uses synthetic sample data with a mocked API.

- Original ideas and revisions are grouped only by `previous_idea_id`, never by
  title similarity. Each revision names its immediate parent, including branches.
- Current foundation badges distinguish active, inactive, missing, and legacy
  unlinked interpretations. Active does not mean user-confirmed or validated.
- Source images, proposed meanings, and product behavior use saved data. Product
  behavior uses the viewed version's saved blueprint mapping when available, or
  its original idea description. Full quotes remain available under source evidence.
- Comparison shows both saved descriptions verbatim, without LLM summarization.
- Successful revision opens the new proposal for inspection, leaving the chosen
  version unchanged. No blueprint is built automatically.
- Missing ancestors and circular histories remain visible with warnings.
- The sidebar stacks above details on narrow screens; all version controls are
  keyboard-accessible buttons.

## Frontend Structure

`App.tsx` retains session state and command handlers. `JourneyViews.tsx` contains
navigation, intention, dialogue, and exploration sources. `IdeasView.tsx` and
`BlueprintView.tsx` render saved products. `idea-versions.ts` handles ancestry and
foundation status, and `IdeasView.css` contains responsive workspace styling. `IdeaOrigin.tsx` resolves provenance.
`AgentActivity.tsx` contains the existing graph and lifecycle presentation.
`api.ts`, `agent-events.ts`, and `flow-path.ts` retain their existing contracts.
No backend changes are required.

## Tests

`npm test` runs the existing SSE parser, stream contract, and observed-transition
tests. `npm run test:ui` runs Vitest and React Testing Library in jsdom. These UI
tests use mocked API functions and graph rendering, so no LLM account or running
backend is required. `npm run test:all` runs both suites. Browser visual QA and a
live backend smoke test remain separate checks.

## Current Limitations

- Idea revision currently uses the JSON endpoint, not SSE node events. Its loading
  indicator does not simulate Agent Flow activity.

- Live execution events cover narrative exploration, idea generation,
  and engineering blueprint generation.
- Each command runs separately and persists its final session once.
- Idea selection is deterministic and does not invoke an LLM.
- Agent Flow displays the latest request; execution history is not persisted.
- Disconnected diagram nodes represent separate user-triggered commands.
- Execution events are shown for the current browser interaction and are
  not persisted as run history.
- Interrupted streams require reloading the session before retrying;
  requests are not automatically repeated.
- The interface is intended for local development.
- Generated meanings are AI proposals, not automatically confirmed user interpretations.
- External research is not required to generate ideas or blueprints.
- Diagram topology is maintained in the frontend to match the backend workflow.
- Observed transitions are derived from sequential node events;
  parallel execution is not supported by this visualization.

## Focused Imagination Workspace

![Current scene, Guide question, and compact composer](../docs/images/imagination-workspace.png)

This screenshot uses synthetic sample data with a mocked API.

- Only the latest user message and a subsequent Guide question occupy the main
  exchange. Long text scrolls inside that exchange instead of growing with history.
- Conversation preserves every saved message verbatim in its own modal drawer.
  Discoveries is visible beside the scene above 1000 px, without blocking the
  composer. It can be collapsed and reopened. Compact screens use a native modal
  with Escape, focus containment and return.
- Image cards select which exact source quotes to show. Meaning cards expand to
  reveal their full saved statement, status, linked images, and source evidence.
  Earlier interpretations retain inactive meanings and recorded status changes.
  Cards do not merge IDs, generate pictures, or summarize interpretations.
- The goal and constraints remain above the workspace. Browsing discoveries does
  not trigger generation or change persisted session data.
- Processing feedback starts immediately, before the first backend event. Detail
  labels follow actual node-start events; node completion never implies persistence.
  Pending text is local UI state, excluded from the saved conversation until the
  server confirms completion and the session is reloaded.
- Future reference material can be presented separately in Discoveries; retrieval,
  document upload, and invented image thumbnails are not implemented here.

## Cinematic entry (first redesign stage)

The new entry uses separate optimized WebP environment and transparent capsule artwork in
`public/art/`, plus real HTML controls. Enter a goal and optionally a first imagined scene;
submitting creates one session and then explores that scene through the existing SSE
endpoint. Constraints remain optional. If the first stream fails, the created session and
unsent scene remain available for retry from Imagination. Session restore remains available
from the entry screen. No live model call is needed to preview the artwork.

The remaining Imagination, Ideas, and Blueprint stages retain their current layouts while
the cinematic redesign advances page by page. Decorative capsule artwork is independent
of extracted image fragments; it does not represent generated user content.

## Metaphor constellation (second redesign stage)

Imagination now uses separate atmospheric artwork and a reusable transparent sphere.
Up to four persisted image fragments appear around the capsule; additional fragments
remain accessible in the complete discoveries panel. Selecting a fragment focuses its
exact saved source quote. The panel retains all hypothesis statuses, revisions and
original messages. Capsule illumination follows the real message-stream run state;
node and persistence status remain visible in the existing agent activity panel.
The orbs are decorative containers for stored labels, not AI-generated illustrations
or confidence scores.

## Idea discovery carousel (third redesign stage)

The Ideas view now shows a cinematic carousel above the existing detailed workspace.
Cards use the persisted idea title, description, image-fragment labels and foundation
status. Browsing with arrow buttons or cards changes only the viewed version; the saved
blueprint selection remains distinct and marked. Version ancestry, source evidence,
comparison and explicit selection stay available in the detailed area below. The
ornament inside each card is decorative, not an AI-generated illustration of that idea.

## Blueprint materialization (fourth redesign stage)

The Blueprint view places the reusable capsule beside a golden glass workspace over
separate atmospheric artwork. The saved idea, brief, MVP scope, suggested architecture,
acceptance criteria, source images and hypothesis provenance remain actual session data.
Supporting material and exact RAG citations stay in the context column. Decorative
connections are visual motifs, not workflow progress or external validation. A missing
or inactive hypothesis still blocks new blueprint generation while saved briefs remain
readable. Long-form sections stack in smaller windows.

The materialization scene now shows up to three real source-image labels beside the
capsule and a separate transparent decorative hologram only when a saved brief exists.
The hologram contains no generated plan data; the actual MVP, architecture, sources,
RAG citations and risks remain in the structured reading area below. Before generation
the visual panel explicitly says that the plan is awaiting creation. The long session
goal is available through a compact disclosure on the Blueprint stage.

## Restored-session shell

Opening a saved session now keeps the cinematic journey navigation and glass
header across Intention, Imagination, Ideas, and Blueprint. The session goal,
constraints, ID and revision remain accessible; switching stages is view-only
and does not call an agent. The saved-session Intention page reuses the capsule
artwork around the persisted goal. The entry screen retains its separate form.

The restored-session header and goal disclosure are compact so the scenic stages
start near the top of the window. The navigation rail has a dedicated gutter and
does not cover stage content. Idea browsing wraps at either end of the saved list,
keeping the current idea centered with neighboring cards on both sides. Wrapping
changes the viewed card only; selecting an idea still requires an explicit action.

The atmospheric artwork is now a single full-window background for each restored
stage. Intention, Imagination, Ideas and Blueprint place their real controls and
readable glass content directly on that environment, without a second framed
landscape inside it. The fixed sidebar sits at the viewport edge with space reserved
for page content at desktop and compact window sizes.

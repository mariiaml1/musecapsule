import { useRef, useState } from "react";
import { ImaginationEntry } from "./ImaginationEntry";
import { NavigationSidebar } from "./components/cinematic/CinematicScene";
import {
  createSession,
  loadSession,
  streamMessage,
  selectIdea,
  streamBlueprint,
  streamIdeas,
  ApiError,
  reviseIdea,
} from "./api";
import type { AgentRunStatus, NodeLifecycleEvent } from "./agent-events";
import type { Session } from "./types";
import "./App.css";
import { AgentActivity } from "./AgentActivity";
import { BlueprintView } from "./BlueprintView";
import { IdeasView } from "./IdeasView";
import {
  GoalSummary,
  IntentionView,
  ImaginationView,
} from "./JourneyViews";
import "./SessionShell.css";
import { restoredStage } from "./journey";
import type { Stage } from "./journey";

export default function App() {
  const entryLock = useRef(false);
  const [stage, setStage] = useState<Stage>("intention");
  const [goal, setGoal] = useState("");
  const [constraints, setConstraints] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [narrative, setNarrative] = useState("");
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agentRunStatus, setAgentRunStatus] = useState<AgentRunStatus>("idle");
  const [completedNodes, setCompletedNodes] = useState<string[]>([]);
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [revisingIdeaId, setRevisingIdeaId] = useState<string | null>(null);

  function handleNodeEvent(event: NodeLifecycleEvent) {
    if (event.event === "node_started") {
      setActiveNode(event.data.node);
      return;
    }

    setCompletedNodes((nodes) => [...nodes, event.data.node]);
    setActiveNode((current) => (current === event.data.node ? null : current));
  }

  async function run(operation: () => Promise<Session>) {
    setLoading(true);
    setError("");

    try {
      const result = await operation();
      setSession(result);
      setStage(restoredStage(result));
      setSessionId(result.id);
      setNarrative("");
      setCompletedNodes([]);
      setActiveNode(null);
      setAgentRunStatus("idle");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateIdeas() {
    if (!session || loading || session.images.length === 0) return;

    const currentSessionId = session.id;

    setLoading(true);
    setError("");
    setCompletedNodes([]);
    setActiveNode(null);
    setAgentRunStatus("running");

    try {
      let result;

      try {
        result = await streamIdeas(currentSessionId, handleNodeEvent);
      } catch (err) {
        setAgentRunStatus("interrupted");
        setError(
          err instanceof Error
            ? err.message
            : "Idea stream interrupted. Reopen the session.",
        );
        return;
      }

      if (result.event === "run_failed") {
        setAgentRunStatus("failed");
        setError(result.data.message);

        if (result.data.code === "session_conflict") {
          try {
            setSession(await loadSession(currentSessionId));
          } catch {
            setError(
              "Session changed, but reloading failed. Open the session again.",
            );
          }
        }

        return;
      }

      setAgentRunStatus("completed");

      try {
        setSession(await loadSession(currentSessionId));
        setStage("ideas");
      } catch {
        setError(
          "Ideas were saved, but reloading failed. Open the session again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectIdea(ideaId: string) {
    if (!session || loading) return;

    setLoading(true);
    setError("");

    try {
      const updated = await selectIdea(session.id, ideaId);
      setSession(updated);
      setStage("blueprint");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Idea selection failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendMessage() {
    if (!session || !narrative.trim() || loading) return;

    await exploreMessage(session.id, narrative);
  }

  async function exploreMessage(currentSessionId: string, text: string) {
    setPendingMessage(text);

    setLoading(true);
    setError("");
    setActiveNode(null);
    setCompletedNodes([]);
    setAgentRunStatus("running");

    try {
      let result;

      try {
        result = await streamMessage(currentSessionId, text, handleNodeEvent);
      } catch (err) {
        // Without a terminal event, persistence remains unconfirmed.
        setAgentRunStatus("interrupted");
        setError(
          err instanceof Error ? err.message : "Agent stream interrupted.",
        );
        return;
      }

      if (result.event === "run_failed") {
        setAgentRunStatus("failed");
        setError(result.data.message);

        if (result.data.code === "session_conflict") {
          try {
            const restored = await loadSession(currentSessionId);
            setSession(restored);
          } catch {
            setError(
              "Session changed, but reloading failed. Open the session again.",
            );
          }
        }

        return;
      }

      setAgentRunStatus("completed");
      setNarrative("");

      try {
        const restored = await loadSession(currentSessionId);
        setSession(restored);
      } catch {
        // Persistence succeeded even if this follow-up read failed.
        setError(
          "Exploration was saved, but reloading failed. Open the session again.",
        );
      }
    } finally {
      setPendingMessage(null);
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (loading || entryLock.current) return;
    if (!goal.trim()) {
      setError("Please enter your goal.");
      return;
    }

    entryLock.current = true;
    setLoading(true);
    setError("");
    const firstScene = narrative;
    try {
      const created = await createSession({
        goal: goal.trim(),
        constraints: constraints.split("\n").map((value) => value.trim()).filter(Boolean),
      });
      // Keep the saved session even if the first exploration fails.
      setSession(created);
      setSessionId(created.id);
      setStage("imagination");
      if (firstScene.trim()) await exploreMessage(created.id, firstScene);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Session creation failed.");
    } finally {
      entryLock.current = false;
      setLoading(false);
    }
  }

  function handleRestore() {
    if (!sessionId.trim()) {
      setError("Please enter a session ID.");
      return;
    }

    void run(() => loadSession(sessionId.trim()));
  }

  async function handleBuildBlueprint() {
    if (!session || !session.selected_idea_id || loading) return;

    const currentSessionId = session.id;

    setLoading(true);
    setError("");
    setCompletedNodes([]);
    setActiveNode(null);
    setAgentRunStatus("running");

    try {
      let result;

      try {
        result = await streamBlueprint(currentSessionId, handleNodeEvent);
      } catch (err) {
        setAgentRunStatus("interrupted");
        setError(
          err instanceof Error
            ? err.message
            : "Blueprint stream interrupted. Reopen the session.",
        );
        return;
      }

      if (result.event === "run_failed") {
        setAgentRunStatus("failed");
        setError(result.data.message);

        if (result.data.code === "session_conflict") {
          try {
            setSession(await loadSession(currentSessionId));
          } catch {
            setError(
              "Session changed, but reloading failed. Open the session again.",
            );
          }
        }

        return;
      }

      setAgentRunStatus("completed");

      try {
        setSession(await loadSession(currentSessionId));
      } catch {
        setError(
          "Blueprint was saved, but reloading failed. Open the session again.",
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleReviseIdea(ideaId: string) {
    if (!session || loading) return;

    const currentSessionId = session.id;

    setLoading(true);
    setRevisingIdeaId(ideaId);
    setError("");
    setCompletedNodes([]);
    setActiveNode(null);
    setAgentRunStatus("idle");

    try {
      const updated = await reviseIdea(currentSessionId, ideaId);
      setSession(updated);
      setStage("ideas");
      return updated.ideas.find(
        (idea) => idea.previous_idea_id === ideaId &&
          !session.ideas.some((previous) => previous.id === idea.id),
      )?.id;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Idea revision failed.",
      );

      if (err instanceof ApiError && err.status === 409) {
        try {
          setSession(await loadSession(currentSessionId));
        } catch {
          setError(
            "Session changed, but reloading failed. Open the session again.",
          );
        }
      }
    } finally {
      setRevisingIdeaId(null);
      setLoading(false);
    }
  }

  const restoreControls = (
        <details className="restore">
          <summary>Continue an exploration</summary>
          <label htmlFor="session">Session ID</label>
          <input
            id="session"
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
          />
          <button
            className="secondary"
            onClick={handleRestore}
            disabled={loading}
          >
            Open session
          </button>
        </details>
  );

  if (!session && stage === "intention") {
    return <ImaginationEntry
      goal={goal} narrative={narrative} constraints={constraints}
      onGoal={setGoal} onNarrative={setNarrative} onConstraints={setConstraints}
      onCreate={() => void handleCreate()} loading={loading} error={error}
      restore={restoreControls}
    />;
  }

  return (
    <main className={`app-shell session-shell session-stage-${stage}`}>
      <NavigationSidebar stage={stage} hasSession={!!session} onNavigate={setStage} />
      <header className="app-header session-header">
        <div className="session-brand">
          <span className="eyebrow">AI IMAGINATION ENGINE</span>
          <h1>MuseCapsule <span>AI</span></h1>
          <p>Where imagination becomes engineering.</p>
        </div>
        <div className="session-header-tools">
          <p className="session-stage-label">{stage[0].toUpperCase() + stage.slice(1)} <span aria-hidden="true">✦</span></p>
          {restoreControls}
        </div>
      </header>
      {session && <GoalSummary session={session} compact={stage === "blueprint"} />}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {loading && (!pendingMessage || stage !== "imagination") && (
        <p role="status" className="muted">
          {revisingIdeaId
            ? "Revising your idea…"
            : agentRunStatus === "running"
              ? "Your imagination is taking shape…"
              : "Saving or loading your session…"}
        </p>
      )}
      {stage === "intention" && (
        <IntentionView
          session={session}
          goal={goal}
          constraints={constraints}
          onGoal={setGoal}
          onConstraints={setConstraints}
          onCreate={handleCreate}
          loading={loading}
          onContinue={() => setStage("imagination")}
        />
      )}
      {session && stage === "imagination" && (
        <ImaginationView
          key={session.id}
          pendingMessage={pendingMessage}
          activeNode={activeNode}
          runStatus={agentRunStatus}
          session={session}
          narrative={narrative}
          onNarrative={setNarrative}
          onSend={handleSendMessage}
          loading={loading}
          onIdeas={() => setStage("ideas")}
          onGenerate={handleGenerateIdeas}
        />
      )}
      {session && stage === "ideas" && (
        <IdeasView
          key={session.id}
          session={session}
          loading={loading}
          onGenerate={handleGenerateIdeas}
          onSelect={handleSelectIdea}
          onRevise={handleReviseIdea}
          onBlueprint={() => setStage("blueprint")}
        />
      )}
      {session && stage === "blueprint" && (
        <BlueprintView
          session={session}
          loading={loading}
          onBuild={handleBuildBlueprint}
          onIdeas={() => setStage("ideas")}
        />
      )}
      <AgentActivity
        completedNodes={completedNodes}
        activeNode={activeNode}
        agentRunStatus={agentRunStatus}
      />
    </main>
  );
}

import type { ReactNode } from "react";
import { AmbientParticles, CinematicBackground, GlowButton, JourneyIcon, MuseCapsule, NavigationSidebar } from "./components/cinematic/CinematicScene";
import "./ImaginationEntry.css";

type Props = {
  goal: string;
  narrative: string;
  constraints: string;
  onGoal: (value: string) => void;
  onNarrative: (value: string) => void;
  onConstraints: (value: string) => void;
  onCreate: () => void;
  loading: boolean;
  error: string;
  restore: ReactNode;
};

/** Collect an intention and an optional first scene without changing API contracts. */
export function ImaginationEntry(props: Props) {
  return <main className="cinematic-entry">
    <CinematicBackground />
    <AmbientParticles />
    <NavigationSidebar stage="intention" hasSession={false} onNavigate={() => {}} />
    <header className="entry-heading"><a href="#entry-form" className="entry-skip">Skip to your imagination</a><p className="entry-brand">MuseCapsule <span>AI</span></p><h1>Where imagination<br /> becomes engineering.</h1><p>A scene. A possibility. Something only you could imagine.</p></header>
    <div className="entry-restore">{props.restore}</div>
    <form id="entry-form" className="entry-composition" onSubmit={(event) => { event.preventDefault(); props.onCreate(); }} aria-label="Begin your creative journey" aria-busy={props.loading}>
      <div className="entry-capsule"><MuseCapsule state={props.loading ? "processing" : "idle"} /></div>
      <div className="entry-field entry-narrative"><label htmlFor="entry-narrative"><JourneyIcon kind="feather" /><span>What do you imagine?<small>A scene, a metaphor, a little wonder.</small></span></label><textarea id="entry-narrative" value={props.narrative} onChange={(event) => props.onNarrative(event.target.value)} disabled={props.loading} placeholder="A little bunny crosses a field of glowing grass…" rows={3} /><span className="entry-field-hint">Or let the scene come to you later.</span></div>
      <div className="entry-field entry-goal"><label htmlFor="goal"><JourneyIcon kind="target" /><span>What would you like to create?<small>Your goal gives imagination a direction.</small></span></label><textarea id="goal" value={props.goal} onChange={(event) => props.onGoal(event.target.value)} disabled={props.loading} placeholder="An unusual AI-agent portfolio project…" required rows={3} /></div>
      <div className="entry-actions"><GlowButton type="submit" disabled={props.loading}>{props.loading ? "Opening your journey…" : <>Begin your journey <span aria-hidden="true">✦</span></>}</GlowButton><details className="entry-constraints"><summary>Add constraints <span>(optional)</span></summary><label htmlFor="constraints">Constraints (one per line)</label><textarea id="constraints" value={props.constraints} onChange={(event) => props.onConstraints(event.target.value)} disabled={props.loading} rows={3} placeholder={"Solo development\nSmall MVP"} /></details>{props.loading && <p role="status">Creating your session…</p>}{props.error && <p role="alert" className="entry-error">{props.error}</p>}</div>
    </form>
    <footer className="entry-footer">IMAGINE <span>✧</span> EXPLORE <span>✧</span> CREATE</footer>
  </main>;
}

import type { CSSProperties } from "react";
import type { Session } from "./types";
import { MuseCapsule } from "./components/cinematic/CinematicScene";
import { foundationLabels, getIdeaFoundation } from "./idea-versions";

/** Browsing changes only the viewed card; saved selection remains explicit. */
export function IdeaCarousel({ session, viewedId, onView }: { session: Session; viewedId: string; onView: (id: string) => void }) {
  const ideas = session.ideas;
  const index = Math.max(0, ideas.findIndex((idea) => idea.id === viewedId));
  const radius = Math.min(2, Math.floor((ideas.length - 1) / 2));
  const visible = Array.from({ length: radius * 2 + 1 }, (_, position) => {
    const offset = position - radius;
    return { idea: ideas[(index + offset + ideas.length) % ideas.length], offset };
  });
  return <section className="idea-carousel" aria-label="Idea discovery carousel">
    <p className="idea-carousel-progress">Viewing {index + 1} of {ideas.length} saved ideas · {session.selected_idea_id ? "Selection saved separately" : "No idea selected yet"}</p>
    <div className="idea-carousel-cards">{visible.map(({ idea, offset }) => {
        const selected = idea.id === session.selected_idea_id;
        const labels = idea.image_ids.map((id) => session.images.find((image) => image.id === id)?.label ?? "Image unavailable");
        return <button type="button" key={idea.id} className={`cinematic-idea-card ${offset === 0 ? "is-current" : ""} ${selected ? "is-chosen" : ""}`}
          style={{ "--card-position": offset } as CSSProperties} aria-label={`View idea ${idea.title}`}
          aria-current={offset === 0 ? "true" : undefined} onClick={() => onView(idea.id)}>
          <span className="cinematic-card-index">{selected ? "SELECTED FOR BLUEPRINT" : "PRODUCT IDEA"}</span>
          <span className="cinematic-card-art" aria-hidden="true" /><strong>{idea.title}</strong>
          <span className="cinematic-card-description">{idea.description}</span>
          <span className="cinematic-card-basis">Inspired by {labels.length ? labels.join(" · ") : "unlinked source images"}</span>
          <span className="cinematic-card-foundation">{foundationLabels[getIdeaFoundation(idea, session)]}</span>
          <span className="cinematic-card-action">{offset === 0 ? "Exploring this idea" : "Explore idea"}</span>
        </button>;
      })}</div>
    <button type="button" className="idea-carousel-arrow previous" aria-label="Previous idea" disabled={ideas.length < 2} onClick={() => onView(ideas[(index - 1 + ideas.length) % ideas.length].id)}>‹</button>
    <button type="button" className="idea-carousel-arrow next" aria-label="Next idea" disabled={ideas.length < 2} onClick={() => onView(ideas[(index + 1) % ideas.length].id)}>›</button>
    <div className="idea-carousel-capsule"><MuseCapsule /></div>
    <p className="idea-carousel-note">Ideas are AI proposals. Choose a version below when you’re ready.</p>
  </section>;
}

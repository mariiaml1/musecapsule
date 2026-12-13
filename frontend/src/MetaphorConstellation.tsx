import { MuseCapsule } from "./components/cinematic/CinematicScene";
import type { Session } from "./types";

/** Display only saved image fragments; constellation edges denote source relationships. */
export function MetaphorConstellation({ session, selectedImageId, onSelect, processing }: {
  session: Session;
  selectedImageId: string | null;
  onSelect: (id: string) => void;
  processing: boolean;
}) {
  const visible = session.images.slice(0, 4);
  return <section className="metaphor-constellation" aria-label="Metaphor constellation">
    <div className="constellation-capsule"><MuseCapsule state={processing ? "processing" : "idle"} /></div>
    {visible.map((fragment, index) => <button key={fragment.id} type="button"
      className={`symbol-orb orb-position-${index}`}
      aria-label={`Explore ${fragment.label}`}
      aria-pressed={fragment.id === selectedImageId}
      onClick={() => onSelect(fragment.id)}>
      <span className="orb-art" aria-hidden="true" />
      <span className="orb-label">{fragment.label}</span>
    </button>)}
    {session.images.length > visible.length && <p className="constellation-more">+{session.images.length - visible.length} more in discoveries</p>}
    {!session.images.length && <p className="constellation-empty">Your symbols will emerge from saved scenes.</p>}
  </section>;
}

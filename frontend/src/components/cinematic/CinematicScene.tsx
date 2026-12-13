import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import type { Stage } from "../../journey";
import { stages } from "../../journey";
import "../../styles/tokens.css";
import "./cinematic.css";

export function JourneyIcon({ kind }: { kind: Stage | "feather" | "target" }) {
  const paths = {
    intention: "M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10",
    imagination: "m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5ZM20 2v4m-2-2h4",
    ideas: "m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5",
    blueprint: "m12 2 9 5v10l-9 5-9-5V7Zm-9 5 9 5 9-5M12 12v10M12 2v10",
    feather: "M4 21 17 5M7 17C1 7 14 1 21 2c0 9-5 18-14 15Zm0 0 7-1M11 12l6-1",
    target: "M20 12a8 8 0 1 1-8-8m4 8a4 4 0 1 1-4-4m0 4L22 2m-5 0v5h5",
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[kind]} /></svg>;
}

export function CinematicBackground() {
  return <div className="cinematic-background" aria-hidden="true"><img src="/art/entry-world.webp" alt="" fetchPriority="high" width="1672" height="941" /></div>;
}

export function AmbientParticles() {
  return <div className="ambient-particles" aria-hidden="true">{Array.from({ length: 16 }, (_, index) => <i key={index} style={{ "--x": `${12 + (index * 37) % 78}%`, "--y": `${17 + (index * 23) % 69}%`, "--delay": `${index * -0.7}s` } as CSSProperties} />)}</div>;
}

export function MuseCapsule({ state = "idle" }: { state?: "idle" | "processing" }) {
  return <div className="muse-capsule" data-state={state} aria-hidden="true"><div className="capsule-aura" /><img src="/art/muse-capsule.webp" alt="" width="1086" height="1448" fetchPriority="high" /><div className="capsule-orbit" /></div>;
}

export function GlassPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`glass-panel ${className}`}>{children}</div>;
}

export function GlowButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className={`glow-button ${props.className ?? ""}`} />;
}

export function NavigationSidebar({ stage, hasSession, onNavigate }: { stage: Stage; hasSession: boolean; onNavigate: (stage: Stage) => void }) {
  return <nav className="cinematic-nav" aria-label="Creative journey"><div className="nav-emblem" aria-hidden="true">✦</div>{stages.map((item) => <button key={item} type="button" aria-label={item[0].toUpperCase() + item.slice(1)} aria-current={stage === item ? "page" : undefined} disabled={!hasSession && item !== "intention"} onClick={() => onNavigate(item)}><JourneyIcon kind={item} /><span>{item[0].toUpperCase() + item.slice(1)}</span></button>)}</nav>;
}

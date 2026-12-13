import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "../src/App";
import * as api from "../src/api";
import type { Session } from "../src/types";

vi.mock("../src/api", async () => ({ ...await vi.importActual<typeof import("../src/api")>("../src/api"), createSession: vi.fn(), streamMessage: vi.fn(), loadSession: vi.fn() }));
vi.mock("../src/AgentFlow", () => ({ AgentFlow: () => <div /> }));
const session: Session = { id: "new-session", revision: 0, intent: { goal: "Build a creative tool", constraints: [] }, messages: [], images: [], hypotheses: [], ideas: [], selected_idea_id: null, briefs: [] };
beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);
function enter() {
  render(<App />);
  fireEvent.change(screen.getByLabelText(/What do you imagine/), { target: { value: "  A note floats into a capsule.  " } });
  fireEvent.change(screen.getByLabelText(/What would you like to create/), { target: { value: "Build a creative tool" } });
  fireEvent.click(screen.getByRole("button", { name: /Begin your journey/ }));
}
it("creates one session then explores the original scene once", async () => {
  vi.mocked(api.createSession).mockResolvedValue(session);
  vi.mocked(api.streamMessage).mockResolvedValue({ event: "session_completed", data: { session_id: session.id, revision: 1 } });
  vi.mocked(api.loadSession).mockResolvedValue({ ...session, revision: 1, messages: [{ id: "m1", role: "user", text: "  A note floats into a capsule.  " }] });
  enter();
  await waitFor(() => expect(api.loadSession).toHaveBeenCalledWith(session.id));
  expect(api.createSession).toHaveBeenCalledTimes(1);
  expect(api.streamMessage).toHaveBeenCalledExactlyOnceWith(session.id, "  A note floats into a capsule.  ", expect.any(Function));
});
it("preserves the created session and narrative after an interrupted first exploration", async () => {
  vi.mocked(api.createSession).mockResolvedValue(session);
  vi.mocked(api.streamMessage).mockRejectedValue(new Error("Stream interrupted"));
  enter();
  await screen.findByRole("alert");
  expect(screen.getByRole("alert").textContent).toContain("Stream interrupted");
  expect((screen.getByLabelText("Your imagined scene or next detail") as HTMLTextAreaElement).value).toBe("  A note floats into a capsule.  ");
  expect(api.createSession).toHaveBeenCalledTimes(1);
  expect(api.streamMessage).toHaveBeenCalledTimes(1);
  expect(api.loadSession).not.toHaveBeenCalled();
});
it("retains both fields when session creation fails and never starts inference", async () => {
  vi.mocked(api.createSession).mockRejectedValue(new Error("Service unavailable"));
  enter();
  await screen.findByRole("alert");
  expect((screen.getByLabelText(/What do you imagine/) as HTMLTextAreaElement).value).toContain("A note floats");
  expect((screen.getByLabelText(/What would you like to create/) as HTMLTextAreaElement).value).toBe("Build a creative tool");
  expect(api.streamMessage).not.toHaveBeenCalled();
});
it("blocks duplicate submission while creating the session", async () => {
  vi.mocked(api.createSession).mockReturnValue(new Promise(() => {}));
  enter();
  fireEvent.submit(screen.getByRole("form", { name: "Begin your creative journey" }));
  expect(api.createSession).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("status").textContent).toContain("Creating your session");
});

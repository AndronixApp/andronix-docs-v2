// Empty-state starter questions (owner 2026-11-30): tap-to-ask cards under the welcome. A tap sends
// the text exactly like a typed message. Analytics get only the card's index, never the text.
import type { Entry } from "./events";

export type StarterIcon = "warning" | "monitor" | "receipt" | "compass" | "report";
export type Starter = { text: string; icon: StarterIcon };

export const START_TITLE = "Ask the Andronix assistant";
export const START_SUBTITLE = "It answers from the Andronix docs and known issues, and links the page it used. Covers Andronix and the Linux it installs.";

const STUCK: Starter = { text: "My Linux install is stuck or failed", icon: "warning" };
const DESKTOP: Starter = { text: "The desktop won't start or shows a black screen", icon: "monitor" };
const RESTORE: Starter = { text: "How do I restore a purchase?", icon: "receipt" };
const PICK: Starter = { text: "Which distro and desktop should I pick?", icon: "compass" };
const WHY_FAILED: Starter = { text: "Why did my install fail?", icon: "report" };

/** At most 4 (the event's index is 0-3). */
export function startersFor(entry: Entry): Starter[] {
  if (entry === "app_install_failed") return [WHY_FAILED, DESKTOP, PICK];
  return [STUCK, DESKTOP, RESTORE, PICK];
}

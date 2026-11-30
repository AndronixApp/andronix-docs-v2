import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { startersFor, START_SUBTITLE, START_TITLE } from "./starters.ts";
import { CHAT_PAGE_EVENTS } from "../../lib/chat-contract/page-events.mjs";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

test("starters: default list for docs, discord and app_help", () => {
  const want = ["My Linux install is stuck or failed", "The desktop won't start or shows a black screen", "How do I restore a purchase?", "Which distro and desktop should I pick?"];
  for (const e of ["docs", "discord", "app_help"] as const) assert.deepEqual(startersFor(e).map((s) => s.text), want);
});

test("starters: a failed install leads with why it failed", () => {
  const list = startersFor("app_install_failed");
  assert.equal(list[0].text, "Why did my install fail?");
  assert.equal(list.length, 3);
});

test("starters: at most 4 (the event index is 0-3), no emojis anywhere in the copy", () => {
  const emoji = /\p{Extended_Pictographic}/u;
  for (const e of ["docs", "discord", "app_help", "app_install_failed"] as const) {
    const list = startersFor(e);
    assert.ok(list.length >= 3 && list.length <= 4);
    for (const s of list) assert.doesNotMatch(s.text, emoji);
  }
  assert.doesNotMatch(START_TITLE + START_SUBTITLE, emoji);
});

test("a tap sends the text through the typed path and tracks only entry/index", () => {
  const view = read("./chat-view.tsx");
  assert.match(view, /events\.track\("chat_starter_tapped", \{ index \}\);\s*send\(s\.text\);/);
  assert.match(view, /disabled=\{running \|\| ended \|\| uploading \|\| cooling \|\| sending\}/, "disabled while the composer can't send");
  // the empty state (and the cards) goes once the conversation starts
  assert.match(view, /\{messages\.length === 0 && !limit && \(\s*<Appear key="intro"/);
});

test("chat_starter_tapped is a page event in the vendored schema, with index only (no text)", () => {
  assert.ok(CHAT_PAGE_EVENTS.includes("chat_starter_tapped"));
  const schema = JSON.parse(read("../../lib/chat-contract/chat-events.schema.json"));
  const def = schema.$defs.chat_starter_tapped;
  assert.equal(def["x-sender"], "page");
  const props = def.properties.properties;
  assert.deepEqual(Object.keys(props.properties).sort(), ["entry", "index", "surface"]);
  assert.equal(props.additionalProperties, false);
  assert.equal(props.properties.index.maximum, 3);
});

test("starter icons are inline Phosphor paths, buttons have no other icon family", () => {
  const ui = read("./start-screen.tsx");
  assert.match(ui, /viewBox="0 0 256 256"/);
  assert.doesNotMatch(ui, /lucide-react/);
});

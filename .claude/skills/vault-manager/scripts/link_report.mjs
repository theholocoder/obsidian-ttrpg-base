#!/usr/bin/env node
// Link health report for the Driftways Obsidian vault. No dependencies.
//
//   node link_report.mjs [section...] [--vault <path>] [--json] [--min <n>]
//
// Sections (default: summary of all):
//   unresolved          [[links]] whose target note doesn't exist, most referenced first
//   duplicates          note names that exist twice (links to them are ambiguous)
//   orphans             lore notes nothing links to
//   mentions <Name...>  plain-text mentions of these notes that aren't linked yet
//   backlinks <Name>    notes linking to <Name>
//
// --min <n>  only list unresolved targets referenced at least n times (default 1)

import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const json = args.includes("--json");
if (json) args.splice(args.indexOf("--json"), 1);
const minRefs = Number(flag("--min") ?? 1);
const here = dirname(fileURLToPath(import.meta.url));
const VAULT = resolve(flag("--vault") ?? process.env.DRIFTWAYS_VAULT ?? join(here, "../../../.."));

const SKIP_DIRS = new Set([".git", ".obsidian", ".opencode", ".claude", ".trash", "node_modules", "tools", "z_Templates"]);
const LORE_DIRS = ["1. Groupes", "2. Univers", "3. Mécaniques"];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith(".md")) out.push(p);
  }
  return out;
}

const norm = (s) => s.normalize("NFC").toLowerCase().trim();

function frontmatterAliases(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return [];
  const block = m[1].match(/^aliases:(.*)\n((?:\s+-.*\n?)*)/m);
  if (!block) return [];
  const inline = block[1].trim();
  if (inline.startsWith("[")) {
    return inline.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
  }
  return [...block[2].matchAll(/-\s*(.+)/g)].map((x) => x[1].trim().replace(/^["']|["']$/g, "")).filter(Boolean);
}

const LINK_RE = /!?\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|([^\]]*))?\]\]/g;
const NON_NOTE_EXT = /\.(png|jpe?g|webp|gif|svg|m4a|mp3|ogg|wav|pdf|canvas|mp4|webm)$/i;

const files = walk(VAULT);
const notes = files.map((p) => {
  const text = readFileSync(p, "utf8");
  const name = basename(p, ".md");
  return { path: relative(VAULT, p), name, text, aliases: frontmatterAliases(text) };
});

// name/alias -> notes
const index = new Map();
for (const n of notes) {
  for (const key of [n.name, ...n.aliases]) {
    const k = norm(key);
    if (!index.has(k)) index.set(k, []);
    if (!index.get(k).includes(n)) index.get(k).push(n);
  }
}

function resolveTarget(raw) {
  const target = raw.replace(/\\"/g, '"').replace(/\\$/, "").trim();
  if (!target || target.includes("${") || NON_NOTE_EXT.test(target)) return { skip: true };
  const bare = basename(target).replace(/\.md$/, "");
  if (target.includes("/")) {
    const want = norm(target.replace(/\.md$/, ""));
    const exact = notes.find((n) => norm(n.path.replace(/\.md$/, "")) === want);
    if (exact) return { note: exact, name: bare };
  }
  const hits = index.get(norm(bare)) ?? [];
  return { note: hits[0], name: bare, ambiguous: hits.length > 1 };
}

const unresolved = new Map(); // name -> Set(path)
const inbound = new Map(); // note path -> Set(path)
for (const n of notes) {
  for (const m of n.text.matchAll(LINK_RE)) {
    const r = resolveTarget(m[1]);
    if (r.skip) continue;
    if (r.note) {
      if (r.note.path === n.path) continue;
      if (!inbound.has(r.note.path)) inbound.set(r.note.path, new Set());
      inbound.get(r.note.path).add(n.path);
    } else {
      if (!unresolved.has(r.name)) unresolved.set(r.name, new Set());
      unresolved.get(r.name).add(n.path);
    }
  }
}

const sections = {
  unresolved() {
    return [...unresolved.entries()]
      .map(([name, from]) => ({ name, refs: from.size, from: [...from].sort() }))
      .filter((u) => u.refs >= minRefs)
      .sort((a, b) => b.refs - a.refs || a.name.localeCompare(b.name));
  },
  duplicates() {
    const byName = new Map();
    for (const n of notes) {
      const k = norm(n.name);
      byName.set(k, [...(byName.get(k) ?? []), n.path]);
    }
    return [...byName.values()].filter((p) => p.length > 1);
  },
  orphans() {
    return notes
      .filter((n) => LORE_DIRS.some((d) => n.path.startsWith(d + "/")) && !inbound.has(n.path))
      .filter((n) => !n.path.startsWith("3. Mécaniques/Ascendances/"))
      .map((n) => n.path)
      .sort();
  },
  mentions(names) {
    if (!names.length) throw new Error("mentions needs at least one note name");
    return names.map((wanted) => {
      const r = resolveTarget(wanted);
      const terms = r.note ? [r.note.name, ...r.note.aliases] : [wanted];
      const res = terms.map((t) => new RegExp(`(?<![\\p{L}\\p{N}\\[|/])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "gu"));
      const hits = [];
      for (const n of notes) {
        if (r.note && n.path === r.note.path) continue;
        const body = n.text.replace(/^---\n[\s\S]*?\n---/, "");
        body.split("\n").forEach((line, i) => {
          const stripped = line.replace(LINK_RE, (s) => " ".repeat(s.length)).replace(/`[^`]*`/g, "");
          if (res.some((re) => (re.lastIndex = 0, re.test(stripped)))) hits.push({ path: n.path, line: i + 1, text: line.trim().slice(0, 160) });
        });
      }
      return { name: wanted, note: r.note?.path ?? null, hits };
    });
  },
  backlinks([name]) {
    const r = resolveTarget(name ?? "");
    if (!r.note) return { name, note: null, from: [...(unresolved.get(r.name) ?? [])] };
    return { name, note: r.note.path, from: [...(inbound.get(r.note.path) ?? [])].sort() };
  },
};

const [section, ...rest] = args;
let out;
if (!section) {
  out = {
    vault: VAULT,
    notes: notes.length,
    unresolved: sections.unresolved().map(({ name, refs }) => `${refs}× ${name}`),
    duplicates: sections.duplicates(),
    orphans: sections.orphans(),
  };
} else if (sections[section]) {
  out = sections[section](rest);
} else {
  console.error(`Unknown section "${section}". Use: ${Object.keys(sections).join(", ")}`);
  process.exit(1);
}

if (json) {
  console.log(JSON.stringify(out, null, 2));
} else if (!section) {
  console.log(`Vault: ${out.vault} (${out.notes} notes)\n`);
  console.log(`Unresolved links (${out.unresolved.length}):\n  ${out.unresolved.join("\n  ") || "none"}\n`);
  console.log(`Duplicate names (${out.duplicates.length}):\n  ${out.duplicates.map((d) => d.join("  |  ")).join("\n  ") || "none"}\n`);
  console.log(`Orphan lore notes (${out.orphans.length}):\n  ${out.orphans.join("\n  ") || "none"}`);
} else if (section === "unresolved") {
  for (const u of out) console.log(`${u.refs}× ${u.name}\n    ${u.from.join("\n    ")}`);
} else if (section === "mentions") {
  for (const m of out) {
    console.log(`${m.name}${m.note ? ` (${m.note})` : " (no note yet)"}: ${m.hits.length} unlinked mention(s)`);
    for (const h of m.hits) console.log(`    ${h.path}:${h.line}  ${h.text}`);
  }
} else {
  console.log(Array.isArray(out) ? out.map((x) => (Array.isArray(x) ? x.join("  |  ") : x)).join("\n") : JSON.stringify(out, null, 2));
}

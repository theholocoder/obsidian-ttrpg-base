import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

/** Vault root: $DRIFTWAYS_VAULT, else three levels above this file (tools/driftways-mcp/src). */
export const VAULT_ROOT = process.env.DRIFTWAYS_VAULT
  ? path.resolve(process.env.DRIFTWAYS_VAULT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

export const FOLDERS = {
  adversaries: "3. Mécaniques/Adversaries",
  environments: "3. Mécaniques/Environments",
  items: "3. Mécaniques/Items",
  characters: "2. Univers/Personnages",
} as const;

/** Same rule as the vault's Templater templates: lowercase, spaces to underscores. */
export function noteId(name: string): string {
  return name.trim().toLowerCase().replace(/ /g, "_");
}

export function fileNameFor(name: string): string {
  const cleaned = name.replace(/[\\/:*?"<>|#^[\]]/g, "").replace(/\s+/g, " ").trim();
  if (!cleaned) throw new Error(`Cannot derive a file name from "${name}".`);
  return `${cleaned}.md`;
}

export type WriteResult = { path: string; written: boolean; content: string };

export function writeNote(
  folder: string,
  name: string,
  content: string,
  opts: { overwrite?: boolean; dryRun?: boolean } = {},
): WriteResult {
  const rel = path.join(folder, fileNameFor(name));
  const abs = path.join(VAULT_ROOT, rel);
  if (opts.dryRun) return { path: rel, written: false, content };
  if (existsSync(abs) && !opts.overwrite) {
    throw new Error(`"${rel}" already exists. Pass overwrite: true to replace it, or pick another name.`);
  }
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, content, "utf8");
  return { path: rel, written: true, content };
}

export function listNotes(folder: string): string[] {
  const abs = path.join(VAULT_ROOT, folder);
  if (!existsSync(abs)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(abs, { withFileTypes: true, recursive: true })) {
    if (entry.isFile() && entry.name.endsWith(".md")) {
      out.push(path.relative(VAULT_ROOT, path.join(entry.parentPath, entry.name)));
    }
  }
  return out.sort();
}

export function readNote(relPath: string): string {
  return readFileSync(path.join(VAULT_ROOT, relPath), "utf8");
}

/** Parses the first ```daggerheart block of a note (BeastVault format). */
export function parseStatblock(markdown: string): Record<string, unknown> | null {
  const m = markdown.match(/```daggerheart\s*\n([\s\S]*?)```/);
  if (!m) return null;
  const data = YAML.parse(m[1]);
  return data && typeof data === "object" ? (data as Record<string, unknown>) : null;
}

/** Resolves a note by file name (with or without .md) or by statblock name, case-insensitive. */
export function findNote(folder: string, name: string): string | null {
  const wanted = name.trim().toLowerCase().replace(/\.md$/, "");
  const notes = listNotes(folder);
  const byFile = notes.find((p) => path.basename(p, ".md").toLowerCase() === wanted);
  if (byFile) return byFile;
  for (const p of notes) {
    const block = parseStatblock(readNote(p));
    if (typeof block?.name === "string" && block.name.toLowerCase() === wanted) return p;
  }
  return null;
}

export function frontmatter(fields: Record<string, unknown>): string {
  return `---\n${YAML.stringify(fields, { lineWidth: 0 })}---\n`;
}

export function statblock(data: Record<string, unknown>): string {
  return "```daggerheart\n" + YAML.stringify(data, { lineWidth: 0, blockQuote: "literal" }) + "```\n";
}

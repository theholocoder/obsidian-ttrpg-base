---
name: vault-manager
description: Keeps the Driftways Obsidian vault connected and tidy. Adds missing [[wikilinks]], creates notes for things that several notes mention but nobody has written yet (planets, factions, NPCs, events), fills frontmatter from the vault's templates, and reports broken links, duplicate names and orphan notes. Use it whenever a note is created or edited in the vault, when the GM asks to "link", "connect", "clean up", "organize" or "make a note for" something, after a session to wire new names into the lore, or when another skill (session prep, worldbuilding) is about to write notes. It is the authority on folders, frontmatter, file names and link syntax in this vault.
---

# Vault manager

The vault is the GM's memory between sessions. Its value is in the links: during a session the GM clicks from the session note to an NPC to their faction to a planet, and every dead end ("note doesn't exist") or missing link costs them seconds at the table. Your job is to keep that web complete and consistent, without inventing lore.

## Ground rules

- **Canon first.** Read `AGENTS.md` and the relevant notes in `2. Univers/` before writing. Never contradict a note; if two notes disagree, report it to the GM instead of choosing.
- **What you may change on your own in existing notes:** wikilinks only. That means turning a plain mention into `[[Name]]` or `[[Name|text]]`, and adding links to frontmatter link lists (`associates`, `location`, `faction`, `leaders`, `characters`, `locations`…). Any change to prose, facts or other fields needs the GM's OK first.
- **New notes** are fine to create when the GM asks for them or when a workflow below calls for them. Their content comes from what the vault already says, never from invention. Mark gaps with `> [!todo]` so the GM sees what is missing.
- Vault prose is in **French with correct accents**, UTF-8. Daggerheart stat blocks are in English (see the `daggerheart` skill).
- Stat block notes (adversaries, environments, items) are written by the driftways MCP tools; don't create them by hand.

## The link report

`scripts/link_report.mjs` scans the vault (Node, no dependencies; run from anywhere):

```sh
node .claude/skills/vault-manager/scripts/link_report.mjs                 # summary: unresolved, duplicates, orphans
node .claude/skills/vault-manager/scripts/link_report.mjs unresolved --min 2  # missing notes referenced by ≥ 2 notes, with sources
node .claude/skills/vault-manager/scripts/link_report.mjs mentions "Six" Altaris  # plain-text mentions not yet linked
node .claude/skills/vault-manager/scripts/link_report.mjs backlinks Talys
```

It resolves links the way Obsidian does (by file name or alias, path-qualified when given) and skips images, audio and Templater placeholders. `mentions` is case-sensitive on purpose: proper nouns are capitalized and common words aren't ("Six" the robot vs "six bras"). Still read each hit before linking it.

## Conventions

`references/conventions.md` maps every note type to its folder, template, frontmatter and tags, and covers link syntax. Read it before creating any note or editing frontmatter.

The short version:

- File name = the note's display name (`Mémé Varka.md`); `id` = name lowercased with spaces → `_`.
- Create notes from the matching template in `z_Templates/`, replacing every Templater expression (`<% … %>`) with its value. Keep the Meta Bind / Dataview blocks: the GM's layout depends on them.
- Link with `[[Name]]`. Use `[[Name|display]]` for a different display text, and `[[path/Name|Name]]` only when two notes share a name.
- Frontmatter links are quoted strings: `- "[[Mycelus Rift]]"`; a name containing `"` uses single quotes: `- '[[Rusk "le Ferailleur"]]'`.

## Workflows

### Link pass (one note, or every note touched in this session)

1. List candidate names: existing note names and aliases that appear in the note (`mentions`), plus names in the note that have no note yet.
2. Link the **first** mention in each section (not every occurrence; the GM reads these mid-game and a wall of links is noise). Inside callouts, keep the existing `> ` prefixes.
3. Fill obvious frontmatter link lists. Example: an NPC note that says she runs a stall in Dustfall gets `location: ["[[Dustfall]]"]`. Only when the text states it.
4. Report what you linked, and the names you left unlinked because no note exists.

### Hub notes for things everybody mentions

When a name is referenced by two or more notes but has no note (`unresolved --min 2`), it deserves one. That's how the vault grows organically.

1. Read every referencing note (the report lists them) and collect what each one says about the subject.
2. Pick the type (planet, organization, NPC, event…) from that evidence. If the type or folder is ambiguous, ask.
3. Create the note from the template, in the folder the conventions give. Body:
   - a bullet list of facts, each ending with the source link (`… [[Intrigue]]`), so the GM can trace every claim;
   - `> [!todo]` lines for the obvious gaps ("Aucune description physique dans le vault").
   See `2. Univers/Galaxie/Andromeda/Talys.md` for the pattern.
4. Don't invent. If the evidence is a single table row, the note is a short stub, and that's fine.
5. Before creating anything, check aliases and near-duplicates (`Rital` vs `Rital (IA)`, `Astréa` vs `Astrea`), and ask the GM about these.

### Health report

Run the summary and give the GM a short, prioritized list:

1. Unresolved links with many references (hub-note candidates).
2. Suspected template leftovers: a value that appears in many notes of the same type but has no note. Example: `region: "[[Nyssor]]"` in 16 NPC notes is the PNJ template's default, not lore. Ask before "fixing" these.
3. Duplicate names (ambiguous links).
4. Orphan lore notes (nothing links to them).
5. Spelling variants that split links (`Kephri`/`Khepri`, `Drift`/`DRIFT`).

Offer the fixes; apply link-only fixes directly, and ask for everything else.

## When another skill writes notes

Session prep, worldbuilding or statblock work often creates several notes at once. Afterwards:

- link every new note from at least one existing note (usually the session note or a parent location/faction), so nothing is orphaned;
- add backlinks in frontmatter lists where the relationship is explicit (an NPC's `faction` and the faction's members are mentioned);
- run `unresolved` on the new names to confirm everything resolves.

## Finish with a change list

End every run with the files created and the files modified (link-only or not), so the GM can review them in Obsidian or in git.

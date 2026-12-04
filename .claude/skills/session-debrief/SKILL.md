---
name: session-debrief
description: Post-session pass for Driftways. Turns a raw session transcript (z_Assets/transcripts/) into a corrected, speaker-attributed transcript, asks the GM a short list of targeted questions about what matters, then writes the session note's `## Notes` callouts, `resume` and follow-up TODOs. Use it whenever the GM drops a transcript, says a session just ended, asks to "nettoyer/corriger le transcript", "qui a dit quoi", "faire le résumé" or "remplir les notes de session", even if they only mention one of these steps.
---

# Session debrief

After a session the GM has a raw transcript and a session note full of planned beats. Your job is to turn the transcript into a record of **what actually happened**, with as little of the GM's time as possible. The GM's time is the scarce resource: spend your own legwork on everything the vault can answer, and ask the GM only what changes the session record.

Also follow `table-ready` (how notes read at the table) and `vault-manager` (links, frontmatter). AGENTS.md applies: French with accents, read the canon before writing, don't edit existing notes beyond what the GM asked.

Work in a git worktree branch if you're not already in one. Put scratch files (segments, corrections) in your scratchpad, not in the vault.

## 1. Gather context

Read before touching the transcript, because every correction and attribution depends on it:

- The transcript in `z_Assets/transcripts/` (the transcription tool labels the GM « You » and every player « Remote »).
- The session note `4. Sessions/<Campagne>/NNN - *.md`: beats, `characters`, `locations`, `adversaries`, `secrets`, and anything already under `## Notes`.
- The PC notes `1. Groupes/<Campagne>/PJ/`: the `player:` field maps players to characters; also note each PC's class, ancestry, experiences and domain cards — players name their abilities aloud, which is the best attribution clue.
- The stat blocks of the session's adversaries and environments (`3. Mécaniques/`): the GM reads feature names aloud (« Spore Flak », « Icy Winds »), and the transcriber mangles them.
- `references/glossaire.tsv`: the known recurring mishears.

## 2. First pass: corrections and obvious speakers

```bash
python3 .claude/skills/session-debrief/scripts/transcript.py dump "<transcript>" <scratch>
```

Read `<scratch>/view.txt` (one line per segment: `id [time] speaker: text`) in chunks, and write `<scratch>/corrections.txt` (format in the script's docstring: `=a-b Nom`, `~id texte`, `-id`).

- **Words**: fix proper names, ability and feature names, Daggerheart terms (Hope, Fear, Stress, countdown, tag team…) using the vault as reference. A fix that depends on context (« fier » can be the French word or Fear) is a per-segment `~` fix; a fix that's always right goes in the glossary.
- **Hallucinations**: the transcriber invents lines (« Sous-titres par… ») and loops a line many times over silence. Delete them.
- **Speakers**: attribute a segment only on solid evidence: a player names their own ability or experience, speaks of their character in first person, answers a question addressed to them by name, or the GM addresses them and the reply follows. Leave the rest « Remote ». Table talk, dice and tech issues don't need attribution; don't spend effort there.
- When a word or speaker is genuinely unclear, keep a list of open points instead of guessing.

Then build and check:

```bash
python3 .claude/skills/session-debrief/scripts/transcript.py apply <scratch> <scratch>/corrections.txt "<transcript>" \
  --glossary .claude/skills/session-debrief/references/glossaire.tsv \
  --speakers "MJ, Cooper (Shadz), … — « Remote » = locuteur non identifié"
```

## 3. Ask the GM what matters

Don't hand the GM a line-by-line attribution job: it's far too long for them, and most lines don't matter. Instead, isolate the moments that change the session record:

- decisions and plans (who proposed, who accepted);
- actions with consequences (who did what to whom, who picked up what loot);
- NPC interactions, deals, lies, threats;
- open threads (an item left behind, a promise, an unexplored lead).

For each such moment where the actor is still « Remote » or a term is still unclear, write one short numbered question with the timestamp, a 1-2 line quote and your best guess. Ask them all in a single message (`send_to_user` or plain text, not a quiz tool: the GM answers in free text like « 1. Grimbok 2. Creed… »), and keep it under about 10 questions. « Je ne sais plus » is a fine answer: leave that point as is.

Fold the answers back into `corrections.txt` and rerun `apply`. GM answers often add facts beyond the question (« ils n'ont pas récupéré son fusil ») — those go into the notes in step 4.

## 4. Session notes and summary

Write in the session note:

- **`## Notes`**: callouts in chronological order, one fact each, 1-3 sentences, past or present tense consistently with earlier sessions (read the previous session's Notes for style). Link names (`[[Cooper]]`, `[[Creed Pacifico|Creed]]`). Callout types:
  - `> [!event]+`: something happened in the world (adversary move, countdown, environment feature, revelation).
  - `> [!choice]+`: a decision or plan by the PCs.
  - `> [!note]+`: notable action, roll or mechanical moment (tag team, death move, key damage).
  - `> [!character]+`: interaction with or about an NPC, or a PC's personal moment.
  - `> [!loot]+`: items or credits gained or lost, and by whom.
  - `> [!todo]+`: things left hanging. End with a `> [!todo]+ Suites à prévoir` listing the open threads for the next session: items not recovered, NPCs waiting on something, planned beats or scenes not reached (say they can be reused next session), status changes to apply to lore notes (a dead NPC still marked `Vivant`).
- **`resume`** (frontmatter, `|-` block): one French paragraph, past tense, the whole session in order, with links.
- Leave `endingFear`, `fc-end` and `date_irl` to the GM unless the transcript states them clearly; mention them in your report if you found them.

Check the frontmatter still parses (parse up to the first `\n---\n`: `strongStart` can contain `---`).

## 5. Wrap up

- New facts confirmed by the GM (an alias the players use, a custom ability name, a new mishear) go where they'll be reused: an alias into the NPC note's `aliases` (with the GM's OK), a recurring mishear into `references/glossaire.tsv`.
- Report in French: what was corrected (counts from `apply`), the speaker counts, the notes added, the open threads, and anything still unclear.
- Commit on the branch, and merge into `main` only when the GM asks.

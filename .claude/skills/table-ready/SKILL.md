---
name: table-ready
description: Writing rules for anything the GM will read during a session. Short notes that put the essentials first and leave room for improvisation, plus read-aloud descriptions. Use it whenever you write or revise game content for the Driftways vault (session notes, beats, NPCs, locations, factions, secrets, handouts, scene descriptions, read-aloud text) or when the GM says a note is too long, asks to "condense", "make it usable at the table" or "décris la scène". Other skills that produce session or lore content should follow it too. Not for stat block mechanics or rules answers.
---

# Table-ready writing

During a session the GM has a few seconds per note: players are talking, dice are rolling, and they need the one fact that unblocks the scene. A beautiful paragraph they can't skim is useless to them; a three-word bullet that triggers their memory is gold. Write for that glance.

The second goal is improvisation. The GM runs a *Lazy DM* style game (`z_Documentation/Lazy DM cheatsheet.md`): prepared material is a toolbox, not a script. Notes that decide what players will do, or how scenes end, fight the game. Notes that give the GM motives, pressures and hooks let them react to anything.

## Principles

1. **Lead with what's needed at the table.** First line: who or what this is and why it matters *now*. Background comes after, or not at all.
2. **Bullets over paragraphs.** One idea per bullet, a few words each. Bold the keyword the eye should catch (**Attitude**, **Veut**, **Cache**).
3. **Concrete over abstract.** "Parle en citant des prix" beats "personnalité mercantile". One sensory detail beats three adjectives.
4. **Motives and pressure, not plot.** Write what the NPC wants and what they'll do if nobody intervenes. Never write what the PCs will do or how a scene ends.
5. **Hooks, not answers.** End with an open element the GM can pull on (a rumor, a debt, a ticking clock) rather than a resolution.
6. **Link instead of repeating.** If it's in another note, `[[link]]` it and give the one-line reason it matters here.
7. **Cut anything the GM won't say or use.** History nobody can discover, motivations that never surface, three alternatives where one would do.
8. **French, accents, UTF-8** for all prose. Daggerheart terms stay in English (Fear, Stress, Close range, Reaction Roll).

## Length budgets

These are ceilings for the at-the-table part of a note; lore notes may carry a longer *Notes* section underneath for prep reading.

| Content | Budget |
| --- | --- |
| NPC sketch (in a session note) | 3-4 bullets: name + role, wants, how they act/talk, one hook or secret |
| NPC note, table part | ≤ 8 bullets + one `> [!warning]- Secret` |
| Location / scene | 1 read-aloud box (≤ 4 sentences) + 3-5 bullets: what's interesting, who's here, what can go wrong |
| Beat (session note) | title + ≤ 5 bullets; read-aloud optional |
| Secret or clue | 1 sentence, written as a fact, with no "how they find it" |
| Faction | 1-line pitch, **Veut**, **Moyens**, **Face publique / réalité**, 1-3 key NPCs |
| Read-aloud | 2-4 sentences, ≤ 80 words |

If something truly needs more, split it: put the essentials up top and a collapsible callout (`> [!info]- Détails`) below.

## Read-aloud descriptions

Read-aloud text (`> [!recite]` or a plain quote `> `) is what the GM says to the players. It must set the mood *and* tell the players what they can interact with.

- Second person plural, present tense: « Vous entrez dans… ».
- Lead with the strongest sensation (sound, smell, light, temperature), then the elements players can act on. A detail that matters (the locked drawer, the oddly clean bookshelf) gets mentioned plainly among others, with no spotlight that gives it away.
- Skip detail that leads nowhere. A chandelier only appears if someone can swing from it.
- End on something that invites action: a sound, a movement, someone speaking.
- Dialogue or written text inside: italic between French quotes, *« Contrôle de vol indisponible. »*
- Never tell players what they feel or decide (« vous avez peur », « vous décidez de… »).

Example, a room with clues in a locked drawer, credits in the mattress and a hidden passage:

> Une odeur de café froid et d'ozone. Un lit de camp aux draps tirés au cordeau, une étagère chargée de manuels techniques et de bibelots, un bureau en métal sous le hublot, deux tiroirs, des feuillets éparpillés sur le plateau. Quelque part derrière la cloison, un ventilateur tourne en cliquetant.

## Formats

### NPC sketch (for a session note)

Invented example, not canon:

```markdown
**[[Orla Venn]]**, prêteuse sur gages du marché de Dustfall.
- **Veut** : récupérer la dette d'un pilote disparu, par n'importe quel moyen.
- **Joue-la** : voix cassée, appelle tout le monde « gamin », ne fait jamais un prix rond.
- **Cache** : elle revend ses informations à Helix Industries.
```

### Secret

Write it as a fact that is true in the world, detached from where it's found (Lazy DM: secrets aren't tied to a location, so the GM can reveal them anywhere).

- ✅ « Helix Industries paie les Scavs pour les pièces récupérées dans les failles. »
- ❌ « Si les PJ fouillent le bureau de Rusk, ils trouvent un reçu prouvant que… »

### Beat

```markdown
> [!metadata|no-icon bg-c-blue title-center]+ 2 - Chez Rusk
>> [!recite|background-color-blue]+
>> Le dépôt de Rusk est une soute de cargo éventrée, ouverte au vent. …
>
> - **Attitude** : Neutre. Tout ce qui sort de Veyr-9 lui appartient.
> - **1 FEAR** : [[Six]] inspecte la barge et remarque le trou dans ses journaux.
> - Marchandage, Difficulty 12 : offre 1 stack, maximum 5.
```

Mark Fear-spending options with **N FEAR** so the GM sees them at a glance.

## Revising an existing note

When asked to condense a note:

1. Identify what the GM needs at the table (who, wants, how to play, hooks, numbers).
2. Rewrite that part to the budget above.
3. Don't delete lore: move longer material into a collapsed `> [!info]- Détails` callout or leave it in the *Notes* section, unless the GM says it can go.
4. Keep all links, frontmatter and Meta Bind/Dataview blocks untouched.
5. Show the GM the new version (or the diff) before overwriting an existing note. AGENTS.md forbids unrequested changes, and condensing is a change.

## Self-check before handing over

- Can the GM find the most useful line in under 5 seconds?
- Does any line decide what the PCs do or how a scene ends? Rewrite it as a pressure or option.
- Is every name either linked or obviously throwaway?
- Did a budget get blown? Cut, or split into a collapsed callout.

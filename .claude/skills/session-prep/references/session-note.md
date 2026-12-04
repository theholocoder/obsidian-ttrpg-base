# Building the session note

Copy `z_Templates/Campagne/Session.md` verbatim, then fill it in. The Meta Bind inputs and Dataview blocks render the frontmatter, so most content goes in **frontmatter**, and only beats, rewards and notes go in the body.

## File

`4. Sessions/<Campagne>/NNN - Titre.md`: three-digit number following the last session (`004 - Karabac.md`), a short evocative French title.

## Frontmatter

| Field | Value |
| --- | --- |
| `type` | `session` |
| `numero` | the session number (integer) |
| `status` | `Prep` |
| `campaign` | `"[[Driftways]]"` |
| `pjs` | copy from the previous session note (path-qualified links, the party ship included) |
| `tags` | `[session]` |
| `strongStart` | YAML literal block (`\|-`). Optional cold-open scene, blank line, `-- pause --`, blank line, then the Pandore log entries separated by blank lines. Italic quotes for dialogue: `_« … »_` |
| `characters` | NPC links appearing this session (quoted, path-qualified if ambiguous) |
| `locations` | location links |
| `secrets` | the 10 secrets as quoted strings; link names inside them: `"[[Helix Industries]] paie les Scavs pour…"` |
| `adversaries` | adversary/environment links; a plain name is fine for one not yet statted |
| `startingFear` | previous session's `endingFear` |
| `fc-date` | in-game start date, continuing from the previous `fc-end` (format `0331.07.81AD`) |
| `loot.maxGold` | planned credits cap (number) |
| `loot.items` | planned item links |
| `illustration` | leave empty unless the GM names an image in `z_Assets/` |

Leave `resume`, `fc-end`, `endingFear`, `date_irl` empty: they're filled after the session.

The `strongStart` field renders in the *Démarrage* callout, so don't repeat it in the body.

## Body

- **Prep checklist**: tick (`- [x]`) the Lazy DM steps the draft covers. Leave "Revoir les PJs" for the GM unless you did it with them. Add TODOs (battlemaps, portraits…) under the *TODO* callout.
- **`### Beats`**: below the `%% … %%` comment. Start with a line of conditional events if any (« Tant qu'ils sont sur … : »), then one beat callout per scene:

  ```markdown
  > [!metadata|no-icon bg-c-blue title-center]+ 1 - Titre de la scène
  >> [!recite|background-color-blue]+
  >> Texte lu à voix haute (2-4 phrases).
  >
  > - **Attitude** / **Enjeu** : …
  > - **1 FEAR** : ce que le MJ peut déclencher.
  > - Jet / Difficulty / offre : chiffres utiles.
  ```

  Number beats for reference only; they can be played in any order. Omit the read-aloud block when it adds nothing.
- **`### Récompenses`**: leave the template's Meta Bind lines; the planned items come from frontmatter.
- **`## Notes`** and **`## Post-session`**: leave as in the template (filled during and after play).

## Checks before saving

- Frontmatter parses: quotes balanced, `strongStart` indented under `|-`, no tabs.
- Every `[[link]]` resolves or is intentionally a plain name.
- The previous session's `numero` + 1 matches the file number.

# Vault conventions

Observed in the vault and its templates (`z_Templates/`) as of December 2026. When a note in the vault contradicts this file, the note wins. Tell the GM, so this file can be updated.

## Folders

| Folder | Holds |
| --- | --- |
| `0. DM Screen/` | Canvas screen, don't touch |
| `0. Scratch/` | Drafts and proposals, not canon until the GM promotes them |
| `1. Groupes/<Campagne>/` | Campaign hub (`Driftways.md`), `Intrigue.md` (the plot and the secrets bank), `PJ/`, `Relations/`, pitch |
| `2. Univers/Personnages/<Groupe>/` | NPCs, by affiliation subfolder: `Corporation/`, `IA/`, `Scav'/`, `Syndicate/`, or the root when there's no affiliation |
| `2. Univers/Galaxie/<Région>/<Planète>/` | Locations nest by containment: region (Andromeda, Mondes Centraux) → planet → city/PoI. A planet with sub-places keeps its note next to a same-named folder for the sub-places (`Andromeda/Mycelus Rift.md` + `Andromeda/Mycelus Rift/Dustfall.md`) |
| `2. Univers/Corporations/` | Corporations (type `organization`, `subtype: entreprise`) |
| `2. Univers/Organisations/` | Other factions (Scavs, Concordat Méridian…) |
| `2. Univers/Spaceships/` | Ships (type `companion` for the party ship) |
| `2. Univers/Technologies/`, `Religion/` | Concepts |
| `2. Univers/Timeline/` | Historical events (Fantasy Calendar frontmatter: `fc-date`, `fc-end`, `timelines`, `tl-summary`) |
| `3. Mécaniques/` | Adversaries, Environments, Items (written by the driftways MCP), Ascendances, Domains, rules notes |
| `4. Sessions/<Campagne>/` | `NNN - Titre.md` session notes, `Handouts/` |
| `z_Assets/` | Images and audio: `PNJ/`, `PJ/`, `places/`, `planets/`, `organizations/`, `adversaries/`, `battlemaps/`, `scenes/`, `starships/` |
| `z_Templates/` | Templater templates, never edit |
| `z_Documentation/` | Reference PDFs and cheat sheets |

## Note types

| Type | Template | `type` | `tags` | Other key frontmatter |
| --- | --- | --- | --- | --- |
| NPC | `Personnages/PNJ.md` | `PNJ` | `npc` | `nom_complet`, `region`, `location`, `faction`, `associates`, `ancestry`, `gender`, `role`, `party_attitude`, `status`, `portrait`, `campaign`, `updated` |
| PC | `Personnages/PJ.md` | `PJ` | `pc` | player sheets, the GM's domain |
| Ship / companion | `Personnages/Vaisseau.md` or `Compagnon.md` | `companion` | `companion`, `pc` (+ `spaceship`) | |
| City | `Lieux/Localité.md` | `location`, `subtype: Ville` | `location`, `settlement` | `location` (parent) |
| Point of interest | `Lieux/Point d'intérêt.md` | `location`, `subtype: PoI` | `location`, `poi` | `location` (parent) |
| Region / planet | `Lieux/Région.md` | `location`, `subtype: Région` or `Planète` | `location`, `region` (planets seen with `settlement`) | |
| Organization | `Organizations/Organization.md` | `organization` (+ `subtype: entreprise` for corporations) | `organization` | `leaders`, `location`, `illustration`, `exports` |
| Session | `Campagne/Session.md` | `session` | `session` | see the session-prep skill |
| Adversary / environment / item | MCP tools | `adversary` / `environment` / `item` | same | `system: daggerheart` |
| Ancestry | `Mécaniques/Ascendance.md` | `ancestry` | `ancestry` | |

Notes like `Talys.md` or `DRIFT.md` have no frontmatter: older notes. Don't add frontmatter to an existing note without asking.

## Filling a template

Templates contain Templater expressions. Replace them yourself when writing a file directly:

- `<% tp.file.title %>` → the note title
- `<% tp.file.title.toLowerCase().replace(/ /g, "_") %>` → the id (`Mémé Varka` → `mémé_varka`)
- `<% tp.date.now("YYYY-MM-DD") %>` → today's date

Keep the Meta Bind (`INPUT[...]`, `VIEW[...]`, `meta-bind-button`) and Dataview blocks intact. The GM edits the fields through them. Replace placeholder text (`TODO`, `CONTENT`, `DESCRIPTION`) with content or a `> [!todo]`. Drop template defaults that aren't true for this note (the PNJ template's `region: "[[Nyssor]]"` is a leftover, so leave `region` empty unless known).

Add `campaign: "[[Driftways]]"` to notes created for the Driftways campaign.

## Links

- Body: `[[Name]]`, `[[Name|texte affiché]]`, `[[Name#Section]]`. Path-qualified (`[[2. Univers/Galaxie/Andromeda/Mycelus Rift.md|Mycelus Rift]]`) only when the name is ambiguous.
- Frontmatter lists: one quoted link per item. Use double quotes, or single quotes when the name contains `"`:
  ```yaml
  location:
    - "[[Dustfall]]"
  leaders:
    - '[[Rusk "le Ferailleur"]]'
  ```
- Aliases go in `aliases:` (a list) so `[[Splice]]` can resolve to `Bixil-7.md`. Prefer adding an alias over creating a duplicate note.
- Images: `![[file.webp]]`; portraits and illustrations are frontmatter paths (`z_Assets/PNJ/six.webp`), not links.

## Callouts used in the vault

`> [!recite]` read-aloud text · `> [!warning]- Secret` an NPC's secret · `> [!info]`, `> [!note]`, `> [!todo]` · `> [!event]`, `> [!choice]`, `> [!loot]`, `> [!character]` session log entries (QuickAdd) · `> [!metadata|no-icon bg-c-blue title-center]+ Titre` session beats. The `|…` suffixes are CSS snippet modifiers; copy them exactly.

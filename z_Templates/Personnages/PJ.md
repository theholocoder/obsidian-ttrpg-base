---
id: <% tp.file.title.toLowerCase().replace(/ /g, "_") %>
type: PJ
nom_complet: <% tp.file.title %>
portrait:
tags:
  - pc
hopeMax: 6
---

> [!callout|title-center no-icon]- Metadata
>> [!metadata|no-icon bg-c-blue title-center]- Bio
>> |  |  |
>> | ---- | ---- |
>> | **Nom complet** | `INPUT[text:nom_complet]` |
>> | **Alias** | `INPUT[inlineList:aliases]` |
>> | **Âge** | `INPUT[text:age]` |
>> | **Ascendance(s)** | `INPUT[inlineListSuggester(optionQuery(#ancestry), useLinks(partial)):ancestries]` |
>> | **Genre** | `INPUT[gender][:gender]` |
>> | **Statut** | `INPUT[inlineSelect(option(Vivant), option(Mort), option(Disparu), option(Inconnu), option(Inactif)):status]` |
>
>> [!metadata|no-icon bg-c-orange title-center]- Art
>> |  |  |
>> | ---- | ---- |
>> | **Portrait** | `INPUT[imageSuggester(optionQuery("z_Assets")):portrait]` |
>
>> [!metadata|no-icon bg-c-green title-center]- Relations
>> |  |  |
>> | ---- | ---- |
>> | **Organisations** | `INPUT[inlineListSuggester(optionQuery(#organization), useLinks(partial)):faction]` |
>> | **Associés** | `INPUT[inlineListSuggester(optionQuery(#npc), optionQuery(#pc), useLinks(partial)):associates]` |
>
>> [!metadata|no-icon bg-c-purple title-center]- Personnalité
>> |  |  |
>> | ---- | ---- |
>> | **Idéaux** | `INPUT[inlineList:ideals]` |
>> | **Défauts** | `INPUT[inlineList:flaws]` |
>> | **Peurs** | `INPUT[inlineList:fears]` |
>> | **Objectifs** | `INPUT[inlineList:objectives]` |
>
>> [!metadata|no-icon bg-c-gray title-center]- Système
>> |  |  |
>> | ---- | ---- |
>> | **Niveau** | `INPUT[number:niveau]` |
>> | **Classe** | `INPUT[text:classe]` |
>> | **Hope** | `INPUT[number(placeholder(Hope actuel)):hope]` / `INPUT[number(placeholder(Hope max)):hopeMax]` |
>> | **Stress** | `INPUT[number(placeholder(Stress actuel)):stress]` / `INPUT[number(placeholder(Stress max)):stressMax]` |
>> | **HP** | `INPUT[number(placeholder(HP actuel)):hp]` / `INPUT[number(placeholder(HP max)):hpMax]` |
>> | **Armor slots** | `INPUT[number(placeholder(Armure actuel)):armor]` / `INPUT[number(placeholder(Armure max)):armorMax]` |
>> | **Joueur** | `INPUT[text:player]` |
>> | **Campagne** | `INPUT[suggester(optionQuery(#campaign), useLinks(partial)):campaign]` |
>> | **Tags** | `INPUT[inlineList:tags]` |

> [!infobox|left]
> # `=this.nom_complet`
> `VIEW[{portrait}][image(class(cover), class(hsmall))]`
> ###### Bio
> |  |  |
> | ---- | ---- |
> | **Nom complet** | `=this.nom_complet` |
> | **Alias** | `=this.aliases` |
> | **Âge** | `=this.age` |
> | **Ascendance(s)** | `=this.ancestries` |
> | **Genre** | `=this.gender` |
> | **Statut** | `=this.status` |
> ###### Relations
> |  |  |
> | ---- | ---- |
> | **Factions** | `=this.faction` |
> | **Associés** | `=this.associates` |
> ###### Personnalité
> |  |  |
> | ---- | ---- |
> | **Idéaux** | `=this.ideals` |
> | **Défauts** | `=this.flaws` |
> | **Peurs** | `=this.fears` |
> | **Objectifs** | `=this.objectives` |
> ###### Système
> |  |  |
> | ---- | ---- |
> | **Classe** | `=this.classe` |
> | **Niveau** | `=this.niveau` |
> | **Hope** | `=this.hope` / `=this.hopeMax` |
> | **Stress** | `=this.stress` / `=this.stressMax` |
> | **HP** | `=this.hp` / `=this.hpMax` |
> | **Armure** | `=this.armor` / `=this.armorMax` |

> [!recite|background-color-blue]+ Description
> TODO

---

> [!metadata|no-icon bg-c-purple title-center]+ Relations
>> [!cards|dataview 5]
>> ```dataview
>> TABLE WITHOUT ID
>> embed(link(portrait)) as Portrait,
>> file.link AS CharName
>> FROM #npc or #pc
>> WHERE contains(associates, this.file.link)
>> SORT file.name ASC
>> ```

## Accomplissements

## Evolution et choix marquants

## Notes
> [!warning]- Secret
> Quelque chose que le PNJ cache.

### Wish-list
- [ ] 

## Passé
> [!note]- Background
> *Résumé de l'histoire du personnage avant l'aventure. Origines, événements marquants.*

## Historique des Sessions
```dataview
TABLE date_irl as "Date", resume as "Résumé"
FROM #session
WHERE type = "session" 
AND (contains(pjs, this.file.link) OR contains(file.outlinks, this.file.link))
SORT date_irl DESC
```
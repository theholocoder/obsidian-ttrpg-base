---
id: <% tp.file.title.toLowerCase().replace(/ /g, "_") %>
type: companion
nom_complet: <% tp.file.title %>
portrait:
classe: Compagnon
tags:
  - companion
  - pc
stressMax: 3
---

> [!callout|title-center no-icon]- Metadata
>> [!metadata|no-icon bg-c-blue title-center]- Bio
>> |  |  |
>> | ---- | ---- |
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
>> | **Chef/Maître** | `INPUT[inlineListSuggester(optionQuery(#npc), optionQuery(#pc), useLinks(partial)):associates]` |
>> | **Accompagne le groupe** | `INPUT[toggle:with_party]` |
>
>> [!metadata|no-icon bg-c-purple title-center]- Personnalité
>> |  |  |
>> | ---- | ---- |
>> | **Objectifs** | `INPUT[inlineList:objectives]` |
>
>> [!metadata|no-icon bg-c-gray title-center]- Système
>> |  |  |
>> | ---- | ---- |
>> | **Niveau** | `INPUT[number:niveau]` |
>> | **Campagne** | `INPUT[suggester(optionQuery(#campaign), useLinks(partial)):campaign]` |
>> | **Stress** | `INPUT[number(placeholder(Stress actuel)):stress]` / `INPUT[number(placeholder(Stress max)):stressMax]` |
>> | **Tags** | `INPUT[inlineList:tags]` |

> [!infobox|left]
> # `=this.nom_complet`
> `VIEW[{portrait}][image(class(cover), class(hsmall))]`
> ###### Bio
> |  |  |
> | ---- | ---- |
> | **Alias** | `=this.aliases` |
> | **Âge** | `=this.age` |
> | **Ascendance(s)** | `=this.ancestries` |
> | **Genre** | `=this.gender` |
> | **Statut** | `=this.status` |
> ###### Relations
> |  |  |
> | ---- | ---- |
> | **Factions** | `=this.faction` |
> | **Chef/Maître** | `=this.associates` |
> ###### Personnalité
> |  |  |
> | ---- | ---- |
> | **Objectifs** | `=this.objectives` |
> ###### Système
> |  |  |
> | ---- | ---- |
> | **Stress** | `=this.stress` / `=this.stressMax` |
> | **Niveau** | `=this.niveau` |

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

## Notes
> [!warning]- Secret
> Quelque chose que le PNJ cache.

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
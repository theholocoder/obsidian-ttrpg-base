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
>> | **Transpondeurs** | `INPUT[inlineList:aliases]` |
>> | **Modèle** | `INPUT[text:model]` |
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
>> | **Propriétaire(s)** | `INPUT[inlineListSuggester(optionQuery(#npc), optionQuery(#pc), useLinks(partial)):associates]` |
>> | **Accompagne le groupe** | `INPUT[toggle:with_party]` |
>
>> [!metadata|no-icon bg-c-gray title-center]- Système
>> |  |  |
>> | ---- | ---- |
>> | **Niveau** | `INPUT[number:niveau]` |
>> | **Campagne** | `INPUT[suggester(optionQuery(#campaign), useLinks(partial)):campaign]` |
>> | **Tags** | `INPUT[inlineList:tags]` |

> [!infobox|left]
> # `=this.nom_complet`
> `VIEW[{portrait}][image(class(cover), class(hsmall))]`
> ###### Bio
> |  |  |
> | ---- | ---- |
> | **Transpondeurs** | `=this.aliases` |
> | **Modèle** | `=this.model` |
> | **Statut** | `=this.status` |
> ###### Relations
> |  |  |
> | ---- | ---- |
> | **Factions** | `=this.faction` |
> | **Propriétaire(s)** | `=this.associates` |
> ###### Système
> |  |  |
> | ---- | ---- |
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


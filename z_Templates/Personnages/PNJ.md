---
id: <% tp.file.title.toLowerCase().replace(/ /g, "_") %>
type: PNJ
nom_complet: <% tp.file.title %>
titre:
region: "[[Nyssor]]"
location: []
faction: []
associates: []
tags:
  - npc
aliases: []
ancestry:
gender:
age:
languages:
  - Commun
class:
tier: 1
status: Vivant
role:
party_attitude: Neutre
with_party: false
portrait:
ideals: []
flaws: []
fears: []
updated: <% tp.date.now("YYYY-MM-DD") %>
---

> [!callout|title-center no-icon]- Metadata
>> [!metadata|no-icon bg-c-blue title-center]- Bio
>> |  |  |
>> | ---- | ---- |
>> | **Nom complet** | `INPUT[text:nom_complet]` |
>> | **Alias** | `INPUT[inlineList:aliases]` |
>> | **Titre** | `INPUT[text:titre]` |
>> | **Rôle** | `INPUT[text:role]` |
>> | **Âge** | `INPUT[text:age]` |
>> | **Ascendance(s)** | `INPUT[inlineListSuggester(optionQuery(#ancestry), useLinks(partial)):ancestries]` |
>> | **Genre** | `INPUT[gender][:gender]` |
>> | **Langues** | `INPUT[inlineList:languages]` |
>> | **Statut** | `INPUT[inlineSelect(option(Vivant), option(Mort), option(Disparu), option(Inconnu)):status]` |
>
>> [!metadata|no-icon bg-c-orange title-center]- Art
>> |  |  |
>> | ---- | ---- |
>> | **Portrait** | `INPUT[imageSuggester(optionQuery("z_Assets")):portrait]` |
>
>> [!metadata|no-icon bg-c-yellow title-center]- Présence
>> |  |  |
>> | ---- | ---- |
>> | **Lieux** | `INPUT[inlineListSuggester(optionQuery(#location), useLinks(partial)):location]` |
>> | **Accompagne le groupe** | `INPUT[toggle:with_party]` |
>
>> [!metadata|no-icon bg-c-green title-center]- Relations
>> |  |  |
>> | ---- | ---- |
>> | **Organisations** | `INPUT[inlineListSuggester(optionQuery(#organization), useLinks(partial)):faction]` |
>> | **Associés** | `INPUT[inlineListSuggester(optionQuery(#npc), optionQuery(#pc), useLinks(partial)):associates]` |
>> | **Attitude envers le groupe** | `INPUT[inlineSelect(option(Allié), option(Amical), option(Neutre), option(Méfiant), option(Hostile), option(Ennemi)):party_attitude]` |
>
>> [!metadata|no-icon bg-c-purple title-center]- Personnalité
>> |  |  |
>> | ---- | ---- |
>> | **Idéaux** | `INPUT[inlineList:ideals]` |
>> | **Défauts** | `INPUT[inlineList:flaws]` |
>> | **Peurs** | `INPUT[inlineList:fears]` |
>
>> [!metadata|no-icon bg-c-gray title-center]- Système
>> |  |  |
>> | ---- | ---- |
>> | **Tier** | `INPUT[number:tier]` |
>> | **Classe** | `INPUT[text:class]` |
>> | **Campagne** | `INPUT[suggester(optionQuery(#campaign), useLinks(partial)):campaign]` |
>> | **Tags** | `INPUT[inlineList:tags]` |

> [!infobox|left]
> # `=this.nom_complet`
> `VIEW[{portrait}][image(class(cover), class(hsmall))]`
> ![[npcvoice_blank.m4a]]
> ###### Bio
> |  |  |
> | ---- | ---- |
> | **Nom complet** | `=this.nom_complet` |
> | **Alias** | `=this.aliases` |
> | **Titre** | `=this.titre` |
> | **Rôle** | `=this.role` |
> | **Âge** | `=this.age` |
> | **Ascendance(s)** | `=this.ancestries` |
> | **Genre** | `=this.gender` |
> | **Langues** | `=this.languages` |
> | **Statut** | `=this.status` |
> ###### Présence
> |  |  |
> | ---- | ---- |
> | **Région** | `=this.region` |
> | **Lieux** | `=this.location` |
> | **Accompagne le groupe** | `=choice(this.with_party, "Oui", "Non")` |
> ###### Relations
> |  |  |
> | ---- | ---- |
> | **Factions** | `=this.faction` |
> | **Attitude PJ** | `=this.party_attitude` |
> | **Associés** | `=this.associates` |
> ###### Personnalité
> |  |  |
> | ---- | ---- |
> | **Idéaux** | `=this.ideals` |
> | **Défauts** | `=this.flaws` |
> | **Peurs** | `=this.fears` |
> ###### Système
> |  |  |
> | ---- | ---- |
> | **Classe** | `=this.class` |
> | **Tier** | `=this.tier` |
> ###### Motives
> TODO.

> [!recite|background-color-blue]+ Description
> TODO

---

## Notes
> [!warning]- Secret
> Quelque chose que le PNJ cache.

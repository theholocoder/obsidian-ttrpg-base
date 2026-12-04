---
id: <% tp.file.title.toLowerCase().replace(/ /g, "_") %>
type: house
illustration:
aliases: []
tags:
  - organization
---

> [!callout|title-center no-icon]- Metadata
>> [!metadata|no-icon bg-c-blue title-center]- Infos
>> |  |  |
>> | ---- | ---- |
>> | **Alias** | `INPUT[inlineList:aliases]` |
>> | **Type** | `INPUT[organizationType][:subtype]` |
>> | **Faction parente** | `INPUT[inlineListSuggester(optionQuery(#organization), useLinks(partial), allowOther):dominion]` |
>> | **Situé dans** | `INPUT[inlineListSuggester(optionQuery(#location), useLinks(partial), allowOther):location]` |
>
>> [!metadata|no-icon bg-c-orange title-center]- Art
>> |  |  |
>> | ---- | ---- |
>> | **Illustration** | `INPUT[imageSuggester(optionQuery("z_Assets")):illustration]` |
>
>> [!metadata|no-icon bg-c-purple title-center]- Organisation
>> |  |  |
>> | ---- | ---- |
>> | **Dirigeants** | `INPUT[inlineListSuggester(optionQuery(#npc), optionQuery(#pc), useLinks(partial), allowOther):leaders]` |
>> | **Gouvernance** | `INPUT[governmentType][:government]` |
>> | **Origine et légitimité** | `INPUT[textArea:house_origin_legitimacy]` |
>> | **Domaine d'influence** | `INPUT[textArea:house_influence]` |
>> | **Alliances et rivalités** | `INPUT[textArea:house_relations]` |
>
>> [!metadata|no-icon bg-c-yellow title-center]- Commerce
>> |  |  |
>> | ---- | ---- |
>> | **Imports** | `INPUT[inlineList:imports]` |
>> | **Exports/Services** | `INPUT[inlineList:exports]` |
>
>> [!metadata|no-icon bg-c-gray title-center]- Système
>> |  |  |
>> | ---- | ---- |
>> | **Tags** | `INPUT[inlineList:tags]` |

> [!infobox|right]
> # `=this.file.name`
> `VIEW[{illustration}][image(class(cover), class(hsmall))]`
> ```meta-bind
INPUT[progressBar(title('Réputation des PJs'), minValue(-100), maxValue(100), defaultValue(0), stepSize(1)):reputation]
>```
> ###### Informations
> |  |  |
> | ---- | ---- |
> | **Alias** | `=this.aliases` |
> | **Type** | `=this.subtype` |
> | **Faction parente** | `=this.dominion` |
> | **Situé dans** | `=this.location` |
> ###### Organisation
> |  |  |
> | ---- | ---- |
> | **Dirigeants** | `=this.leaders` |
> | **Gouvernance** | `=this.government` |
> ###### Commerce
> |  |  |
> | ---- | ---- |
> | **Imports** | `=this.imports` |
> | **Exports/Services** | `=this.exports` |

```dataviewjs
const illustration = dv.current()?.illustration;

if (illustration) {
    const container = dv.el("div", "");
    const component = new obsidian.Component();

    await obsidian.MarkdownRenderer.render(
        app,
        `![[${illustration}|banner+small]]`,
        container,
        dv.current().file.path,
        component
    );
}
```
> [!recite|background-color-blue]+ Description
> DESCRIPTION

> [!metadata|no-icon bg-c-green title-center]- Origine et légitimité
> `=this.house_origin_legitimacy`

> [!metadata|no-icon bg-c-pink title-center]- Domaine d'influence
> `=this.house_influence`

> [!metadata|no-icon bg-c-red title-center]- Alliances et rivalités
> `=this.house_relations`

> [!metadata|no-icon bg-c-gray title-center]- Lieux
> ```dataview
> TABLE
>     subtype as "Type",
>     dominion as "Faction"
> FROM #location
> WHERE econtains(dominion, this.file.link)
> SORT file.name
> ```

> [!metadata|no-icon bg-c-orange title-center]- Organisations/Factions
> ```dataview
> TABLE
>     subtype as "Type"
> FROM #organization
> WHERE econtains(dominion, this.file.link)
> SORT file.name
> ```

> [!metadata|no-icon bg-c-purple title-center]- PNJ
> ```dataview
> TABLE
>  role as "Rôle",
>     faction as "Organisation",
>     party_attitude as "Relation PJ"
> FROM #npc
> WHERE econtains(faction, this.file.link)
> SORT file.name
> ```

## Organigramme
%% Organigramme rapide ou lien vers un schéma %%

## Événements en cours
%% Quelles sont les faits ou rumeurs en cours sur cette organisation ? %%

## Histoire
%% Quels sont les faits historiques importants et comment ont-ils exercé une influence sur l'organisation ? %%

## Notes

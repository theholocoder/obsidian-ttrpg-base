---
id: <% tp.file.title.toLowerCase().replace(/ /g, "_") %>
type: location
subtype: Ville
tags:
  - location
  - settlement
---

> [!callout|title-center no-icon]- Metadata
>> [!metadata|no-icon bg-c-blue title-center]- Infos
>> |  |  |
>> | ---- | ---- |
>> | **Alias** | `INPUT[inlineList:aliases]` |
>> | **Type** | `INPUT[locationType][:subtype]` |
>> | **Terrain** | `INPUT[terrainType][:terrain]` |
>> | **Faction dominante** | `INPUT[inlineListSuggester(optionQuery(#organization), useLinks(partial)):dominion]` |
>> | **Situé dans** | `INPUT[inlineListSuggester(optionQuery(#location), useLinks(partial)):location]` |
>
>> [!metadata|no-icon bg-c-orange title-center]- Art
>> |  |  |
>> | ---- | ---- |
>> | **Illustration** | `INPUT[imageSuggester(optionQuery("z_Assets")):illustration]` |
>
>> [!metadata|no-icon bg-c-purple title-center]- Démographie
>> |  |  |
>> | ---- | ---- |
>> | **Dirigeants** | `INPUT[inlineListSuggester(optionQuery(#npc), optionQuery(#pc), useLinks(partial)):leaders]` |
>> | **Gouvernance** | `INPUT[governmentType][:government]` |
>> | **Population** | `INPUT[settlementPopulation][:population]` |
>
>> [!metadata|no-icon bg-c-yellow title-center]- Commerce
>> |  |  |
>> | ---- | ---- |
>> | **Imports** | `INPUT[inlineList:imports]` |
>> | **Exports** | `INPUT[inlineList:exports]` |
>
>> [!metadata|no-icon bg-c-gray title-center]- Système
>> |  |  |
>> | ---- | ---- |
>> | **Environment** | `INPUT[inlineList:environment]` |
>> | **Tier** | `INPUT[number:tier]` |
>> | **Tags** | `INPUT[inlineList:tags]` |

> [!infobox|right]
> # `=this.file.name`
> `VIEW[{illustration}][image(class(cover), class(hsmall))]`
> ###### Informations
> |  |  |
> | ---- | ---- |
> | **Alias** | `=this.aliases` |
> | **Type** | `=this.subtype` |
> | **Terrain** | `=this.terrain` |
> | **Faction dominante** | `=this.dominion` |
> | **Situé dans** | `=this.location` |
> ###### Démographie
> |  |  |
> | ---- | ---- |
> | **Dirigeants** | `=this.leaders` |
> | **Gouvernance** | `=this.government` |
> | **Population** | `=this.population` |
> ###### Commerce
> |  |  |
> | ---- | ---- |
> | **Imports** | `=this.imports` |
> | **Exports** | `=this.exports` |
> ###### Système
> |  |  |
> | ---- | ---- |
> | **Environment** | `=this.environment` |
> | **Tier** | `=this.tier` |

```dataviewjs
const illustration = dv.current().illustration;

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

> [!metadata|no-icon bg-c-green title-center]- Carte
> ```zoommap
> imageBases:
>   - path: assets/maps/Nyssor.webp
> markers: assets/maps/Nyssor.markers.json
> markerLayers:
>   - Default
> minZoom: 0.12
> maxZoom: 8
> wrap: false
> responsive: false
> width: 100%
> height: 478px
> resizable: false
> resizeHandle: native
> render: dom
> id: map-<% tp.file.title.toLowerCase().replace(/ /g, "_") %>
> view:
>   zoom: 0.5013
>   centerX: 0.211362
>   centerY: 0.477791
> ```
> 

> [!metadata|no-icon bg-c-gray title-center]- Lieux
> ```dataview
> TABLE
>     subtype as "Type",
>     dominion as "Faction"
> FROM #location
> WHERE econtains(location, this.file.link)
> SORT file.name
> ```

> [!metadata|no-icon bg-c-orange title-center]- Organisations/Factions
> ```dataview
> TABLE
>     subtype as "Type"
> FROM #organization
> WHERE econtains(location, this.file.link)
> SORT file.name
> ```

> [!metadata|no-icon bg-c-purple title-center]- PNJ
> ```dataview
> TABLE
> 	role as "Rôle",
>     faction as "Faction",
>     party_attitude as "Relation PJ"
> FROM #npc
> WHERE econtains(location, this.file.link)
> SORT file.name
> ```

## Aperçu rapide
%% Qu'est-ce qui démarque cette localité des autres ? Qu'est-ce qui rend cette localité importante dans la région ? %%

## Événements en cours
%% Quelles sont les faits, rumeurs ou fêtes dont tout le monde parle ? Et comment ces événements influencent l'avenir de cette localité ? %%

## Histoire
%% Quels sont les faits historiques importants et comment ont-ils exercé une influence sur la localité ? %%

## Notes




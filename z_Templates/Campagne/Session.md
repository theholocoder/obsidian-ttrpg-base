---
type: session
pcs:
status: Prep
tags:
  - session
strongStart: |
  Le vaisseau tombe. Devant les hublots, la courbe immense d'une planète enfle à une vitesse insensée. Les commandes ne répondent plus ; les moteurs ne donnent qu'un grondement brisé, trop faible pour lutter. Une alarme répète, sans émotion : *« Contrôle de vol indisponible. »*

  -- pause --

  Date stellaire 0331.07.80AD, journal système automatisé de Pandore. 
campaign: "[[Driftways]]"
---

> [!callout|title-center no-icon]- Metadata
>> [!metadata|no-icon bg-c-blue title-center]- Prep
>> |  |  |
>> | ---- | ---- |
>> | **Date début IG** | `INPUT[text:fc-date]` |
>> | **PJs** | `INPUT[inlineListSuggester(optionQuery(#pc)):pcs]` |
>> | **PNJs** | `INPUT[inlineListSuggester(optionQuery(#npc), allowOther):characters]` |
>> | **Locations** | `INPUT[inlineListSuggester(optionQuery(#location), allowOther):locations]` |
>> | **Secrets** | `INPUT[inlineList:secrets]` |
>> | **Adversaires** | `INPUT[inlineListSuggester(optionQuery(#adversary), optionQuery(#environment), allowOther):adversaries]` |
>> | **Démarrage fort** | `INPUT[textArea:strongStart]` |
>> | **Statut** | `INPUT[inlineSelect(option(Prep), option(Ready), option(Played), option(Canceled)):status]` |
>
>> [!metadata|no-icon bg-c-pink title-center]- Loots prévus
>> |  |  |
>> | ---- | ---- |
>> | **Crédits max** | `INPUT[number(defaultValue(100)):loot.maxGold]` |
>> | **Items** | `INPUT[inlineListSuggester(optionQuery(#item), allowOther):loot.items]` |
>
>> [!metadata|no-icon bg-c-yellow title-center]- Post-session
>> |  |  |
>> | ---- | ---- |
>> | **Date fin IG** | `INPUT[text:fc-end]` |
>> | **Résumé** | `INPUT[textArea:resume]` |
>
>> [!metadata|no-icon bg-c-orange title-center]- Art
>> |  |  |
>> | ---- | ---- |
>> | **Illustration** | `INPUT[imageSuggester(optionQuery("z_Assets")):illustration]` |
>
>> [!metadata|no-icon bg-c-gray title-center]- Système
>> |  |  |
>> | ---- | ---- |
>> | **Numéro** | `INPUT[number:numero]` |
>> | **Campagne** | `INPUT[suggester(optionQuery(#campaign), useLinks(partial)):campaign]` |
>> | **Date IRL** | `INPUT[date:date_irl]` |
>> | **Fear de départ** | `INPUT[number(defaultValue(0)):startingFear]` |
>> | **Fear de fin** | `INPUT[number(defaultValue(0)):endingFear]` |
>> | **Tags** | `INPUT[inlineList:tags]` |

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

> [!metadata|no-icon bg-c-blue title-center]+ Groupe
>> [!cards|dataview 5]
>> ```dataview
>> TABLE WITHOUT ID
>> embed(link(portrait)) as Portrait,
>> file.link + "<br>" + classe + " lvl " + niveau AS CharName
>> WHERE contains(this.pjs, file.link)
>> SORT type DESC, file.name ASC
>> ```

## Prep
> [!column|no-icon no-title]+
>> [!info] Lazy DM Checklist
>> - [ ] Revoir les PJs ([[Lazy DM cheatsheet#Revoir les PJs|?]])
>> - [ ] Créer un démarrage fort ([[Lazy DM cheatsheet#Créer un démarrage fort|?]])
>> - [ ] Esquisser les scènes potentielles ([[Lazy DM cheatsheet#Esquisser les scènes potentielles|?]])
>> - [ ] Définir les secrets, informations et indices ([[Lazy DM cheatsheet#Définir les secrets, informations et indices|?]])
>> - [ ] Définir les lieux ([[Lazy DM cheatsheet#Définir les lieux|?]])
>> - [ ] Esquisser les PNJ importants ([[Lazy DM cheatsheet#Esquisser les PNJ importants|?]])
>> - [ ] Choisir des adversaires pertinents ([[Lazy DM cheatsheet#Choisir des adversaires pertinents|?]])
>> - [ ] Sélectionner les récompenses ([[Lazy DM cheatsheet#Sélectionner les récompenses|?]])
>
>> [!note] TODO
>> - [ ] Battlemaps
>> - [ ] Statblocks
```meta-bind-button
label: Session prête à jouer
style: primary
icon: calendar
action:
  type: updateMetadata
  bindTarget: status
  evaluate: false
  value: Ready
```

## Session
> [!recite|background-color-blue previously]+ Précédemment
> ```dataview
> TABLE WITHOUT ID choice(length(resume) > 0, resume, "*Aucun résumé renseigné pour la session précédente.*") AS "Résumé"
> FROM #session
> WHERE type = "session" AND campaign = this.campaign AND numero = this.numero - 1
> LIMIT 1
>```

> [!recite|background-color-red previously] Démarrage
> `VIEW[{strongStart}][text()]`

---
> [!metadata|no-icon bg-c-black c-white title-center] 💀 de départ : `VIEW[{startingFear}]`

> [!column|2 no-icon no-title]+
>> [!metadata|no-icon bg-c-green title-center]+ Personnages
>> ```dataview
>> LIST WITHOUT ID character FLATTEN this.characters AS character WHERE file.path = this.file.path and character
>> ```
>
>> [!metadata|no-icon bg-c-yellow title-center]+ Lieux
>> ```dataview
>> LIST WITHOUT ID location FLATTEN this.locations AS location WHERE file.path = this.file.path and location
>> ```
>
>> [!metadata|no-icon bg-c-purple title-center]+ Secrets
>> ```dataview
>> LIST WITHOUT ID secret FLATTEN this.secrets AS secret WHERE file.path = this.file.path and secret
>> ```
>
>> [!metadata|no-icon bg-c-red title-center]+ Adversaires
>> ```dataview
>> LIST WITHOUT ID adversary FLATTEN this.adversaries AS adversary WHERE file.path = this.file.path and adversary
>> ```

### Beats
%% **Pendant la prep**, lister ici les différentes scènes/beats **en utilisant QuickAdd**. %%


### Récompenses
> [!columns|2 no-title]
>> [!info] PO distribués : `INPUT[number:loot.gold]` / `VIEW[{loot.maxGold}]`
> 
>> [!note] Items prévus
>> ```dataview
>> LIST WITHOUT ID item FLATTEN this.loot.items AS item WHERE file.path = this.file.path and item
>> ```

## Notes
%% **Pendant la session**, lister ici les différentes décisions, événements, trajets et repos survenus et les récompenses achetées ou trouvées **en utilisant QuickAdd**. %%


## Post-session
>[!column|2 no-icon no-title]+
>> [!metadata|no-icon bg-c-black c-white title-center]  💀 `VIEW[{endingFear}]` 
>
>> [!metadata|no-icon bg-c-blue title-center]  📅 du `VIEW[{fc-date}]` au `VIEW[{fc-end}]`

- 

---

```meta-bind-button
label: Session prête à jouer
style: default
icon: calendar
action:
    type: updateMetadata
    bindTarget: status
    evaluate: false
    value: Ready
```
```meta-bind-button
label: Session jouée
style: default
icon: circle-check-big
action:
    type: updateMetadata
    bindTarget: status
    evaluate: false
    value: Played
```

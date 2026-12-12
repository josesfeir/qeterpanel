---
version: 1
slug: "src-components-dashboard-projects-show-tsx"
primary_target: "src/components/dashboard/projects/show.tsx"
related_targets: ["src/components/layouts/side.tsx","src/routes/index.tsx","src/globals.css"]
---

## Scope
Whole panel shell (Operate): global tokens, sidebar, project list, login. Both themes: light uses palette 1 only, dark uses palette 2 only (owner's binding rule, never mixed).

## Direction contract
THESIS: The panel reads like a national topographic survey sheet: projects are surveyed points, state is drawn as survey marks. Refuses the generic SaaS dashboard of soft cards, pill badges and purple accents.
OWN-WORLD: Forest-green legend frame (sidebar) with a double hairline rule; map-paper ground; 1px hairlines instead of shadows; 4px corners; Archivo for text, its condensed width in small caps for map lettering (group labels, metadata); tabular figures everywhere data is counted; survey marks for state: filled triangle running, hollow triangle idle, amber diamond working, struck cross error.
STORY: The owner opens QeterPanel, sees every project as a surveyed point with its service count and state, and goes straight to the one that needs attention.
FIRST VIEWPORT: Left, the legend-frame sidebar with condensed caps group labels; right, the projects sheet: title, search and create on one line, then a grid of project plates separated by hairlines, each with name, description, condensed metadata row and survey marks.
FORM: Topographic survey sheet, candidate 4 of the grounded list. seed:ed29a1b06c907573
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

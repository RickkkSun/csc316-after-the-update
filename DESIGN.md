# After the Update design references

## Skill guidance and project implementation

| Source | Guidance applied | Project implementation |
|---|---|---|
| Impeccable, `reference/{new-work,typeset,colorize,layout}.md` | Use type and composition to establish a clear focal point. Prioritize reading order and precise labels inside evidence sections. | The dark cover pairs a compact DINish title with the two rank comparisons. Reading text, controls and chart labels also use DINish. Use the same chart grid throughout. |
| Impeccable, `reference/animate.md` | 100–150 ms feedback, 150–300 ms routine state changes, 300–500 ms view transitions. Preserve spatial continuity and keep pointer targets stable. | Chapter changes animate in the direction of travel. Chart selection receives a short mark emphasis and a stable details panel. Under reduced motion the chapter and selection state update immediately. |
| OpenAI Data Visualization, `references/foundations/editorial-infographic-system.md` and `perception-color-and-encoding.md` | Use one question per figure, direct labels, subtle grid lines, and color roles tied to meaning. Put numerical evidence and caveats close to the marks. | Compare initial and early best ranks on one scale. Use a common Top 50 threshold and directly label the days that show why the two March releases differ. Keep supporting art separate from the chart surface. |
| OpenAI D3 and Scrollytelling, `skills/{d3-data-visualization,scrollytelling-and-parallax-data-visualization}/SKILL.md` | Use inspectable DOM/SVG marks. Pair scene changes with an evidence state, provide keyboard and touch paths, and keep ordinary scrolling intact. | Click or tap an update to reveal exact values, then offer a direct link to the corresponding daily path. Keyboard activation uses the same selection behavior. Scene motion highlights changing evidence. |
| UI/UX Pro Max, local design-system query | Minimalism & Swiss Style, spatial hierarchy, deep ink, geometric display type. The focused gaming result uses purple/rose, and the focused cinema match uses deep-blue ink/spotlight gold. Adapt these to the story's contrast and data roles. | Layer the official Version 5.3 key art behind the opening with a dark gradient and keep the rank comparisons on an opaque panel. Use a restrained accent for active evidence. Use 44 px primary controls, visible focus, 8 px control gaps, fluid layouts and reduced motion. |
| UI/UX Pro Max, chart and navigation queries | Use lines for time series and distinct line patterns or direct names for multiple series. Rapid compact-control changes must cancel or replace earlier transitions and update selection independently of animation. | Distinguish both March traces in grayscale. Selecting a point or quickly navigating a second time updates the active state immediately. |
| Financial Times Visual Vocabulary, course reference | Choose the form based on the relationship. Its Change over Time examples include slope and line forms. | Use a ranked dumbbell for starting rank versus early peak, a calendar-style grid for each event’s Top 50 days, and a shared daily line chart for the two March updates. |

## Download provenance

- Impeccable v4.12.0. The fetched [skill entry](https://github.com/pbakaus/impeccable/blob/main/.agents/skills/impeccable/SKILL.md) has Git blob SHA `2692176a835c57255c42b2b7849ae6fada912d63`. The linked upstream project uses Apache License 2.0.
- OpenAI Build Web Data Visualization. The fetched [router skill](https://github.com/openai/plugins/blob/main/plugins/build-web-data-visualization/skills/data-visualization/SKILL.md) has Git blob SHA `c7fcf094f16ad8052825d370f3c6891f60c98a4e`. The [plugin manifest](https://github.com/openai/plugins/blob/main/plugins/build-web-data-visualization/.codex-plugin/plugin.json) declares MIT.
- UI/UX Pro Max. The fetched [skill entry](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md) has Git blob SHA `64366d50b96911a3d9f29d898371fa4b29d28c3e`. The linked upstream project uses the MIT license.
- The implementation applied the linked design references directly.
- DINish is a DIN-inspired font distributed under SIL OFL 1.1. Its bundled Latin subset is derived from upstream variable font blob `baf53ef918ac3f0d8d45fff22213f59f80b6359b`. [DINish source and license](https://fonts.playbeing.com/dinish/)

## Cover and game identification

The Genshin Impact Version 5.3 cover illustrates the January 1 update featured in the opening. Source: [HoYoverse via PlayStation Blog](https://blog.playstation.com/2024/12/20/genshin-impact-version-5-3-adds-the-raging-battle-churns/). The game selector filters all four charts and their totals. Each game has its own symbol and chapter art. All release-linked marks use the featured portrait in the overview, single-game filters and paired comparisons. A dashed square rim identifies the pre-release endpoint in Climb and ranks outside the Top 50 in the day-by-day charts. Logos represents the Arknights selectable rerun. The charts retain their numerical axes, and selecting a mark shows the corresponding observation. Artwork sources are listed in the [game artwork credits](website/assets/game-artwork-sources.txt) and [character portrait credits](website/assets/character-art-sources.txt).

## Revisions (Nov 29)

- Aha slide (`#aha`) between Daily paths and Takeaway. It calls back to the opening question with the same two updates measured four ways, so the main message has its own frame (Week 7 storyboard: hook → rising insights → aha → solution).
- Staying power: days outside the Top 50 are now small hollow dots instead of dashed portraits, so Top-50 days pop out pre-attentively and the Day 7 column reads at a glance (Week 9 pop-out).
- Game colours use darkened Okabe–Ito hues: Genshin `#0072B2`, Star Rail `#A8518A`, Wuthering Waves `#B84F00`, Arknights `#007A59`. Each has at least 4.99:1 contrast on white for labels. The closest pair is ΔE 16.5 under protanopia, 19.3 under deuteranopia and 11.0 under tritanopia (previous palette: 4.7 under protanopia). Row labels and portraits keep the game identifiable in greyscale (Week 10).
- Credits disclaimer names HoYoverse, Kuro Games and Hypergryph.

## Public web edition

The music-note control opens a panel with play, pause and volume controls for “Space Walk” by HOYO-MiX. Playback starts at 50% when the page opens, or on the first click or keyboard activation when the browser requires one. A manual pause lasts until the visitor selects Play music again. The built site opens offline as `docs/index.html` with the soundtrack in `docs/assets/`.

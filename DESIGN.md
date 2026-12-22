# VerbWerk — macOS-inspired adaptive glass
## Critique
The previous prototype used a competing decorative watermark and broad mint/blue ambient gradients, so study content was less clearly separated from chrome. The large heading container and individual library cards used similar visual weight. The floating desktop navigation left room to improve rapid keyboard access. The new design removes the watermark, reduces glare, grounds the content, moves primary navigation into a collapsible desktop rail, and gives the library an uninterrupted utility-style list.
## Design system
- Canvas: warm neutral alabaster (#f1f0ed) and dark charcoal (#151518).
- Chrome: rgba(255,255,255,.72) / rgba(28,28,32,.68), 20px blur and 180% saturation, hairline borders and subtle inset highlights. Content surfaces are crisp, with no expensive repeated blur on dictionary rows.
- Brand action: cobalt; semantic grammar highlights and correctness colors remain because they communicate learning information.
- Type: system sans, 16px default, 26–34px page title, tabular progress metrics. Responsive rails: 218px expanded, 66px collapsed, bottom navigation below 1000px.
- Existing light/dark toggle honors saved choices, initially follows system preference; reduced-motion and transparency/contrast adjustments supported.
- Real Ctrl/⌘ K shortcut and visible search button open the existing vocabulary search. Clear search/filter action uses the existing renderer.
## References
Apple HIG [Materials](https://developer.apple.com/design/human-interface-guidelines/materials): differentiate navigation chrome from content.
[Notion](https://mobbin.com/screens/6573e834-dc7c-42e4-812f-be159ac1f887) and [Todoist](https://mobbin.com/screens/4121eb20-aa88-4eef-9cc2-dfa7c4ccb4fa): sidebar and keyboard-accessible search.
[Speak iOS](https://mobbin.com/screens/42f5f38a-b3df-440d-8a4a-3466eda581da): focused language/audio card with secondary UI kept quiet.
## Preservation
Existing Unified Glass dashboard, focused reading and compact list architecture retained. All learning logic, IDs, 5,396-entry vocabulary, review scheduling, saved progress, backup format, device pronunciation and routing remain. New CSS is a separate semantic override; JS is limited to theme preference and presentation controls. No production deploy of the original GitHub app.

## Refinement: handcrafted focus toolbar
The desktop sidebar is retired. A centered 1080px workspace uses a floating glass header with a segmented switcher and compact keyboard search/theme utilities. The original navigation node moves inside the header at 900px+ and remains the same bottom bar below that width. Nested routes alone show the back action (label derived from the prior existing route); the center shows actual session progress when a drill exposes a step count, or the current nested screen name when no count applies. No progress is invented for word details or practice setup. The mobile toolbar adds a small progress strip on its second row during focus, with the bottom bar preserved. The self-hosted Instrument Sans and JetBrains Mono variable Latin/Latin Extended fonts are bundled under their OFL licenses, with system text for controls.

## Final editorial distillation
Use a single surface per section with hairline-divided rows. Canvas #F5F5F7 / #111113, content rgba(255,255,255,.78) / rgba(28,28,31,.75), flat cobalt CTAs and focus rings. Prioritize session actions rather than decorative grids, use 4–8px related elements and 24–32px section rhythm, one 1.75px SVG icon vocabulary, 170ms ease-out states and .985 press feedback. See AUDIT.md for evidence and specific remediations. The distributed code removes retired prototype rules; original educational data/logic remains unchanged.

## Sprachlabor type system
Amit selected the language-lab direction. DM Mono regular, self-hosted with its SIL OFL license, is the lexical face for the home greeting, German words, study sentences, token drills, conjugations and measured progress. Native sans remains the calm, readable interface face for controls, translations, section labels and explanatory text. The same typography roles apply in both themes and across all routes, preserving the safe-area correction, study logic, local storage and vocabulary. Retired display-font assets remain in the repository for the preceding version but are no longer loaded or precached by this release.

## App-wide DM Mono
Amit confirmed he wants DM Mono everywhere, not a paired system. DM Mono is now the sole UI, reading, lexical and metrics font family, including controls and navigation. System monospace is a fallback only for unsupported characters or unavailable font. The neutral glass palette, core data and learning flows are unchanged.

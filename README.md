# CIXD-FA26-WalterEstrada-Project-2

**Antiquation:** a high-fidelity learning tool for understanding planned obsolescence, for Project 2 of UX/UI in the 21st Century.

A short interactive module that teaches planned obsolescence by making you live through it. You read two real cases (lightbulbs and iPhones), then you flip a light switch until the lamp gives out, and finally you work out what was built to fail.

**Headline claim:** Products can be designed to fail on purpose, and people usually blame themselves or the product, not the decision behind it.

## Links

| What | Link |
|---|---|
| Live prototype | https://cixd2015-6015.github.io/CIXD-FA26-WalterEstrada-Project-2/ |
| Figma design file | https://www.figma.com/design/7LIpsqSNSlaiR1XujM1dvb/UI-FA26-Project-2 |
| Cover Story Canvas (FigJam) | `ADD FIGJAM LINK` |
| Summary | `ADD LINK OR PASTE BELOW` |

## Claim → Figma frame → screen

Every screen is a `<section>` in `index.html` with a `data-figma` attribute naming its frame. You can jump straight to any screen with its URL hash.

| Story beat | Figma frame (node ID) | Live screen |
|---|---|---|
| Introduce the module | Desktop - 1 (82:186) | `#start` |
| Define planned obsolescence | Desktop - 2 (82:191) | `#definition` |
| Card collapses into the fork | Desktop - 2 → 3 · Intro collapse (158:493), frames 84:511 → 84:540 → 84:565 | CSS `collapse` keyframes on Next |
| Choose a path (the fork) | Desktop - 3 (84:590) | `#choose` |
| Case 1: decision, people, world | Desktop - 4 → 4.4 (82:202 … 94:1132) | `#lightbulbs` |
| Case 2: decision, people, world | Desktop - 5 → 5.4 (82:207 … 97:1386) | `#iphones` |
| Set up the test | Desktop - 6 (82:212) | `#ready` |
| Live it: the lamp and switch wear out | Desktop - 7 (82:217), Lamp set (102:1663), Switch set (143:838) | `#test` |
| Recall: how many were planned to fail? | Desktop - 8 (82:219) | `#quiz` |
| Reveal the answer | Desktop - 9 (82:225) | `#answer` |
| Finish | Desktop - 10 (102:1732) | `#done` |

## How it meets the eight build requirements

1. **Loads cleanly:** plain static files with relative paths only. The fonts are self-hosted in `/fonts`, so nothing depends on a third-party server.
2. **Core flow:** all 10 Figma screens plus both paths, the cross-links between paths, the test, the quiz, the reveal, and Start Over.
3. **Color system:** every Figma variable in "Collection 1" is a CSS custom property in `css/styles.css`, named to match. For example, `Primary/200` becomes `--color-primary-200`.
4. **JavaScript interaction:** `js/main.js` handles the path fork, the light switch (each flip swaps in the next Figma lamp and switch variant), the quiz choice, and tap-to-reveal.
5. **CSS motion:** the card collapse, the staggered story cards (timed from the Figma After-Delay interactions: 250 ms delay, 240 ms Smart Animate), the dying-bulb flicker, the answer pop, and button presses. All motion is turned off for `prefers-reduced-motion`.
6. **Figma assets:** everything in `/assets` was exported from the Figma components as SVG, including the background, the four frame shapes, 28 lamp variants and 18 switch variants.
7. **Laptop and phone:** two-column layouts collapse to one column below 760 px, and the wide intro card swaps to the tall card frame.
8. **Accessibility:** every image has alt text. The lamp's alt text updates as the bulb cracks and dims. All controls are real links, buttons or radio inputs, so a keyboard can reach them. Focus moves to each new screen's heading, and the switch and quiz feedback are announced through `aria-live`.

## Changes from the Figma prototype

- The quiz answer is hidden until you tap it. In Figma, the "2" was visible before "Tap to Reveal."
- Fixed typos: "Let's", "bought", "whose bulbs".
- The quiz requires an answer before Next, and the reveal tells you whether you were right.
- The switch takes longer to respond the more you use it. That follows the note in the Components page ("the switch becomes slower when flipping").

## Folder structure

```
index.html
css/styles.css
js/main.js
assets/            SVGs exported from Figma
  lamp/            Lamp component variants 00–27 (even = off, odd = on)
  switch/          Switch component variants 00–17
fonts/             Roboto Black, Anonymous Pro (SIL Open Font License)
```

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and go to `http://localhost:8000`.

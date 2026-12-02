# learnelectronics

A free site for learning electronics from scratch, in English and Italian: from Ohm's law to robots with Arduino and ESP32.
73 chapters in 16 parts, with theory, worked examples, complete sketches, exercises with hidden solutions, 43 interactive demos that run in the browser, eight of them simulations in 3D (a robot to keep balanced with a PID, a line follower, a robot arm, a see-through breadboard), and a component search engine that doubles as a lab inventory.

Un sito gratuito per imparare l'elettronica da zero, in inglese e in italiano.

## Build

```sh
pip install markdown pygments
python3 build.py
```

- `docs/` is the multi-page site, ready for GitHub Pages (Settings → Pages → branch `main`, folder `/docs`). English is at the root, Italian under `it/`.
- `dist/learnelectronics.html` is the same site as a single self-contained file with a language switch.

## Layout

| Path | Content |
| --- | --- |
| `content/NN-part.md` | Italian text, one file per part. Each chapter starts with `=== slug \| Title` |
| `content/NN-part.en.md` | English text, same chapters in the same order |
| `assets/style.css` | The stylesheet, the same as learnmetal plus a few additions |
| `assets/demos.js` | The interactive demos, with their English strings |
| `assets/scene3d.js` | A small WebGL2 renderer for the 3D demos: shadows, materials, an orbit camera. No dependencies |
| `assets/demos3d.js` | The 3D demos: physics, models and their 2D overlay |
| `assets/parts.js` | The component catalogue: one row per part |
| `assets/catalog.js` | The component search and the "my components" inventory |
| `assets/site.js` | Search, theme, language, reading progress, page outline |
| `build.py` | The generator |

## Writing a chapter

```
=== legge-di-ohm | Legge di Ohm
One sentence per line.

{{demo:ohm}}                      a demo from assets/demos.js or assets/demos3d.js
[text](@partitore-di-tensione)    a link to another chapter, by Italian or English slug

E: The exercise.
S: Its solution, hidden until the reader opens it.
```

Each language has its own code blocks, so comments, variable names and messages are in the language of the page.
In an English file, `{{code}}` still stands for the next code block of the Italian chapter: handy for formulas that need no translation.
The build stops if the two files do not have the same chapters and the same number of code blocks.

## Adding a component

Add a row to `assets/parts.js`: name, category, search tags, ratings, interface, pins, Italian text, English text, chapter slug.
In name, ratings, interface and pins, write `testo italiano | English text` when the two languages differ.
The inventory a reader builds is saved in their own browser and can be exported as text.

© 2026 Gabriele Vierti. All rights reserved.

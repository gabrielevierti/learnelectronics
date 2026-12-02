#!/usr/bin/env python3
"""Static site generator for learnelectronics.

    pip install markdown pygments
    python3 build.py

Reads Markdown from content/ and writes the finished site to docs/,
which is what GitHub Pages serves: English at the root, Italian under it/.
It also writes dist/learnelectronics.html, the whole site in a single
self-contained file with a language switch.

Content: one file per section and language, NN-folder.md (Italian) and
NN-folder.en.md (English), with the same chapters in the same order.

    # Section title
    > One-line description of the section.

    === chapter-slug | Chapter title
    Markdown of the chapter...

Extras inside a chapter:
    {{demo:name}}        an interactive demo from assets/demos.js or assets/demos3d.js
  {{sim:circuit}}      after a block of code: the Arduino simulator, with that code and one of the circuits of assets/simui.js
  {{fig:name}}         a drawing from assets/figures.js
  Q: question          then "+ right answer", "- wrong answer" lines and "= why": a quick question
    [text](@slug)        a link to another chapter (Italian or English slug)
    E: question          an exercise
    S: answer            its solution, hidden until the reader opens it
    {{code}}             English files only: the next code block of the Italian chapter, for blocks that need no translation
"""
import html
import json
import re
import shutil
from pathlib import Path

import markdown
from pygments.formatters import HtmlFormatter

ROOT = Path(__file__).parent
CONTENT = ROOT / "content"
ASSETS = ROOT / "assets"
OUT = ROOT / "docs"
DIST = ROOT / "dist"

SITE = "learnelectronics"
AUTHOR = "Gabriele Vierti"
YEAR = "2026"
GITHUB = "https://github.com/gabrielevierti"
LANGS = ("en", "it")
PREFIX = {"en": "", "it": "it/"}
SCRIPTS = ("parts.js", "catalog.js", "demos.js", "demos2.js", "scene3d.js", "demos3d.js", "simcore.js", "simui.js", "figures.js", "examples.js", "site.js")   # examples.js is written by this script

T = {
    "it": dict(
        tagline="Impara l'elettronica da zero: dalla legge di Ohm ai robot con Arduino ed ESP32, con teoria, pratica e demo interattive.",
        home_title=f"{SITE}: impara l'elettronica da zero", skip="Vai al contenuto", chapters="Capitoli", toc="In questa pagina",
        rights="Tutti i diritti riservati.", prev="Precedente", next="Successivo", solution="Mostra la soluzione",
        resources="Risorse", parts="Componenti", parts_slug="componenti", lab="Simulatore", lab_slug="simulatore", lab_cta="Apri il simulatore",
        lab_intro=("Un Arduino Uno che gira nel browser. Scrivi lo sketch, premi Avvia e guarda che cosa fanno LED, servo, display e sensori collegati alla scheda. "
                   "Puoi partire da uno degli sketch delle lezioni oppure da un circuito vuoto, aggiungendo i componenti che ti servono sui pin che vuoi. "
                   "Il simulatore conosce il linguaggio degli sketch, le funzioni di Arduino e le librerie più usate nelle lezioni; non conosce il Wi-Fi, le schede SD e le librerie dell'ESP32."),
        parts_intro=("Un motore di ricerca per i componenti più usati con Arduino ed ESP32: che cosa fanno, a che tensione lavorano, come si collegano e in quale capitolo se ne parla. "
                     "Segna quanti ne hai di ognuno per tenere l'inventario del tuo laboratorio, e aggiungi i tuoi sensori e le tue schede anche se non hanno una sigla."),
        hero="Impara l'elettronica <b>toccando i numeri</b> e guardando il circuito reagire.",
        hero_more="Dalla legge di Ohm ai robot con Arduino ed ESP32. Ogni concetto ha la sua teoria, il suo esempio pratico e, dove serve, una demo interattiva: muovi uno slider e vedi cosa succede.",
        start="Inizia dal primo capitolo", parts_cta="Cerca un componente", path="Il percorso", reset="Azzera il progresso", how="Come funziona",
        notes=[("Un'idea per capitolo.", "Ogni capitolo introduce un solo concetto, spiega perché funziona e mostra come si usa in un circuito vero. I capitoli si appoggiano l'uno sull'altro: conviene seguirli in ordine, ma ognuno si può leggere da solo."),
               ("Teoria e pratica insieme.", "Le formule ci sono tutte, ma arrivano sempre con un esempio numerico e con i componenti che compri davvero: resistenze, condensatori, transistor, sensori, schede."),
               ("Demo interattive.", "I calcolatori e le simulazioni girano nel browser. Non serve installare niente per capire come si comporta un partitore, un circuito RC, un controllo PID o un braccio robotico. Le simulazioni di robotica sono in 3D: un robot da tenere in equilibrio, un segui-linea da mettere a punto, un braccio che prende e posa."),
               ("Un Arduino nel browser.", "Molti sketch delle lezioni girano in un simulatore: cambi il codice, premi Avvia e vedi che cosa fanno LED, pulsanti, servo, display e sensori. Al rallentatore il programma avanza una riga alla volta, e gli errori vengono spiegati in parole semplici."),
               ("Esercizi con soluzione.", "Alla fine di quasi ogni capitolo trovi qualche esercizio. La soluzione è nascosta finché non decidi di aprirla."),
               ("Codice pronto.", "Gli sketch per Arduino ed ESP32 sono completi e commentati: si copiano nell'IDE e si caricano sulla scheda."),
               ("I tuoi componenti.", "La pagina dei componenti è un motore di ricerca e insieme l'inventario del tuo laboratorio.")],
        js=dict(menu="Apri l'elenco dei capitoli", search="Cerca", theme="Passa dal tema chiaro a quello scuro", copy="Copia", copied="Copiato", right="Giusto.", wrong="Non è questa: riprova.",
                none="Nessun risultato per", progress="{n} capitoli letti su {total}.")),
    "en": dict(
        tagline="Learn electronics from scratch: from Ohm's law to robots with Arduino and ESP32, with theory, practice and interactive demos.",
        home_title=f"{SITE}: learn electronics from scratch", skip="Skip to content", chapters="Chapters", toc="On this page",
        rights="All rights reserved.", prev="Previous", next="Next", solution="Show solution",
        resources="Resources", parts="Components", parts_slug="components", lab="Simulator", lab_slug="simulator", lab_cta="Open the simulator",
        lab_intro=("An Arduino Uno that runs in the browser. Write the sketch, press Run and watch what the LEDs, servos, displays and sensors wired to the board do. "
                   "You can start from one of the sketches of the lessons or from an empty circuit, adding the parts you need on the pins you want. "
                   "The simulator knows the language of the sketches, the Arduino functions and the libraries most used in the lessons; it does not know Wi-Fi, SD cards and the ESP32 libraries."),
        parts_intro=("A search engine for the parts most used with Arduino and ESP32: what they do, what voltage they run on, how to wire them and which chapter covers them. "
                     "Mark how many of each you own to keep an inventory of your lab, and add your own sensors and boards even when they have no part number."),
        hero="Learn electronics by <b>changing the numbers</b> and watching the circuit react.",
        hero_more="From Ohm's law to robots with Arduino and ESP32. Every idea comes with its theory, a practical example and, where it helps, an interactive demo: move a slider and see what happens.",
        start="Start with chapter one", parts_cta="Find a component", path="The path", reset="Reset progress", how="How it works",
        notes=[("One idea per chapter.", "Each chapter introduces a single concept, explains why it works and shows how it is used in a real circuit. Chapters build on each other: follow them in order, though each one can be read on its own."),
               ("Theory and practice together.", "All the formulas are here, but they always come with a worked example and with the parts you actually buy: resistors, capacitors, transistors, sensors, boards."),
               ("Interactive demos.", "The calculators and simulations run in your browser. Nothing to install to see how a divider, an RC circuit, a PID loop or a robot arm behaves. The robotics simulations are in 3D: a robot to keep balanced, a line follower to tune, an arm that picks and places."),
               ("An Arduino in the browser.", "Many sketches of the lessons run in a simulator: you change the code, press Run and see what LEDs, buttons, servos, displays and sensors do. In slow motion the program moves one line at a time, and mistakes are explained in plain words."),
               ("Exercises with solutions.", "Almost every chapter ends with a few exercises. The solution stays hidden until you choose to open it."),
               ("Ready-to-use code.", "The Arduino and ESP32 sketches are complete and commented: copy them into the IDE and upload them to the board."),
               ("Your components.", "The components page is a search engine and, at the same time, the inventory of your lab.")],
        js=dict(menu="Open the chapter list", search="Search", theme="Switch between light and dark", copy="Copy", copied="Copied", right="Correct.", wrong="Not this one: try again.",
                none="No results for", progress="{n} of {total} chapters read.")),
}

LOGO = ('<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#fe8b3c"/>'
        '<path d="M4 16h5l2-6 4 12 4-12 2 6h7" fill="none" stroke="#202a34" stroke-width="2.6" '
        'stroke-linecap="round" stroke-linejoin="round"/></svg>')
FAVICON = "data:image/svg+xml," + LOGO.replace("#", "%23").replace('"', "'").replace("<", "%3C").replace(">", "%3E")
GH_ICON = ('<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38'
           'l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66'
           '.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 4 0'
           'c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2'
           'c0 .21.15.46.55.38A8 8 0 0 0 8 0z"/></svg>')
FENCE = re.compile(r"^```.*?^```[ \t]*$", re.M | re.S)
e = html.escape


def slugify(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def parse(path):
    head, *parts = re.split(r"^=== *(.+?) *\| *(.+?) *$", path.read_text(encoding="utf-8"), flags=re.M)
    return (re.search(r"^# (.+)$", head, re.M).group(1).strip(), re.search(r"^> (.+)$", head, re.M).group(1).strip(),
            [dict(slug=parts[i], title=parts[i + 1], md=parts[i + 2].strip()) for i in range(0, len(parts), 3)])


def fill_code(en_md, it_md, where):
    """Replace every {{code}} of an English chapter with the matching code block of the Italian one."""
    blocks, out, used, fenced = FENCE.findall(it_md), [], 0, False
    for line in en_md.split("\n"):
        if line.startswith("```"):
            fenced = not fenced
            used += fenced                      # an explicit block stands for one Italian block
        elif line.strip() == "{{code}}" and not fenced:
            if used >= len(blocks):
                raise SystemExit(f"{where}: more code blocks than the Italian chapter")
            line = blocks[used]
            used += 1
        out.append(line)
    if used != len(blocks):
        raise SystemExit(f"{where}: {used} code blocks, the Italian chapter has {len(blocks)}")
    return "\n".join(out)


def load():
    sections, missing = [], []
    for path in sorted(p for p in CONTENT.glob("*.md") if not p.name.endswith(".en.md")):
        it = parse(path)
        en_path = path.with_name(path.stem + ".en.md")
        en = parse(en_path) if en_path.exists() else None
        if en is None:
            missing.append(path.name)
            en = it
        if len(en[2]) != len(it[2]):
            raise SystemExit(f"{en_path.name}: {len(en[2])} chapters, the Italian file has {len(it[2])}")
        section = dict(it=dict(title=it[0], blurb=it[1], folder=re.sub(r"^\d+-", "", path.stem)),
                       en=dict(title=en[0], blurb=en[1], folder=slugify(en[0]) if en is not it else re.sub(r"^\d+-", "", path.stem)), chapters=[])
        for a, b in zip(it[2], en[2]):
            if b is not a:
                b["md"] = fill_code(b["md"], a["md"], f"{en_path.name} / {b['slug']}")
            section["chapters"].append(dict(id=a["slug"], it=a, en=b, sec=section))
        sections.append(section)
    if missing:
        print("not translated yet:", ", ".join(missing))
    return sections


def inline(text):
    out = markdown.markdown(text)
    return out[3:-4] if out.startswith("<p>") and out.endswith("</p>") else out


def render(md, href, lang):
    """Chapter Markdown to HTML."""
    md = re.sub(r"\]\(@([a-z0-9-]+)\)", lambda m: "](" + href(m.group(1)) + ")", md)
    lines, items = [], []

    def flush():
        if items:
            body = "".join(
                "<li>" + inline(q) + (f'<details class="solution"><summary>{T[lang]["solution"]}</summary><p>{inline(s)}</p></details>' if s else "") + "</li>"
                for q, s in items)
            lines.extend(["", f'<ol class="ex">{body}</ol>', ""])
            items.clear()

    quiz = []

    def flush_quiz():
        if quiz:
            q = quiz[0]
            opts = "".join(f'<button type="button" data-ok="{int(ok)}">{inline(text)}</button>' for ok, text in q["o"])
            why = f'<p class="quiz-why" hidden>{inline(q["w"])}</p>' if q["w"] else ""
            lines.extend(["", f'<div class="quiz"><p class="quiz-q">{inline(q["q"])}</p><div class="quiz-opts">{opts}</div><p class="quiz-out" aria-live="polite" hidden></p>{why}</div>', ""])
            quiz.clear()

    for line in md.split("\n"):
        if line.startswith("Q: "):              # a question with one right answer: "+ right", "- wrong", "= why"
            flush()
            flush_quiz()
            quiz.append(dict(q=line[3:], o=[], w=""))
        elif quiz and line[:2] in ("+ ", "- "):
            quiz[0]["o"].append((line[0] == "+", line[2:]))
        elif quiz and line.startswith("= "):
            quiz[0]["w"] = line[2:]
        elif line.startswith("E: "):
            flush_quiz()
            items.append([line[3:], ""])
        elif line.startswith("S: ") and items:
            items[-1][1] = line[3:]
        elif not line.strip() and items:
            continue
        else:
            flush()
            flush_quiz()
            tag = re.fullmatch(r"\{\{(demo|sim|fig):([a-z0-9-]+)\}\}", line.strip())
            if not tag:
                lines.append(line)
            elif tag.group(1) == "demo":
                lines.extend(["", f'<div class="lm-demo" data-demo="{tag.group(2)}"></div>', ""])
            elif tag.group(1) == "sim":         # goes right after a block of code, which becomes its editor
                lines.extend(["", f'<div class="lm-sim" data-circuit="{tag.group(2)}"></div>', ""])
            else:
                lines.extend(["", f'<figure class="lm-fig" data-fig="{tag.group(2)}"></figure>', ""])
    flush()
    flush_quiz()
    return markdown.markdown("\n".join(lines), extensions=["fenced_code", "codehilite", "tables", "admonition", "attr_list", "nl2br"],
                             extension_configs={"codehilite": {"guess_lang": False}})


def plain(body):
    text = re.sub(r"<details.*?</details>", " ", body, flags=re.S)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", text))).strip()


def build():
    sections = load()
    chapters = [c for s in sections for c in s["chapters"]]
    by_id = {c["id"]: c for c in chapters}
    assert len(by_id) == len(chapters), "duplicate chapter slug"
    by_any = dict(by_id)
    for c in chapters:                          # an English slug must not name another chapter
        other = by_any.setdefault(c["en"]["slug"], c)
        if other is not c:
            raise SystemExit(f'slug {c["en"]["slug"]} is used by two chapters')
    demos_src = "".join((ASSETS / name).read_text(encoding="utf-8") for name in ("demos.js", "demos2.js", "demos3d.js"))
    for row in re.findall(r'"([a-z0-9-]+)"\]\s*,?\s*$', (ASSETS / "parts.js").read_text(encoding="utf-8"), flags=re.M):
        if row not in by_id:
            raise SystemExit(f"parts.js: unknown chapter {row}")

    circuits = set(re.findall(r'"?([a-z0-9-]+)"?: \[', re.search(r"var CIRCUITS = \{(.*?)\n  \};", (ASSETS / "simui.js").read_text(encoding="utf-8"), re.S).group(1)))
    figures = set(re.findall(r"^  F\.([a-z0-9]+) = ", (ASSETS / "figures.js").read_text(encoding="utf-8"), flags=re.M))
    examples = []
    for c in chapters:
        found = {lang: re.findall(r"```cpp\n(.*?)```\s*\n\{\{sim:([a-z0-9-]+)\}\}", c[lang]["md"], flags=re.S) for lang in LANGS}
        if [n for _, n in found["it"]] != [n for _, n in found["en"]]:
            raise SystemExit(f'{c["id"]}: the simulators differ between the two languages')
        for k, (_, name) in enumerate(found["it"]):
            if name not in circuits:
                raise SystemExit(f'{c["id"]}: unknown circuit {name}')
            examples.append(dict(id=f'{c["id"]}.{k + 1}', circuit=name, sec={lang: c["sec"][lang]["title"] for lang in LANGS},
                                 title={lang: c[lang]["title"] + (f" · {k + 1}" if len(found["it"]) > 1 else "") for lang in LANGS}, code={lang: found[lang][k][0].rstrip("\n") for lang in LANGS}))

    pyg = (HtmlFormatter(style="friendly").get_style_defs(".codehilite")
           + "\n" + HtmlFormatter(style="monokai").get_style_defs('html[data-theme="dark"] .codehilite'))
    css = (ASSETS / "style.css").read_text(encoding="utf-8") + "\n" + re.sub(r"^.*\.codehilite \{ background:.*$", "", pyg, flags=re.M)
    js = {name: (ASSETS / name).read_text(encoding="utf-8") for name in SCRIPTS if name != "examples.js"}
    js["examples.js"] = "window.LE_SIMS=" + json.dumps(examples, ensure_ascii=False).replace("</", "<\\/") + ";"

    for single in (False, True):
        def path(lang, page):                   # path of a page from the site root; page is a chapter, "home" or "parts"
            if page == "home":
                return PREFIX[lang] + "index.html"
            if page in ("parts", "lab"):
                return PREFIX[lang] + T[lang][page + "_slug"] + ".html"
            return f'{PREFIX[lang]}{page["sec"][lang]["folder"]}/{page[lang]["slug"]}.html'

        def href(lang, page, root):
            if single:                          # every language has its own #slug
                return "#" + (page if page == "home" else T[lang][page + "_slug"] if page in ("parts", "lab") else page[lang]["slug"])
            return root + path(lang, page)

        def resolve(lang, root):
            def go(slug):
                if slug in ("componenti", "components"):
                    return href(lang, "parts", root)
                if slug in ("simulatore", "simulator"):
                    return href(lang, "lab", root)
                if slug not in by_any:
                    raise SystemExit(f"unknown chapter: {slug}")
                return href(lang, by_any[slug], root)
            return go

        def nav(lang, root):
            out = []
            for s in sections:
                links = "".join(f'<li><a data-slug="{c["id"]}" href="{href(lang, c, root)}">{e(c[lang]["title"])}</a></li>' for c in s["chapters"])
                out.append(f'<div class="nav-section"><h4>{e(s[lang]["title"])}</h4><ul>{links}</ul></div>')
            out.append(f'<div class="nav-section"><h4>{T[lang]["resources"]}</h4><ul><li><a data-slug="simulatore" href="{href(lang, "lab", root)}">{T[lang]["lab"]}</a></li><li><a data-slug="componenti" href="{href(lang, "parts", root)}">{T[lang]["parts"]}</a></li></ul></div>')
            return "".join(out)

        def chapter_body(lang, i, root):
            c, t = chapters[i], T[lang]
            body = render(c[lang]["md"], resolve(lang, root), lang)
            for name in re.findall(r'data-demo="([a-z0-9-]+)"', body):
                if f"D.{name} = " not in demos_src:
                    raise SystemExit(f'{c["id"]}: unknown demo {name}')
            for name in re.findall(r'data-fig="([a-z0-9-]+)"', body):
                if name not in figures:
                    raise SystemExit(f'{c["id"]}: unknown figure {name}')
            count = iter(range(1, 99))          # each simulator keeps the reader's changes under its own name
            body = re.sub(r'<div class="lm-sim" ', lambda m: f'<div class="lm-sim" data-key="{c["id"]}.{next(count)}.{lang}" ', body)
            c[lang]["text"] = plain(body)
            pager = ""
            if i > 0:
                pager += f'<a class="prev" href="{href(lang, chapters[i - 1], root)}"><small>{t["prev"]}</small>{e(chapters[i - 1][lang]["title"])}</a>'
            if i + 1 < len(chapters):
                pager += f'<a class="next" href="{href(lang, chapters[i + 1], root)}"><small>{t["next"]}</small>{e(chapters[i + 1][lang]["title"])}</a>'
            return (f'<article data-slug="{c["id"]}"><p class="crumb">{e(c["sec"][lang]["title"])}</p><h1>{e(c[lang]["title"])}</h1>{body}</article>'
                    f'<nav class="pager">{pager}</nav>')

        def parts_body(lang):
            t = T[lang]
            return (f'<article data-slug="componenti"><p class="crumb">{t["resources"]}</p><h1>{t["parts"]}</h1><p>{t["parts_intro"]}</p>'
                    f'<div id="parts-app"></div></article>')

        def lab_body(lang):
            t = T[lang]
            return (f'<article data-slug="simulatore"><p class="crumb">{t["resources"]}</p><h1>{t["lab"]}</h1><p>{t["lab_intro"]}</p>'
                    f'<div id="sim-lab"></div></article>')

        def home_body(lang, root):
            t, parts = T[lang], []
            for s in sections:
                chips = "".join(f'<li><a data-slug="{c["id"]}" href="{href(lang, c, root)}">{e(c[lang]["title"])}</a></li>' for c in s["chapters"])
                parts.append(f'<li><div class="syl-head"><h3>{e(s[lang]["title"])}</h3><p>{e(s[lang]["blurb"])}</p></div><ul>{chips}</ul></li>')
            notes = "".join(f"<p><strong>{a}</strong> {b}</p>" for a, b in t["notes"])
            return f'''<section class="hero"><div><h1>{t["hero"]}</h1><p>{t["hero_more"]}</p>
<div class="hero-actions"><a class="cta" href="{href(lang, chapters[0], root)}">{t["start"]}</a><a class="cta ghost" href="{href(lang, "lab", root)}">{t["lab_cta"]}</a><a class="cta ghost" href="{href(lang, "parts", root)}">{t["parts_cta"]}</a></div></div>
<div class="lm-demo" data-demo="balance"></div></section>
<section class="syllabus"><div class="syl-top"><h2>{t["path"]}</h2><p class="progress"><span></span> <button type="button">{t["reset"]}</button></p></div><ol>{"".join(parts)}</ol></section>
<section class="syllabus home-notes"><h2>{t["how"]}</h2>{notes}</section>'''

        def shell(lang, title, body, root, page, extra=""):
            """One page. In the single-file build lang is None: both languages are in the page and CSS shows one."""
            langs = LANGS if single else (lang,)

            def ml(f, tag="span"):
                return "".join(f'<{tag} data-l="{l}">{f(l)}</{tag}>' for l in langs) if single else f(lang)

            config = dict(single=single, root=root, total=len(chapters),
                          T={l: dict(T[l]["js"], chapters=T[l]["chapters"], desc=T[l]["tagline"]) for l in LANGS})
            if single:
                head = f"<style>{css}</style>"
                boot = 'var l;try{l=localStorage.getItem("le-lang")}catch(e){}document.documentElement.lang=l||((navigator.language||"").slice(0,2)==="it"?"it":"en");'
                tail = f"<script>window.LE={json.dumps(config, ensure_ascii=False)};window.LE_INDEX={index_json};</script>" + "".join(f"<script>{js[n]}</script>" for n in SCRIPTS)
                switch = "".join(f'<button type="button" data-set-lang="{l}">{l.upper()}</button>' for l in LANGS)
                home = "#home"
            else:
                head = f'<link rel="stylesheet" href="{root}assets/style.css">'
                boot = ""
                tail = (f"<script>window.LE={json.dumps(config, ensure_ascii=False)};</script><script src=\"{root}assets/search-index.{lang}.js\"></script>"
                        + "".join(f'<script src="{root}assets/{n}"></script>' for n in SCRIPTS))
                current = {l: ' aria-current="true"' if l == lang else "" for l in LANGS}
                switch = "".join(f'<a href="{root}{path(l, page)}"{current[l]}>{l.upper()}</a>' for l in LANGS)
                home = root + path(lang, "home")
            return f'''<!DOCTYPE html>
<html lang="{lang or "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(T[lang or "en"]["tagline"])}">
<link rel="icon" href="{FAVICON}">
<script>(function(){{var t;try{{t=localStorage.getItem("theme")}}catch(e){{}}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");{boot}}})();</script>
{head}
</head>
<body class="{"home" if page == "home" else ""}">
<a class="skip" href="#view">{ml(lambda l: T[l]["skip"])}</a>
<header class="topbar">
<button class="icon-btn" id="menu-toggle" type="button" data-aria="menu"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 4h14M2 9h14M2 14h14"/></svg></button>
<a class="brand" href="{home}">{LOGO}<span>learn<b>electronics</b></span></a>
<div class="search" role="search"><input id="search-input" type="search" autocomplete="off" data-aria="search"><div class="search-results" id="search-results" hidden></div></div>
<button class="icon-btn" id="search-toggle" type="button" data-aria="search"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="8" r="5"/><path d="M12 12l4 4"/></svg></button>
<div class="site-lang">{switch}</div>
<button class="icon-btn" id="theme-toggle" type="button" data-aria="theme"><svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M9 1a8 8 0 1 0 0 16V1z"/><circle cx="9" cy="9" r="7.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
<a class="icon-btn" href="{GITHUB}" aria-label="GitHub">{GH_ICON}</a>
</header>
<div class="layout">
<nav class="sidebar" data-aria="chapters">{ml(lambda l: nav(l, root), "div")}</nav>
<main class="content"><div id="view">{body}</div>
<footer class="site-footer"><p>© {YEAR} {AUTHOR}. {ml(lambda l: T[l]["rights"])}</p><a href="{GITHUB}">{GH_ICON} github.com/gabrielevierti</a></footer>
</main>
<aside class="toc" hidden><h4>{ml(lambda l: T[l]["toc"])}</h4><ul></ul></aside>
</div>
{extra}
{tail}
</body>
</html>
'''

        def index(lang):
            return [dict(s=c["id"], g=c[lang]["slug"], u=path(lang, c), t=c[lang]["title"], c=c["sec"][lang]["title"], x=c[lang]["text"]) for c in chapters]

        if single:
            templates = []
            for lang in LANGS:
                templates.append(f'<template data-page="home" data-slug="home" data-lang="{lang}" data-title="{SITE}">{home_body(lang, "")}</template>')
                templates.append(f'<template data-page="componenti" data-slug="{T[lang]["parts_slug"]}" data-lang="{lang}" data-title="{T[lang]["parts"]} · {SITE}">{parts_body(lang)}</template>')
                templates.append(f'<template data-page="simulatore" data-slug="{T[lang]["lab_slug"]}" data-lang="{lang}" data-title="{T[lang]["lab"]} · {SITE}">{lab_body(lang)}</template>')
                for i, c in enumerate(chapters):
                    templates.append(f'<template data-page="{c["id"]}" data-slug="{c[lang]["slug"]}" data-lang="{lang}" data-title="{e(c[lang]["title"])} · {SITE}">{chapter_body(lang, i, "")}</template>')
            index_json = json.dumps({lang: index(lang) for lang in LANGS}, ensure_ascii=False).replace("</", "<\\/")
            DIST.mkdir(exist_ok=True)
            (DIST / "learnelectronics.html").write_text(shell(None, SITE, "", "", "home", "".join(templates)), encoding="utf-8")
        else:
            if OUT.exists():
                shutil.rmtree(OUT)
            (OUT / "assets").mkdir(parents=True)
            (OUT / ".nojekyll").write_text("")
            (OUT / "assets" / "style.css").write_text(css, encoding="utf-8")
            for name in SCRIPTS:
                (OUT / "assets" / name).write_text(js[name], encoding="utf-8")

            def write(lang, page, title, body_of):
                target = OUT / path(lang, page)
                root = "../" * path(lang, page).count("/")
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(shell(lang, title, body_of(root), root, page), encoding="utf-8")

            for lang in LANGS:
                for i, c in enumerate(chapters):
                    write(lang, c, f'{c[lang]["title"]} · {SITE}', lambda root, i=i: chapter_body(lang, i, root))
                write(lang, "home", T[lang]["home_title"], lambda root: home_body(lang, root))
                write(lang, "parts", f'{T[lang]["parts"]} · {SITE}', lambda root: parts_body(lang))
                write(lang, "lab", f'{T[lang]["lab"]} · {SITE}', lambda root: lab_body(lang))
                (OUT / "assets" / f"search-index.{lang}.js").write_text("window.LE_INDEX=" + json.dumps(index(lang), ensure_ascii=False) + ";", encoding="utf-8")

    words = {lang: sum(len(c[lang]["text"].split()) for c in chapters) for lang in LANGS}
    demos = len(re.findall(r"^  D\.[a-z0-9]+ = ", demos_src, flags=re.M))
    print(f"{len(sections)} sections, {len(chapters)} chapters, {demos} demos, {len(examples)} simulators, {len(figures)} figures, words: {words} -> {OUT.name}/ and {DIST.name}/learnelectronics.html")


if __name__ == "__main__":
    build()

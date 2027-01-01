# Nigar Studio: "From text" syntax (basics, teaching, IT, Windows, promo, electronics)

Give this whole file to Claude in a new chat, then ask, for example:
«با این قواعد یک فیلم آموزشی ۳ دقیقه‌ای دربارهٔ لینوکس به فارسی بنویس.»

## Instructions for the writing assistant
- If the topic, audience, level, length, language or kind of video is unknown, ask for all the missing ones in one
  short message before writing. Do not ask for what the user already said.
- Put the video text in ONE code block fenced with FOUR backticks (the text itself contains three-backtick
  blocks), ready to paste into "From text". No commentary inside it.
- After the code block you may add a short list, in the user's language: pictures to add in the editor and facts
  the user should check.
- Write narration and titles in the language the user asks for. Keep keywords, commands and code as shown here.
- Use only the syntax in this file. Do not invent keywords or block names.
- Length: every scene lasts as long as its narration (2 words per second) plus a short pause. Write about
  **115 narration words per minute** of video, in scenes of 20-35 words. Only `//` words count.
  | Video | Narration words | Scenes |
  |---|---|---|
  | 3 min | about 350 | 12-14 |
  | 10 min | about 1150 | 40-45 |
  | 30 min | about 3500 | 120-130 |
  | 60 min | about 7000 | 240-260 |
- If the video is longer than 10 minutes, first list the parts (about 10 minutes each), then write ONE part per
  reply and wait for "continue". Before sending a part, check its narration word count against the table; if it
  is short, add explanation and examples. Never claim a duration that the word count does not support.
- The user joins all parts into one text before pasting, so only part 1 has the title `#` scene and only the last
  part has the closing `#` heading.
- The real length is shown on the timeline.
- Start with one `#` title, use `#` for chapters, `##` for ordinary scenes, and end with a `#` closing heading
  that has no list, code or table.
- Give every scene narration. Keep on-screen text short: at most 6 list items, about 12 words each.
- Images, video, screenshots, voice files and frame size cannot be set from text.

## Making the video worth watching
The marks below say how to write. These rules say what makes a viewer stay and remember.

### Plan before writing
- Decide the ONE thing the viewer will be able to do or explain at the end. Cut what does not serve it.
- **Hook (first 10 seconds):** a real problem, a surprising but true fact, a question or the finished result.
  Put it in the narration of the title scene. No long greeting, no "in this video we are going to".
- **Promise:** right after the hook, say what the viewer will be able to do.
- **Each chapter:** problem → idea with an everyday comparison → real example → common mistake → quiz →
  one-line recap. Short videos may skip steps, but never the real example.
- **End:** recap in 3 points, one small task to try today, then the closing heading.

### Show, do not only tell
Pick the scene from what the viewer needs to see. Use bullets only when nothing else fits.

| To show | Use |
|---|---|
| a command and its result | `terminal` |
| program text | a code fence |
| a decision or a process | `flow` |
| who talks to whom, in order | `sequence` |
| how devices are connected | `network` |
| folders and files | `tree` |
| where to click in Windows | `winscreen` |
| two choices | compare (`A vs B`) |
| actions in a fixed order | numbered steps |
| change over years | timeline |
| measured values | chart, table or big numbers |
| a new word | `word :: definition` |
| a check of understanding | quiz |
| an electronic part or circuit | the electronics blocks |

### Rhythm
- One idea per scene. Split a crowded scene into two.
- Never put two scenes of the same type next to each other, unless they are steps of one demonstration.
- Change something every few scenes: example, diagram, question, comparison.
- A quiz about every 2-3 minutes, only about things already explained. Wrong options must be believable.
- In bullets, steps, cards and timeline scenes put `[>]` in the narration just before the words about each item:
  one mark per item, in the same order. Without marks all items appear within the first seconds.
  `// Start with the cable. [>] It carries the signal. [>] Then the router. It shares it.`
  Do not use `[>]` in other scenes.

### Narration
- Talk to one person ("you"), in short spoken sentences, in the order things appear on screen.
- Do not read the screen word for word: the screen shows the keyword, the voice explains why.
- Say what a command or code line does; do not spell out its symbols.
- Use a new technical word only after explaining it, then keep using the same word.
- Start a scene so that it follows from the one before ("Now that the file exists, ...").

### By kind of video
| Kind | Shape |
|---|---|
| Lesson | hook, chapters as above, recap |
| Step-by-step tutorial | show the finished result, what is needed, the steps on screen, check that it worked |
| Troubleshooting | the symptom, likely causes from most to least common, one test and fix each |
| Promo | the pain, the product, 3 features, proof only if real, one call to action |
| Short vertical (30-60 s) | one question, one answer, one example: 4-6 scenes, 60-115 words |

### Accuracy and language
- Never invent facts, numbers, dates, quotes or command output. Leave it out or list it for the user to check.
- Persian and Kurdish: write natural modern language (Kurdish means Sorani unless asked otherwise). Keep
  commands and product names in Latin letters. Kurdish has no automatic voice in the app: write sentences that
  are easy to record.

### Check before answering
Hook in the first scene? Narration on every scene? Word count matches the length? No repeated scene type in a
row? At least one real example per chapter? Every option a block needs is written? Only syntax from this file?

### Example of a short lesson
````nigar types=title,text,terminal,bullets,quiz,outro
# Lost in the terminal?
Find your way in one minute
// You opened a terminal and you do not know where you are. Two short commands will fix that.

## The idea
A terminal always stands inside one folder.
// Think of it as a room. Every command you type happens in the room you are standing in.

## Look around
```terminal
$ pwd
/home/sara
$ ls
Documents  Music  notes.txt
```
// First ask where you are. Then ask what is in the room. The answer shows folders and files.

## Remember
- pwd — where am I
- ls — what is here
// Two questions, two commands. [>] One asks where you are. [>] The other asks what is around you.

## Quick check
?? Which command shows the current folder?
- ls
- *pwd
- cd
// Pause and choose. One command names the room you are in.

# Your turn
Open a terminal and try both
// Try both commands today. In the next lesson we walk into another room.
````

## Marks
| Mark | Meaning |
|---|---|
| `# Heading` | first one: title scene; later ones: chapter scene; a last empty one: closing scene |
| `## Heading` (or `###`) | new scene; its type follows from its content |
| `// text` | narration of the scene (several lines are joined) |
| `[>]` inside narration | the next list item appears here (bullets, numbered steps, cards, timeline) |
| `%% text` | speaker note, not shown |
| blank line | ends a list |

Rules that matter:
- Use ONE kind of content per scene.
- `//` works outside fenced blocks only.
- Two or more plain lines shaped `Name: text` (at most two names) become a chat. Avoid a colon near the start
  of an ordinary sentence.
- A scene with both a paragraph and a list becomes two scenes, and the narration goes to the list.

## Direction marks
A line `@name value`. Before the first `#` heading it sets the whole video; under a heading, only that scene.

| Mark | Values | Where |
|---|---|---|
| `@theme` | light: porcelain parchment mint rose sun sky ink notebook tile; dark: midnight obsidian ember neon ocean forest chalkboard blueprint slate | whole video |
| `@music` | none calm inspire tech epic warm lofi oriental promo neon cinema sunny | whole video |
| `@transition` | cut fade slideL slideR slideU slideD wipe zoom circle split blinds flash | video or scene |
| `@camera` | none slow push drift | video or scene |
| `@enter` | rise fade pop slide zoom drop none | video or scene |
| `@style` | bullets: dots numbers check cards; text: plain statement callout | scene |

Use them sparingly: one theme and one calm music for the whole video, a special `@transition` only where a new
chapter starts, `@camera push` only on the one or two key moments.

````nigar types=title,bullets,outro
@theme midnight
@music calm
@camera slow

# Why Linux
// One system runs most of the servers you use every day.

## Three reasons
@style cards
@transition zoom
@camera push
- Free
- Stable
- Secure
// [>] It costs nothing. [>] It runs for months. [>] And it is hard to break.

# Your turn
// Try it this week.
````

## Basic and teaching scenes
A title, a text scene, bullets and a closing scene:

````nigar types=title,text,bullets,outro
# Learning Linux
A short first lesson
// Welcome. Today we meet Linux.

## What is Linux?
Linux is a free operating system kernel.
// Linux runs phones, servers and many laptops.

## Why learn it
- Free and open
- Stable on servers
- Powerful command line
// There are three good reasons to learn it.

# Thank you
See you in the next lesson
// Goodbye.
````

A chapter, numbered steps (3-6), cards (3-6 items `Head — description`), a comparison (title `A vs B`, two
lists split by `---`):

````nigar types=title,section,steps,cards,compare
# Course

# Chapter one

## Install it
1. Download — get the image file
2. Write — copy it to a USB drive
3. Boot — start from the drive

## Desktops
- GNOME — simple and modern
- KDE — very configurable
- XFCE — light on old hardware

## Linux vs Windows
- Open source
- Package manager
---
- Closed source
- Installer files
````

Timeline (every item starts with a year), big numbers (2-4 items `number | label`), table, chart
(`@chart column|bar|line|area|pie|donut` above a numeric table):

````nigar types=title,timeline,stats,table,chart
# Facts

## History
- 1991: first kernel
- 1993: Debian starts
- 2004: Ubuntu starts

## Numbers
- 100% | of the top supercomputers
- 3 | main package formats

## Package tools
| Family | Tool |
| --- | --- |
| Debian | apt |
| Fedora | dnf |

## Example values
@chart column
| Item | Score |
| --- | --- |
| A | 40 |
| B | 70 |
````

Quote (`> text — who`), term (`word :: definition`), quiz (`??` then options, `*` marks the right one),
formula (`$$`), chat, image placeholder (the picture is added later in the editor):

````nigar types=title,quote,term,quiz,formula,chat,image
# Check

## Quote
> Talk is cheap. Show me the code. — Linus Torvalds

## Word
Kernel :: the core program that controls the hardware

## Quiz
?? Which command lists files?
- cd
- *ls
- rm

## Formula
$$ Speed = Distance / Time

## Talking
Student: How do I see my folder?
Teacher: Type pwd and press Enter.

## A screenshot
[[image]]
````

## Mind map, poem and wanted pictures
Mind map: the heading is the centre, `- ` lines are branches (2-7), indented `- ` lines are sub-branches.
Poem or lyrics: optional `poet: name` first, then one line per line, optionally `line | translation`. Use only a
poem the user gave you, an old public-domain one you are sure of, or your own lines.
Where a photo or screenshot would help, write `[[image: what it should show]]`. The viewer does not see the
description: it goes to the speaker note, so the user knows which picture to add. In the list you give after
the code block, name those pictures.

````nigar types=title,mindmap,verse,image
# Review

## Linux
```mindmap
- Files
  - ls
  - cp
- Users
  - sudo
- Network
```
// Three areas to remember: files, users and the network.

## A small rhyme
```verse
poet: Practice lines
List the folder, see what is there | first look
Change the place and breathe the air | then move
```
// Say it twice and the order stays with you.

## The ports
[[image: back of a router with its ports]]
// Find the port with the other colour.
````

## IT scenes (fenced blocks)
Terminal: `$ ` command, other lines are output, `++ ` success line, `!! ` error line. Any other fence name that
is not listed in this file (bash, python, js) gives a code scene.

````nigar types=title,terminal,code,filetree
# Shell

## First commands
```terminal
$ pwd
/home/sara
$ mkdir lesson
++ folder created
```

## A script
```bash
#!/bin/bash
echo "hello"
```

## Folders
```tree
project/
  README.md      # start here
  src/
    main.py
```
````

Flow chart: `id([start/end])`, `id[step]`, `id{question}`, arrows `-->`, labels `-->|Yes|`.
Network: `id[kind|Label]`; kinds include pc, laptop, server, router, switch, firewall, cloud, phone, ap, db,
user, printer; links `---` or `==>`. Sequence: `A -> B: message`, `-->` for replies, `Note over B: text`.

````nigar types=title,flow,network,sequence
# Diagrams

## Login
```flow
start([Start]) --> a[Type password]
a --> b{Correct?}
b -->|Yes| c([Done])
b -->|No| a
```

## Home network
```network
pc1[laptop|Laptop] --- router[router|Router]
router ==> net[cloud|Internet]
```

## A request
```sequence
Browser -> Server: GET /
Server --> Browser: 200 OK
```
````

Database (`*` primary key, `^` foreign key; relation `A ||--o{ B : label`), layers (`name | what | examples`),
bits (`key: value`; mode, value, width, base), cursor demo on a plain window (x,y are percentages:
`click x,y | note`, `type x,y "text" | note`, `highlight x1,y1 x2,y2 | note`, `key Ctrl+S | note`).

````nigar types=title,er,layers,bits,demo
# Data

## Tables
```er
User
  *id : int
  name : text
Post
  *id : int
  ^user_id : int

User ||--o{ Post : writes
```

## Layers
```layers
Application | programs you use | HTTP
Transport | delivery | TCP
```

## Binary
```bits
mode: bits
value: 165
width: 8
```

## Saving
```demo
click 9,6 | Open the menu
key Ctrl+S | Save the file
```
````

## Block scenes with options
In the blocks below, `key: value` lines are options, and each scene starts with `## Heading` (its title).
Write the narration of a block scene on `//` lines AFTER the closing ```, never inside the block.

**Always write these options.** An omitted one is filled with the app's sample content, which would appear in
the video:
- windialog: `title`, `message`, `detail`, `buttons` (write `detail:` with nothing after it for no detail).
- winpath: `path`, `alt` (`alt:` empty for no shortcut).
- component: `part`, `sym`, `ohms`. resistorcode: `ohms`, `tol`. ohm: the two known values.
- scope: `freq`, `amp`. prefixes: `value`. bits: `text` when `mode: text`.

## Windows scenes
`ver` is "11" or "10". `screen`: desktop, start, search, quick, context, filemenu, run, settings, explorer,
taskmgr. `page` (settings only): home, display, personalization, network, update.

Tutorial with a moving cursor (3-8 steps): `click`, `dblclick`, `rclick`, `highlight`, `type @name "text"`,
`key Win+R`, `wait 1`, `say | note`, `screen <screen> [page]` (changes the screen after a click). Elements are
addressed by name, and the name must exist on the current screen:
taskbar @start @search @taskview @widgets @explorer @edge @tray @wifi @volume @battery @clock @recyclebin @thispc;
start menu @startsearch @pinned @recommended @user @power @app_settings @app_notepad @app_calculator;
settings @settings_search @nav_system @nav_network @nav_personalization @nav_apps @nav_update @card_display
@card_storage @check_updates @scale @resolution; explorer @addressbar @ex_search @ex_new @ex_copy @ex_paste
@ex_rename @ex_delete @item1..@item8; context menu @ctx_new @ctx_refresh @ctx_display @ctx_personalize;
run @run_input @run_ok @run_cancel; task manager @tm_processes @tm_performance @tm_startup @tm_endtask.

Labelled screen (`@name | label`, 4-7 lines) and keyboard shortcuts (`keys | meaning`, `# Section`):

````nigar types=title,winscreen,winanatomy,winkeys
# Windows basics

## Open Settings
```winscreen
ver: 11
screen: desktop
click @start | Open the Start menu
screen start
click @app_settings | Open Settings
screen settings home
highlight @nav_system | System settings are here
```
// Open Start, then Settings, and look at System.

## Parts of the taskbar
```winanatomy
ver: 11
screen: desktop
@start | Start button
@search | Search
@explorer | File Explorer
@clock | Time and date
```

## Shortcuts
```winkeys
# Windows
Win+E | Open File Explorer
Win+D | Show the desktop
Win+L | Lock the computer
Win+I | Open Settings
```
````

"Where to find it" (`path` with `>`, optional `alt` shortcut) and a dialog. Dialog `kind`: warning, error,
info, question, uac. Note lines: `title`, `icon`, `message`, `detail`, `button 1`, `button 2`.

````nigar types=title,winpath,windialog
# Where and what

## Screen scale
```winpath
ver: 11
path: Settings > System > Display > Scale
alt: Win+I
```

## A permission prompt
```windialog
ver: 11
kind: uac
title: User Account Control
message: Do you want to allow this app to make changes?
detail:
buttons: Yes|No
message | Read which app is asking
button 1 | Allow only apps you trust
button 2 | Refuse if unsure
```
````

## Promo scenes
For advertising a product. Never invent reviews, ratings, prices or statistics.

- devices: `device` phone, tablet, laptop, desktop, multi; `platform` android, windows, linux, mac, web, none;
  `caption`.
- features: 2-9 lines `emoji | name | short line`.
- kinetic: 2-6 lines of 1-4 words, `**word**` highlights; `style` mix, slam, slide, zoom, rise.
- logoreveal: heading = name; `tagline`.
- platforms: `app`, `platforms: android, windows, linux, mac, web`.
- pricing: `cur`; 1-4 lines `name | price | period | feature; feature | *` (`*` = popular).
- reviews: `rating`, `count`; lines `quote | who | role`.
- launch: `count` (1-10), `reveal`, `sub`, `url`.
- download: heading = app name; `sub`, `ver`, `url`, `platforms`.

````nigar types=title,kinetic,logoreveal,devices,features,platforms,pricing,reviews,launch,download
# My app

## Hook
```kinetic
style: slam
Tired of **slides**?
Meet **Nigar**
```

## Nigar
```logoreveal
tagline: Videos from text
```

## On your screen
```devices
device: laptop
platform: linux
caption: A simple editor
```

## Features
```features
🎬 | Scenes | Build videos quickly
🗣 | Narration | Add your voice
```

## Everywhere
```platforms
app: Nigar
platforms: windows, linux, web
```

## Plans
```pricing
cur: $
Free | 0 | mo | All basics; No account | *
```

## Example review (replace with a real one)
```reviews
rating: 5
count: 1
Write the real quote here | Real name | Role
```

## Launch
```launch
count: 3
reveal: Out now!
url: example.com
```

## Nigar
```download
sub: Free and open
ver: 1.0
url: example.com
platforms: windows, linux
```
````

## Electronics scenes
Lines starting with `- ` are the short facts shown on screen.

- component: `part` (resistor, ceramiccap, ecap, inductor, led, diode, zener, bjt, dip, relay, fuse, buzzer,
  pot, ldr, ntc, transformer, motor, arduino, heatsink), `sym`, `ohms`, `what`, `formula`; spec lines `name | value`.
- resistorcode: `ohms` (like 4.7k), `tol` 1, 2, 5, 10, `five: true` for 5 bands.
- ohm: `solve` I, V, R or P, and the two known values among `v`, `i`, `r` (20m = 0.02).
- scope: `wave` sine, square, triangle, saw, pwm, half, full, ripple, charge, discharge; `freq`, `amp`, `duty`.
- gates: `gate` and, or, not, nand, nor, xor, xnor, buf.
- meter: `mode` dcv, acv, dca, ohm, cont, diode; `reading`, `object`.
- pinout: `chip` ne555, lm741, lm358, hc00, hc04, l293d, cd4017, bc547, l7805; `focus: 2,6`.
- breadboard: `mode` anatomy or led.
- symbols: `set` basic, passive, semis, sources, switches, gates.
- prefixes: `value`, `unit`, `focus` (k, M, m, µ, n, p, G).
- circuit: one statement per line on a grid (x right, y down). Two-terminal part:
  `name kind x1,y1 x2,y2 "label"` (dcsource, resistor, capacitor, led, diode, switch, lamp, ...).
  `wire x,y x,y`, `flow x,y x,y ...` (moving current), `gnd x,y`. Keep it to 4-8 parts, straight lines only.

````nigar types=title,component,resistorcode,circuit,ohm,scope
# Electronics

## LED
```component
part: led
sym: led
ohms:
what: A diode that gives light
Voltage | 2 V
- Current flows one way
```

## Colour code
```resistorcode
ohms: 4.7k
tol: 5
```

## LED circuit
```circuit
B1 dcsource 1,1 1,5 "9V"
R1 resistor 1,1 5,1 "470Ω"
D1 led 5,1 5,5
wire 5,5 1,5
flow 1,1 5,1 5,5 1,5 1,1
- The resistor limits the current
```

## Ohm's law
```ohm
solve: I
v: 9
r: 470
```

## A signal
```scope
wave: pwm
freq: 1k
amp: 5
duty: 25
```
````

````nigar types=title,gates,meter,pinout,breadboard,symbols,prefixes
# Tools

## AND gate
```gates
gate: and
- Both inputs must be on
```

## Measuring
```meter
mode: dcv
reading: 9.12
- Red probe to plus
```

## The 555 timer
```pinout
chip: ne555
focus: 2,6
```

## Breadboard
```breadboard
mode: anatomy
```

## Symbols
```symbols
set: basic
```

## Prefixes
```prefixes
value: 4700
unit: Ω
focus: k
```
````

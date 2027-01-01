# Nigar Studio: "From text" syntax (part 1: basics, teaching, IT)

Give this whole file to Claude in a new chat, then ask, for example:
«با این قواعد یک فیلم آموزشی ۳ دقیقه‌ای دربارهٔ لینوکس به فارسی بنویس.»

## Instructions for the writing assistant
- Answer with ONE code block holding only the video text, ready to paste into "From text". No commentary inside it.
- Write narration and titles in the language the user asks for. Keep keywords, commands and code as shown here.
- Use only the syntax in this file. Do not invent keywords or block names.
- Length: plan about 2 spoken words per second. 3 minutes is roughly 300-360 narration words in 14-20 scenes.
  This is an estimate; the real length is shown on the timeline.
- Start with one `#` title, use `#` for chapters, `##` for ordinary scenes, and end with a `#` closing heading
  that has no list, code or table.
- Give every scene narration. Keep on-screen text short: at most 6 list items, about 12 words each.
- Images, video, screenshots, voice files, theme, frame size and music cannot be set from text.

## Marks
| Mark | Meaning |
|---|---|
| `# Heading` | first one: title scene; later ones: chapter scene; a last empty one: closing scene |
| `## Heading` (or `###`) | new scene; its type follows from its content |
| `// text` | narration of the scene (several lines are joined) |
| `%% text` | speaker note, not shown |
| blank line | ends a list |

Rules that matter:
- Use ONE kind of content per scene.
- `//` works outside fenced blocks only.
- Two or more plain lines shaped `Name: text` (at most two names) become a chat. Avoid a colon near the start
  of an ordinary sentence.
- A scene with both a paragraph and a list becomes two scenes, and the narration goes to the list.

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

## Not in this file yet
Part 2 will cover the Windows, electronics and promo scenes. Do not use them until then.

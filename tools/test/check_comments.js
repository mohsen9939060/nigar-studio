// Fails when a code comment or docstring holds Persian/Kurdish text (project rule: English only).
// JavaScript is parsed with acorn, Python with its own tokenizer (needs python3), the rest with small patterns.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const acorn = require('acorn');

const ROOT = path.resolve(__dirname, '../..');
const SKIP_DIRS = new Set(['.git', '.venv', 'node_modules', '__pycache__', 'vendor', 'media', 'staticfiles', 'out', 'logs']);
// Native language names may appear inside an English sentence; digits are numeral samples.
const ALLOWED = /فارسی|کوردی|سۆرانی|[\u0660-\u0669\u06F0-\u06F9]/g;
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFC]/;

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

// Every extractor returns [{ line, text }] for the comments of one file.
function jsComments(code, firstLine = 1) {
  const found = [];
  const options = {
    ecmaVersion: 'latest', allowHashBang: true, locations: true,
    onComment: (block, text, start, end, loc) => found.push({ line: firstLine + loc.line - 1, text }),
  };
  try {
    acorn.parse(code, { ...options, sourceType: 'script' });
  } catch (scriptError) {
    found.length = 0;
    acorn.parse(code, { ...options, sourceType: 'module' });
  }
  return found;
}

// Group 1 is a comment; the other alternatives consume strings so that their content is ignored.
function matches(code, pattern, firstLine = 1) {
  return [...code.matchAll(pattern)].filter((m) => m[1] !== undefined)
    .map((m) => ({ line: firstLine + lineOf(code, m.index) - 1, text: m[1] }));
}

const cssComments = (code, line) => matches(code, /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|(\/\*[\s\S]*?\*\/)/g, line);
const hashComments = (code) => matches(code, /"(?:\\.|[^"\\\n])*"|'[^'\n]*'|(?<![^\s;])(#.*)/g);
const batComments = (code) => matches(code, /^[ \t]*@?((?:rem\b|::).*)/gim);

function markupComments(code) {
  const found = [];
  // Embedded scripts and styles are checked by their own rules, then blanked to keep line numbers.
  const rest = code.replace(/(<(script|style)\b([^>]*)>)([\s\S]*?)(<\/\2>)/gi, (all, open, tag, attrs, body, close) => {
    const line = 1 + code.slice(0, code.indexOf(all) + open.length).split('\n').length - 1;
    if (tag.toLowerCase() === 'style') found.push(...cssComments(body, line));
    else if (!/type=["'][^"']*json/i.test(attrs)) {
      found.push(...jsComments(body.replace(/\{\{[\s\S]*?\}\}/g, '0').replace(/\{%[\s\S]*?%\}/g, ''), line));
    }
    return open + body.replace(/[^\n]/g, '') + close;
  });
  return found.concat(matches(rest, /(<!--[\s\S]*?-->|\{#.*?#\}|\{%\s*comment\b[\s\S]*?\{%\s*endcomment\s*%\})/g));
}

// A docstring is a string that starts a logical line outside any bracket.
const PY_READER = `
import io, json, sys, tokenize as t
out = []
for path in json.load(sys.stdin):
    depth, start = 0, True
    with open(path, 'rb') as f:
        for tok in t.tokenize(f.readline):
            if tok.type == t.COMMENT or (tok.type == t.STRING and start and depth == 0):
                out.append([path, tok.start[0], tok.string])
            if tok.type == t.OP and tok.string in '([{':
                depth += 1
            elif tok.type == t.OP and tok.string in ')]}':
                depth -= 1
            if tok.type in (t.NEWLINE, t.INDENT, t.DEDENT, t.ENCODING):
                start = True
            elif tok.type not in (t.NL, t.COMMENT):
                start = False
json.dump(out, sys.stdout)
`;

function pythonComments(files) {
  const out = execFileSync(process.env.PYTHON || 'python3', ['-c', PY_READER],
    { input: JSON.stringify(files), maxBuffer: 32 * 1024 * 1024 });
  return JSON.parse(out).map(([file, line, text]) => ({ file, line, text }));
}

function extractorFor(name) {
  if (/\.(js|mjs|cjs)$/.test(name)) return jsComments;
  if (/\.css$/.test(name)) return cssComments;
  if (/\.(html|svg)$/.test(name)) return markupComments;
  if (/\.(bat|cmd)$/.test(name)) return batComments;
  if (/\.(sh|yml|yaml|toml)$|^\.env\.example$|^\.git(ignore|attributes)$|^requirements.*\.txt$/.test(name)) return hashComments;
  return null;
}

const isForeign = (text) => ARABIC.test(text.replace(ALLOWED, ''));

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (!SKIP_DIRS.has(entry.name)) walk(full, files); }
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

// Proves on planted samples that each language is really detected, and that strings are not reported.
function selfTest() {
  const fa = 'ذخیره';
  const samples = [
    ['a.js', `const s = "// ${fa}"; // ${fa}`, 1],
    ['a.js', `/**\n * ${fa}\n */\nconst t = \`/* ${fa} */\`;`, 1],
    ['a.css', `a::after { content: "/* ${fa} */"; } /* ${fa} */`, 1],
    ['a.sh', `echo "# ${fa}" # ${fa}`, 1],
    ['a.bat', `rem ${fa}\necho ${fa}`, 1],
    ['a.html', `<p>${fa}</p><!-- ${fa} -->{# ${fa} #}<script>// ${fa}\n</script>`, 3],
    ['a.js', '// Persian فارسی ۱۲۳', 0],
  ];
  const errors = samples.filter(([name, code, count]) =>
    extractorFor(name)(code).filter((c) => isForeign(c.text)).length !== count).map(([name, code]) => `${name}: ${code}`);
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'cc-'));
  const py = path.join(tmp, 'a.py');
  fs.writeFileSync(py, `"""${fa}"""\nx = [\n    "${fa}",\n]\ndef f():\n    """\n    ${fa}\n    """  # ${fa}\n`);
  if (pythonComments([py]).filter((c) => isForeign(c.text)).length !== 3) errors.push('a.py sample');
  fs.rmSync(tmp, { recursive: true });
  return errors;
}

function main() {
  const broken = selfTest();
  if (broken.length) { console.error('self-test failed:\n' + broken.join('\n')); process.exit(1); }
  const problems = [];
  const python = [];
  let checked = 0;
  for (const file of walk(ROOT)) {
    if (file.endsWith('.py')) { python.push(file); continue; }
    const extract = extractorFor(path.basename(file));
    if (!extract) continue;
    checked += 1;
    try {
      extract(fs.readFileSync(file, 'utf8')).forEach((c) => problems.push({ file, ...c }));
    } catch (error) {
      console.error(`cannot read comments of ${path.relative(ROOT, file)}: ${error.message}`);
      process.exit(1);
    }
  }
  problems.push(...pythonComments(python));
  const bad = problems.filter((c) => isForeign(c.text));
  bad.forEach((c) => console.error(`${path.relative(ROOT, c.file)}:${c.line}: ${c.text.trim().split('\n')[0].slice(0, 100)}`));
  console.log(`${checked + python.length} files checked, ${bad.length} non-English comments`);
  process.exit(bad.length ? 1 : 0);
}

main();

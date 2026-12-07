import type { BlogArticle } from './blog';
import { code, table } from './blog-code';

/** Blog posts 1–6. Bodies are trusted HTML; code samples go through code(), which escapes them. */
export const BLOG_POSTS_1: BlogArticle[] = [
  {
    slug: 'how-to-format-validate-large-json-in-the-browser',
    title: 'How to Format and Validate Large JSON Payloads in the Browser Without Server Latency',
    metaTitle: 'Format & Validate Large JSON in the Browser — No Server',
    metaDesc: 'Learn how to format, prettify, and validate multi-megabyte JSON payloads directly in your browser using Web Workers and zero server transfers.',
    h1: 'Formatting & Validating Large JSON Payloads Client-Side',
    category: 'Architecture',
    readTime: '9 min read',
    date: '2026-08-15',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-formatter',
    tags: ['Web Workers', 'Performance', 'Formatting', 'Privacy'],
    intro: `Log exports, database snapshots and API dumps routinely run to several megabytes. Pasting them into a formatter that uploads the text to a server adds a round trip, a size cap and a copy of your data in someone else's logs. This article shows what actually costs time when you format a large JSON file in a browser, how a Web Worker keeps the page responsive, and where the browser stops being the right tool.`,
    sections: [
      {
        heading: 'The problem with server-side formatting',
        body: `<p>Most online formatters send what you paste to a server, format it there and send it back. That design has three costs:</p>
<ul>
  <li><strong>Privacy.</strong> API tokens, customer records and internal hostnames end up in a third party's request logs, often without anyone noticing.</li>
  <li><strong>Latency.</strong> A 20 MB file has to travel up and back down. On a slow or metered connection that is seconds per attempt, and you usually format the same file several times while debugging.</li>
  <li><strong>Size caps.</strong> Server tools limit input size to control their compute bill, which is exactly when you need them most.</li>
</ul>
<p>Parsing and re-serialising JSON is cheap for a modern JavaScript engine, so none of this work needs a server.</p>`
      },
      {
        heading: 'What actually takes time: parsing is fast, rendering is slow',
        body: `<p>We measured <code>JSON.parse</code> on three generated datasets in Node.js 24 on a laptop with an Intel Core i5-13450HX, taking the best of seven runs. A 3.1 MB log export with 20,000 events parsed in about 6 ms. A 640 KB product catalog took about 1.4 ms.</p>
<p>Those numbers mean the parser is almost never the bottleneck. The expensive steps in a formatter are the ones around it:</p>
<ul>
  <li>building a multi-megabyte string of indented output,</li>
  <li>syntax-highlighting it, which can mean hundreds of thousands of DOM nodes, and</li>
  <li>re-running all of it on every keystroke if the input is a live text area.</li>
</ul>
<p>A browser has one main thread for your scripts, layout and input handling. Any of these steps running there for more than about 50 ms makes typing and scrolling stutter.</p>`
      },
      {
        heading: 'Moving the work into a Web Worker',
        body: `<p>A Web Worker runs a script on a background thread. The JSON2X formatter hands input larger than 200 KB to a worker, so the text area stays responsive while a big document is parsed and re-indented. Smaller input is formatted directly, because starting a worker and copying the string to it costs more than the work itself.</p>
${code('javascript', String.raw`
// worker-formatter.js: runs off the main thread
self.onmessage = function (e) {
  const { id, rawText, indent } = e.data;
  try {
    const parsed = JSON.parse(rawText);
    self.postMessage({ id, ok: true, formatted: JSON.stringify(parsed, null, indent) });
  } catch (err) {
    self.postMessage({ id, ok: false, error: err.message });
  }
};
`)}
<p>On the page, tag each request with an id and ignore stale replies. Otherwise a slow result for old input can overwrite a fast result for new input:</p>
${code('javascript', String.raw`
const worker = new Worker('/worker-formatter.js');
let latest = 0;

function format(text, indent = 2) {
  const id = ++latest;
  worker.postMessage({ id, rawText: text, indent });
}

worker.onmessage = (e) => {
  if (e.data.id !== latest) return; // a newer request is in flight
  if (e.data.ok) output.textContent = e.data.formatted;
  else showError(e.data.error);
};
`)}
<p>Debounce the input handler as well, by 300 to 500 ms, so a fast typist does not queue a parse per keystroke.</p>`
      },
      {
        heading: 'Indentation and key sorting',
        body: `<p>Two spaces is the most common indent in JavaScript projects and the default in Prettier; four spaces is the Python default for <code>json.dumps(indent=4)</code> and common in Java and C#. Tabs keep files smaller and let each reader choose a width. Pick the one your repository already uses, because mixed indentation turns every reformat into a noisy diff.</p>
<p>Sorting keys alphabetically matters more than the indent. Two services can serialise the same object with keys in a different order, and a line-based <code>git diff</code> then reports changes where nothing changed. Sorting gives you a canonical form:</p>
${code('bash', String.raw`
# jq: -S sorts keys, output is indented with two spaces
jq -S . payload.json > payload.sorted.json

# Python: sort_keys and an explicit indent
python -m json.tool --sort-keys --indent 2 payload.json
`)}
${code('javascript', String.raw`
// Recursively sort object keys; arrays keep their order
function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value).sort().map((k) => [k, sortKeys(value[k])])
    );
  }
  return value;
}
JSON.stringify(sortKeys(data), null, 2);
`)}
<p>Do not sort arrays. In JSON, array order is data: <code>[1, 2]</code> and <code>[2, 1]</code> are different values.</p>`
      },
      {
        heading: 'Validating while you format',
        body: `<p>Formatting starts with a parse, so a formatter is also a validator. The useful part is the error location. These are the messages Chrome and Node.js (V8) produce for the most common mistakes:</p>
${table(['Input', 'V8 error message'], [
  ['<code>{"a":1,}</code>', 'Expected double-quoted property name in JSON at position 7 (line 1 column 8)'],
  ['<code>{\'a\':1}</code>', 'Expected property name or \'}\' in JSON at position 1 (line 1 column 2)'],
  ['<code>{"a":1</code>', 'Expected \',\' or \'}\' after property value in JSON at position 6 (line 1 column 7)'],
  ['<code>{"a":01}</code>', 'Unexpected number in JSON at position 6 (line 1 column 7)'],
  ['empty input', 'Unexpected end of JSON input'],
  ['an HTML error page', 'Unexpected token \'&lt;\', "&lt;!DOCTYPE html&gt;" is not valid JSON']
])}
<p>Firefox and Safari word the same errors differently, and older engines report only a character position. The JSON2X formatter converts the position into a line and column for every engine, so you can jump to the problem in a 50,000-line file. For a full list of messages and their fixes, see the <a href="/kb/json-errors">JSON error reference</a>.</p>`
      },
      {
        heading: 'When the browser is the wrong tool',
        body: `<p><code>JSON.parse</code> needs the whole document in memory as one string, and the parsed object usually takes several times the size of the text. V8 also caps a single string at about 512 MB of characters. In practice a browser tab handles files in the tens of megabytes comfortably and starts to struggle in the hundreds.</p>
<p>For larger files, stream instead of loading everything at once:</p>
${code('bash', String.raw`
# Pretty-print only the first 5 records of a huge array
jq '.[0:5]' huge.json

# Stream a top-level array without loading it all (jq 1.6+)
jq -cn --stream 'fromstream(1|truncate_stream(inputs))' huge.json | head -n 5
`)}
${code('python', String.raw`
# pip install ijson
import ijson

with open("huge.json", "rb") as f:
    for i, record in enumerate(ijson.items(f, "item")):
        print(record["id"])
        if i == 4:
            break
`)}
<p>If you only need to read part of a large document, extract it first with a <a href="/tools/jsonpath">JSONPath query</a> and format the result.</p>`
      }
    ],
    faqs: [
      { q: 'How large a JSON file can I format in the browser?', a: 'Files in the tens of megabytes format comfortably in a current desktop browser. Parsing is fast; rendering the indented output is the slow part. Beyond a few hundred megabytes, use a streaming tool such as jq --stream or Python ijson instead.' },
      { q: 'Is my JSON sent to a server when I format it on JSON2X?', a: 'No. Parsing and formatting run in your browser, and the text you paste is never uploaded. The site uses Google Analytics to count page views, but it does not receive the contents of the editor.' },
      { q: 'Should I sort keys when formatting JSON?', a: 'Sort keys when the output goes into version control or is compared with another file, because it makes the serialisation order irrelevant. Never sort arrays, because their order is part of the data.' }
    ]
  },
  {
    slug: 'preventing-api-breakage-with-rfc8259-validation',
    title: 'Preventing Production API Breakage with Strict RFC 8259 JSON Validation',
    metaTitle: 'Prevent API Breakage with Strict RFC 8259 JSON Validation',
    metaDesc: 'Discover how strict RFC 8259 JSON syntax validation prevents runtime crashes, unhandled exceptions, and database corruptions in microservices.',
    h1: 'Strict RFC 8259 Validation to Prevent API Failures',
    category: 'Validation',
    readTime: '9 min read',
    date: '2026-08-14',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-validator',
    tags: ['RFC 8259', 'API Design', 'Validation', 'Syntax'],
    intro: `JSON is defined by RFC 8259, but not every parser enforces it the same way. A payload that one service accepts can be rejected, or silently changed, by the next service in the chain. This guide lists the differences that cause real production incidents, shows what JavaScript, Python and Go actually do with each one, and explains how to catch them in CI before they ship.`,
    sections: [
      {
        heading: 'JavaScript object literals are not JSON',
        body: `<p>JavaScript source allows unquoted keys, single-quoted strings, trailing commas and comments. RFC 8259 JSON allows none of them. Config files and test fixtures written by hand drift toward JavaScript syntax and then fail in a strict parser.</p>
${code('json', String.raw`
// Invalid JSON: single quotes and a trailing comma
{
  'id': 101,
  "service": "billing",
  "enabled": true,
}

// Valid RFC 8259 JSON
{
  "id": 101,
  "service": "billing",
  "enabled": true
}
`)}`
      },
      {
        heading: 'Where parsers disagree',
        body: `<p>Most syntax errors are rejected everywhere. The dangerous cases are the ones where one parser accepts the input and another rejects it or reads it differently:</p>
${table(['Input', 'JavaScript JSON.parse', 'Python json.loads', 'Go encoding/json'], [
  ['<code>NaN</code> or <code>Infinity</code>', 'Rejects', '<strong>Accepts</strong> by default', 'Rejects'],
  ['Duplicate keys <code>{"a":1,"a":2}</code>', 'Keeps the last value', 'Keeps the last value', 'Keeps the last value'],
  ['Integer above 2<sup>53</sup>, e.g. <code>9007199254740993</code>', '<strong>Rounds</strong> to 9007199254740992', 'Exact', 'Rounds when decoding into <code>interface{}</code> (float64)'],
  ['UTF-8 byte order mark at the start', 'Rejects', 'Rejects a str: "Unexpected UTF-8 BOM"', 'Rejects'],
  ['Raw tab or newline inside a string', 'Rejects: "Bad control character in string literal"', 'Rejects (strict mode)', 'Rejects']
])}
<p>Three of these deserve a closer look.</p>
<p><strong>NaN and Infinity.</strong> Python's <code>json.dumps</code> writes <code>NaN</code> for a float NaN unless you pass <code>allow_nan=False</code>. A Python service can therefore emit a document that every JavaScript client fails to parse. Set <code>allow_nan=False</code> on every encoder that talks to other services.</p>
<p><strong>Large integers.</strong> JavaScript numbers are IEEE 754 doubles, so integers beyond 9,007,199,254,740,991 lose precision without any error. Twitter-style 64-bit IDs and some database keys are in that range. Send them as strings, as many large public APIs do for 64-bit IDs.</p>
<p><strong>Duplicate keys.</strong> RFC 8259 says names should be unique but does not forbid duplicates, and most parsers keep the last value without warning. If a proxy and a backend pick different values, an attacker can smuggle a field past validation.</p>`
      },
      {
        heading: 'Error messages with line and column',
        body: `<p>"SyntaxError: Unexpected token" is useless in a 4,000-line payload. Modern V8 includes the position and a line and column:</p>
${code('text', String.raw`
Expected double-quoted property name in JSON at position 7 (line 1 column 8)
Bad control character in string literal in JSON at position 7 (line 1 column 8)
Unexpected non-whitespace character after JSON at position 8 (line 1 column 9)
`)}
<p>The last one usually means two JSON documents were concatenated, or a comment follows the closing brace. If your runtime only reports a position, convert it yourself:</p>
${code('javascript', String.raw`
function lineAndColumn(text, position) {
  const before = text.slice(0, position);
  const line = before.split('\n').length;
  const column = position - before.lastIndexOf('\n');
  return { line, column };
}
`)}
<p>The <a href="/tools/json-validator">JSON validator</a> does this for you and points at the failing line.</p>`
      },
      {
        heading: 'Validating JSON in CI',
        body: `<p>Catch syntax errors in committed files before they reach a deploy. Each of these exits with a non-zero status on invalid input:</p>
${code('bash', String.raw`
# jq: parse and discard the output
jq empty config/*.json

# Python standard library
for f in config/*.json; do python -m json.tool "$f" > /dev/null || exit 1; done

# Node.js
node -e "for (const f of process.argv.slice(1)) JSON.parse(require('fs').readFileSync(f, 'utf8'))" config/*.json
`)}
<p>With the pre-commit framework, the <code>check-json</code> hook from <code>pre-commit-hooks</code> runs the same check on staged files:</p>
${code('yaml', String.raw`
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v5.0.0
    hooks:
      - id: check-json
`)}
<p>Pin <code>rev</code> to the latest release when you add it. Note that files using comments, such as VS Code's <code>settings.json</code> or <code>tsconfig.json</code>, are JSONC, not JSON; exclude them from strict checks.</p>`
      },
      {
        heading: 'Syntax validation is only the first layer',
        body: `<p>A syntactically valid document can still have a missing field, a string where a number belongs, or a value out of range. RFC 8259 validation catches malformed text; a schema catches wrong data. Generate a starting <a href="/tools/json-schema-generator">JSON Schema</a> from a known-good payload, tighten it by hand, and validate requests against it at your service boundary. The article on <a href="/blog/automating-api-contracts-with-draft-07-json-schema">Draft-07 API contracts</a> walks through that step.</p>`
      }
    ],
    faqs: [
      { q: 'Why are comments not allowed in JSON?', a: 'Douglas Crockford removed comments from JSON because people were using them to hold parsing directives, which broke interoperability. Use JSONC, JSON5 or YAML for configuration that needs comments.' },
      { q: 'Can numbers have leading zeros in JSON?', a: 'No. A number such as 0123 is invalid JSON. V8 reports it as "Unexpected number in JSON". Send identifiers with leading zeros, such as zip codes, as strings.' },
      { q: 'Does Python accept NaN in JSON?', a: 'Yes. json.loads accepts NaN, Infinity and -Infinity by default, and json.dumps writes them unless allow_nan=False is set. JavaScript and Go reject them, so set allow_nan=False when other services read your output.' }
    ]
  },
  {
    slug: 'json-minification-benchmarks-network-savings',
    title: 'JSON Minification Benchmarks: Network Savings, Compression & Latency',
    metaTitle: 'JSON Minification Benchmarks — Gzip, Brotli & Latency',
    metaDesc: 'Measured results: how much JSON minification saves before and after Gzip and Brotli compression, and when stripping whitespace still matters.',
    h1: 'Benchmarking JSON Minification & Network Efficiency',
    category: 'Performance',
    readTime: '8 min read',
    date: '2026-08-13',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-minifier',
    tags: ['Minification', 'Compression', 'Bandwidth', 'HTTP'],
    intro: `Minifying JSON removes indentation and line breaks. On its own that shrinks a pretty-printed file by a quarter or more. But almost every HTTP response is already compressed with Gzip or Brotli, and compression removes most of the same redundancy. We measured both on three datasets to see how much minification still saves once compression is on, and when it is worth doing.`,
    sections: [
      {
        heading: 'How we measured',
        body: `<p>We generated three datasets with a fixed random seed and serialised each one twice: pretty-printed with a two-space indent (<code>JSON.stringify(data, null, 2)</code>) and minified (<code>JSON.stringify(data)</code>). Each version was then compressed with Node.js's built-in zlib: Gzip at level 6, the usual web-server default, and Brotli at quality 11, the maximum, which is typical for pre-compressed static files. Parse time is the best of seven <code>JSON.parse</code> runs. Everything ran in Node.js 24 on an Intel Core i5-13450HX.</p>
<ul>
  <li><strong>User list:</strong> 1,000 flat records with six fields each.</li>
  <li><strong>Product catalog:</strong> 2,000 records with nested attributes three levels deep.</li>
  <li><strong>Log export:</strong> 20,000 flat log events.</li>
</ul>
<p>Your data will compress differently, so treat these as a guide and measure your own payloads with the script at the end.</p>`
      },
      {
        heading: 'Results',
        body: `${table(['Dataset', 'Pretty', 'Minified', 'Saved', 'Gzip pretty → minified', 'Brotli pretty → minified'], [
  ['User list', '173.9 KB', '131.9 KB', '24.2%', '15.2 KB → 13.3 KB (12.2%)', '7.5 KB → 7.4 KB (2.0%)'],
  ['Product catalog', '636.9 KB', '382.9 KB', '39.9%', '52.4 KB → 45.0 KB (14.0%)', '34.0 KB → 31.6 KB (6.9%)'],
  ['Log export', '3,089 KB', '2,249 KB', '27.2%', '180.1 KB → 174.8 KB (2.9%)', '67.2 KB → 65.5 KB (2.6%)']
])}
<p>Sizes are in kilobytes of 1,000 bytes. Parse time fell only slightly with minification: from 6.0 to 5.1 ms for the log export and from 1.4 to 1.3 ms for the catalog.</p>`
      },
      {
        heading: 'What the numbers say',
        body: `<ul>
  <li><strong>Without compression, minification is a large win.</strong> It removed 24 to 40 percent of the bytes. Deeper nesting means more indentation, so the three-level catalog saved the most.</li>
  <li><strong>With Gzip, the gain shrinks to 3 to 14 percent.</strong> Gzip already encodes runs of spaces cheaply, but indentation still costs something.</li>
  <li><strong>With Brotli, the gain is 2 to 7 percent.</strong> Compression does almost all the work.</li>
  <li><strong>Compression matters far more than minification.</strong> Turning on Brotli cut the log export from 3,089 KB to 67 KB. Minifying first saved a further 1.7 KB.</li>
</ul>
<p>So the first thing to check is not whether your JSON is minified but whether your responses are compressed at all. Open the network panel in DevTools and look for <code>content-encoding: br</code> or <code>gzip</code> on JSON responses.</p>`
      },
      {
        heading: 'When minification still matters',
        body: `<p>Minify when the bytes are stored or sent without compression, or when a hard size limit applies:</p>
<ul>
  <li><strong>Browser storage.</strong> <code>localStorage</code> is limited to roughly 5 MB per origin in most browsers and stores strings uncompressed.</li>
  <li><strong>Cookies and headers.</strong> Browsers cap a cookie at about 4 KB, and servers limit total header size.</li>
  <li><strong>Queues and caches.</strong> Message brokers and key-value stores often limit message or value size and bill or evict by stored bytes.</li>
  <li><strong>Logs.</strong> One JSON object per line (JSON Lines) is only possible with minified output, and log storage is usually billed per byte.</li>
</ul>
<p>If you control the payload, shorter keys, omitting <code>null</code> fields and paginating save more than whitespace removal ever will.</p>`
      },
      {
        heading: 'How to minify',
        body: `${code('javascript', String.raw`
const minified = JSON.stringify(JSON.parse(text));
`)}
${code('python', String.raw`
import json
# The default separators are ", " and ": ", so plain json.dumps still has spaces
minified = json.dumps(data, separators=(",", ":"))
`)}
${code('bash', String.raw`
jq -c . pretty.json > min.json
`)}
<p>Note the Python detail: <code>json.dumps</code> without arguments is not fully minified. Or paste the document into the <a href="/tools/json-minifier">JSON minifier</a>, which shows the size before and after.</p>`
      },
      {
        heading: 'Measure your own payloads',
        body: `<p>This script prints the same columns as the table above for any JSON file:</p>
${code('javascript', String.raw`
// node measure.js payload.json
const fs = require('fs');
const zlib = require('zlib');

const data = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const pretty = Buffer.from(JSON.stringify(data, null, 2));
const min = Buffer.from(JSON.stringify(data));
const gzip = (b) => zlib.gzipSync(b, { level: 6 }).length;
const brotli = (b) => zlib.brotliCompressSync(b, {
  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 }
}).length;

console.table({
  pretty: { raw: pretty.length, gzip: gzip(pretty), brotli: brotli(pretty) },
  minified: { raw: min.length, gzip: gzip(min), brotli: brotli(min) }
});
`)}`
      }
    ],
    faqs: [
      { q: 'Does minification change data types or values?', a: 'No. Minification removes whitespace between tokens only. Strings, numbers, booleans and nulls are unchanged, and whitespace inside strings is kept.' },
      { q: 'Is minifying JSON worth it if my server uses Gzip or Brotli?', a: 'Only a little. In our measurements minification saved 3 to 14 percent after Gzip and 2 to 7 percent after Brotli, compared with 24 to 40 percent without compression.' },
      { q: 'Why does Python json.dumps output still contain spaces?', a: 'Its default separators are ", " and ": ". Pass separators=(",", ":") to get fully minified output.' }
    ]
  },
  {
    slug: 'visual-semantic-json-diffing-for-ci-cd-pipelines',
    title: 'Visual & Semantic JSON Diffing: Eliminating False Positives in CI/CD',
    metaTitle: 'Semantic JSON Diffing in CI/CD — No More False Positives',
    metaDesc: 'How structural JSON diffing eliminates false positives caused by unordered keys and formatting discrepancies in CI/CD testing pipelines.',
    h1: 'Semantic JSON Diffing for Continuous Integration',
    category: 'DevOps',
    readTime: '8 min read',
    date: '2026-08-12',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-diff',
    tags: ['Diff', 'CI/CD', 'Testing', 'DevOps'],
    intro: `Line-based tools such as diff and git diff treat JSON as text. If an API returns the same data with keys in a different order or with different indentation, they report a wall of changes. A semantic diff parses both documents first and compares values, so only real changes show up. This article explains how that works, where it still produces noise, and how to use it in a CI pipeline.`,
    sections: [
      {
        heading: 'Why text diffs fail on JSON',
        body: `<p>These two documents hold identical data:</p>
${code('json', String.raw`
{"id": 7, "name": "Ada", "roles": ["admin"]}

{
  "roles": ["admin"],
  "name": "Ada",
  "id": 7
}
`)}
<p>A line diff marks every line as changed. In a snapshot test, that noise trains people to approve updates without reading them, which is how real regressions slip through.</p>`
      },
      {
        heading: 'How a semantic diff works',
        body: `<p>A semantic diff parses both sides and walks them together. Objects are compared by key, so key order is irrelevant. Arrays are compared by index, because order is part of an array's meaning. Each leaf ends up as added, removed, changed or unchanged:</p>
${code('javascript', String.raw`
function diff(a, b, path = '$', out = []) {
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  if (isObj(a) && isObj(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      diff(a[k], b[k], path + '.' + k, out);
    }
  } else if (Array.isArray(a) && Array.isArray(b)) {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      diff(a[i], b[i], path + '[' + i + ']', out);
    }
  } else if (a === undefined) {
    out.push({ op: 'added', path, value: b });
  } else if (b === undefined) {
    out.push({ op: 'removed', path, value: a });
  } else if (JSON.stringify(a) !== JSON.stringify(b)) {
    out.push({ op: 'changed', path, from: a, to: b });
  }
  return out;
}
`)}
<p>Because both sides are parsed, <code>1.0</code> and <code>1</code> compare equal, while the string <code>"1"</code> and the number <code>1</code> are a change. That is the behaviour you want: the type changed, and a strict client will notice.</p>`
      },
      {
        heading: 'Reading the JSON2X diff',
        body: `<p>The <a href="/tools/json-diff">JSON diff</a> tool uses the same approach. It shows a summary with counts of added, removed, changed and unchanged values, then the tree with each change coloured: green for added, red for removed and amber for changed. Each line carries its path, such as <code>$.items[2].price</code>, so you can find it in the source. You can copy the summary as a text report for a pull request comment.</p>`
      },
      {
        heading: 'The array problem, and how to avoid it',
        body: `<p>Index-based comparison has one weakness. Insert one element at the start of an array and every later element shifts, so the diff reports each one as changed. When array order does not matter to you, sort both sides by a stable key before diffing:</p>
${code('bash', String.raw`
# Sort arrays of records by id and object keys alphabetically, then compare
jq -S 'sort_by(.id)' before.json > a.json
jq -S 'sort_by(.id)' after.json  > b.json
diff -u a.json b.json
`)}
<p>For nested arrays, sort them in the same jq expression, for example <code>.orders |= sort_by(.id)</code>.</p>`
      },
      {
        heading: 'Ignoring fields that always change',
        body: `<p>Timestamps, request IDs and generated tokens differ on every run. Remove them before comparing, or every snapshot fails:</p>
${code('bash', String.raw`
# Delete volatile keys wherever they appear in the document
jq 'del(.. | .updatedAt?, .requestId?)' response.json
`)}
<p>Be careful not to strip too much. A test that ignores half the payload no longer tests it.</p>`
      },
      {
        heading: 'A contract check in CI',
        body: `<p>This GitHub Actions step fetches a response from a staging deploy, normalises it and fails the job if it no longer matches the committed snapshot:</p>
${code('yaml', String.raw`
- name: Check API response against snapshot
  run: |
    curl -sf "$STAGING_URL/api/v1/products/42" \
      | jq -S 'del(.. | .updatedAt?)' > actual.json
    jq -S . tests/snapshots/product-42.json > expected.json
    diff -u expected.json actual.json
`)}
<p>When the diff is intentional, update the snapshot in the same pull request so reviewers see the API change next to the code that caused it. For a machine-readable patch rather than a report, JSON Patch (RFC 6902) describes changes as a list of <code>add</code>, <code>remove</code> and <code>replace</code> operations.</p>`
      }
    ],
    faqs: [
      { q: 'How does the diff checker handle array element reordering?', a: 'Arrays are ordered in JSON, so elements are compared by index and a reordering shows up as changes. If order does not matter, sort both arrays by a stable key, for example with jq sort_by(.id), before comparing.' },
      { q: 'Does key order affect a semantic JSON diff?', a: 'No. Objects are compared key by key, so the same keys in a different order produce no differences.' },
      { q: 'Are 1 and 1.0 treated as different values?', a: 'No. Both parse to the same number, so they compare equal. The string "1" and the number 1 are reported as a change.' }
    ]
  },
  {
    slug: 'exporting-complex-nested-json-to-clean-csv-spreadsheets',
    title: 'Exporting Complex Nested JSON to Clean CSV Spreadsheets for Analytics',
    metaTitle: 'Export Nested JSON to Clean CSV for Excel & Pandas',
    metaDesc: 'Learn how to flatten multi-level JSON arrays into tabular CSV files with dot-notation headers for Excel, Google Sheets, and Pandas.',
    h1: 'Flattening Nested JSON to Tabular CSV for Analytics',
    category: 'Data Engineering',
    readTime: '9 min read',
    date: '2026-08-11',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-to-csv',
    tags: ['JSON to CSV', 'Pandas', 'Excel', 'Data Engineering'],
    intro: `Spreadsheets and BI tools want rectangles: one row per record, one column per field. APIs return trees. This guide shows how nested objects and arrays are flattened into CSV columns, what the output really looks like, and the Excel-specific traps (accents, semicolons and long numbers) that break an otherwise correct export.`,
    sections: [
      {
        heading: 'Dot-notation columns for nested objects',
        body: `<p>Flattening walks each record and joins the path to every leaf value with a dot. Take two orders from an API:</p>
${code('json', String.raw`
[
  {
    "orderId": "ORD-1042",
    "paid": true,
    "total": 149.99,
    "customer": {
      "name": "Elena Ruiz",
      "email": "elena@example.com",
      "address": { "city": "Madrid", "zip": "28013" }
    },
    "tags": ["gift", "express"]
  },
  {
    "orderId": "ORD-1043",
    "paid": false,
    "total": 20,
    "customer": {
      "name": "Ken Ito",
      "email": null,
      "address": { "city": "Osaka", "zip": "530-0001" }
    },
    "tags": []
  }
]
`)}
<p>This is the CSV the <a href="/tools/json-to-csv">JSON to CSV converter</a> produces with flattening on:</p>
${code('csv', String.raw`
orderId,paid,total,customer.name,customer.email,customer.address.city,customer.address.zip,tags.0,tags.1
ORD-1042,true,149.99,Elena Ruiz,elena@example.com,Madrid,28013,gift,express
ORD-1043,false,20,Ken Ito,,Osaka,530-0001,,
`)}
<p>Three details are worth noticing. The <code>null</code> email became an empty cell. The second order has no tags, so its tag cells are empty. And the columns are the union of every key in every record, so a field that appears only in record 900 still gets a column.</p>`
      },
      {
        heading: 'Three ways to handle arrays',
        body: `<p>Arrays are the hard part, because a list does not fit in one cell. There are three common choices:</p>
${table(['Approach', 'Result', 'Best for'], [
  ['Index columns', '<code>tags.0</code>, <code>tags.1</code>, …', 'Short arrays with a known maximum length'],
  ['Join into one cell', '<code>gift;express</code>', 'Tags and labels you filter on as text'],
  ['One row per element', 'The order row repeated for each line item', 'Line items, events, anything you sum or count']
])}
<p>JSON2X uses index columns, which keeps one row per record. For line items you will usually want one row per element instead. pandas does that directly:</p>
${code('python', String.raw`
import json
import pandas as pd

orders = json.load(open("orders.json"))

# One row per order, nested objects flattened with dots
pd.json_normalize(orders, sep=".").to_csv("orders.csv", index=False)

# One row per line item, with order fields repeated on each row
items = pd.json_normalize(orders, record_path="items", meta=["orderId", ["customer", "name"]])
items.to_csv("order_items.csv", index=False)
`)}`
      },
      {
        heading: 'Quoting and escaping (RFC 4180)',
        body: `<p>A value that contains the delimiter, a double quote or a line break must be wrapped in double quotes, and any double quote inside it is doubled:</p>
${code('csv', String.raw`
name,comment
"Smith, Ada","She said ""ship it"""
"Multi-line","first line
second line"
`)}
<p>Splitting a line on commas breaks on all three cases. Use a real CSV library to read the output, such as Python's <code>csv</code> module or pandas, never <code>line.split(",")</code>.</p>`
      },
      {
        heading: 'Excel traps',
        body: `<ul>
  <li><strong>Accented characters show as garbage.</strong> Excel opens a CSV in the system's legacy code page unless the file starts with a UTF-8 byte order mark. JSON2X has a mode that adds the BOM, so "Peña" and "Müller" display correctly.</li>
  <li><strong>Everything lands in column A.</strong> In regions that use a comma as the decimal separator, including most of continental Europe and Brazil, Excel expects semicolons between fields. Choose the semicolon delimiter for those users.</li>
  <li><strong>Long numbers turn into 1.23457E+15.</strong> Excel keeps only 15 significant digits, so card numbers, long IDs and 18-digit order numbers are rounded. Leading zeros on zip codes disappear too. Import those columns as text with Data → From Text/CSV instead of double-clicking the file.</li>
</ul>`
      },
      {
        heading: 'Tab-separated output for databases',
        body: `<p>Tabs rarely appear inside data, so TSV needs less quoting and loads cleanly into most databases. PostgreSQL's <code>COPY</code> reads it directly:</p>
${code('sql', String.raw`
COPY orders FROM '/tmp/orders.tsv' WITH (FORMAT csv, DELIMITER E'\t', HEADER true);
`)}
<p>Pick the tab delimiter in the converter, or use the dedicated <a href="/kb/tools/json-to-tsv-converter">JSON to TSV guide</a>.</p>`
      }
    ],
    faqs: [
      { q: 'How are nested arrays handled in CSV export?', a: 'JSON2X writes one column per array position, such as tags.0 and tags.1, so each record stays on one row. For line items you want to sum or count, use one row per element instead, for example with pandas json_normalize and record_path.' },
      { q: 'Why does Excel show strange characters in my CSV?', a: 'Excel assumes a legacy code page unless the file starts with a UTF-8 byte order mark. Export with the UTF-8 BOM option and accents display correctly.' },
      { q: 'What happens to null values?', a: 'A null becomes an empty cell. A field missing from a record also becomes an empty cell, because every record gets the same set of columns.' }
    ]
  },
  {
    slug: 'parsing-csv-to-typed-json-without-data-loss',
    title: 'Parsing CSV to Strongly-Typed JSON Without Data Loss',
    metaTitle: 'Parse CSV to Strongly-Typed JSON Without Data Loss',
    metaDesc: 'How to convert CSV spreadsheets into valid typed JSON arrays with automatic delimiter detection and boolean/numeric type inference.',
    h1: 'Converting CSV Spreadsheets to Typed JSON',
    category: 'Data Engineering',
    readTime: '8 min read',
    date: '2026-08-10',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'csv-to-json',
    tags: ['CSV to JSON', 'Type Inference', 'Data Migration'],
    intro: `Every field in a CSV file is text. Turning it into useful JSON means deciding which fields are numbers, booleans or empty, and getting that wrong loses data without an error. This guide shows how delimiter detection and type conversion actually behave, with real converter output, and how to keep the values that type conversion would damage.`,
    sections: [
      {
        heading: 'Delimiter detection',
        body: `<p>CSV files use commas, semicolons, tabs or pipes depending on the tool and the region that produced them. The <a href="/tools/csv-to-json">CSV to JSON converter</a> detects the delimiter by counting commas, semicolons and tabs in the header line and picking the most frequent. You can also set it by hand, which you should do for pipe-separated files and for any file whose header has a single column.</p>
<p>Detection reads only the header. If a header has more commas than semicolons but the data rows are semicolon-separated, which happens when column names contain commas, choose the delimiter explicitly.</p>`
      },
      {
        heading: 'How type conversion works, field by field',
        body: `<p>With type conversion on, each field is checked in this order:</p>
<ol>
  <li>An empty field, <code>null</code> or <code>N/A</code> (any case) becomes <code>null</code>.</li>
  <li><code>true</code> or <code>false</code> (any case) becomes a boolean.</li>
  <li>Anything JavaScript's <code>Number()</code> accepts becomes a number.</li>
  <li>Everything else stays a string.</li>
</ol>
<p>Here is a real example. The input is semicolon-separated, which the converter detects:</p>
${code('csv', String.raw`
sku;name;price;in_stock;zip;notes
007;"Desk, oak";129.90;true;02134;N/A
042;Lamp;19;false;10001;"says ""hi"""
`)}
${code('json', String.raw`
[
  { "sku": 7,  "name": "Desk, oak", "price": 129.9, "in_stock": true,  "zip": 2134,  "notes": null },
  { "sku": 42, "name": "Lamp",      "price": 19,    "in_stock": false, "zip": 10001, "notes": "says \"hi\"" }
]
`)}
<p>The quoted comma in <code>"Desk, oak"</code> and the doubled quotes in the notes are handled correctly. But look at <code>sku</code> and <code>zip</code>: <code>007</code> became <code>7</code> and <code>02134</code> became <code>2134</code>. Those are identifiers that happen to be made of digits, and as numbers they lose their leading zeros.</p>`
      },
      {
        heading: 'Values that type conversion damages',
        body: `<p>Watch for these columns before converting a whole file:</p>
<ul>
  <li><strong>Leading zeros:</strong> zip codes, product codes, phone numbers, and national IDs such as Brazilian CPF numbers.</li>
  <li><strong>Long numeric IDs:</strong> anything above 9,007,199,254,740,991 loses precision as a JavaScript number.</li>
  <li><strong>Hex and exponent strings:</strong> <code>Number()</code> accepts <code>0x1A</code> (26) and <code>1e3</code> (1000), so a part number like <code>1E3</code> becomes 1000.</li>
  <li><strong>Version strings:</strong> <code>1.10</code> becomes <code>1.1</code>.</li>
</ul>
<p>When a file has any of these, turn type conversion off so every value stays a string, then convert the columns you trust in code:</p>
${code('javascript', String.raw`
const numeric = new Set(['price', 'quantity']);
const typed = rows.map((row) =>
  Object.fromEntries(Object.entries(row).map(([k, v]) =>
    [k, numeric.has(k) && v !== '' ? Number(v) : v]
  ))
);
`)}`
      },
      {
        heading: 'The same job in Python',
        body: `<p>In Python, be explicit about types per column rather than letting a library guess:</p>
${code('python', String.raw`
import csv, json

converters = {"price": float, "in_stock": lambda v: v.lower() == "true"}

with open("products.csv", newline="", encoding="utf-8-sig") as f:
    rows = []
    for row in csv.DictReader(f, delimiter=";"):
        rows.append({k: converters.get(k, str)(v) if v != "" else None
                     for k, v in row.items()})

print(json.dumps(rows, indent=2, ensure_ascii=False))
`)}
${code('python', String.raw`
import pandas as pd
# Keep identifier columns as text; let pandas type the rest
df = pd.read_csv("products.csv", sep=";", dtype={"sku": str, "zip": str})
df.to_json("products.json", orient="records", force_ascii=False, indent=2)
`)}
<p><code>encoding="utf-8-sig"</code> strips the byte order mark that Excel adds, which otherwise ends up glued to the first column name.</p>`
      },
      {
        heading: 'Headers and duplicate column names',
        body: `<p>The first row is always read as the header, and its values become the JSON keys. If your file has no header row, add one before converting; otherwise your first record becomes the key names. If two columns share a name, the later column overwrites the earlier one in each object, so rename duplicates first.</p>`
      }
    ],
    faqs: [
      { q: 'Can headerless CSV files be parsed?', a: 'The converter always reads the first row as the header. Add a header line such as col_1,col_2,col_3 before converting, or your first data row becomes the key names.' },
      { q: 'Why did my zip codes lose their leading zeros?', a: 'Type conversion turns digit-only fields into numbers, and numbers have no leading zeros. Turn type conversion off to keep every value as a string, then convert only the columns that are really numeric.' },
      { q: 'Which values become null?', a: 'With type conversion on, an empty field, the word null and N/A, in any letter case, become null.' }
    ]
  }
];

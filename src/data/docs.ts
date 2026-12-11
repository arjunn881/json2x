export interface DocFrontmatter {
  /** On-page H1, breadcrumb label and TechArticle headline. */
  title: string;
  /** Exact SERP <title> (45–58 chars, enforced by scripts/check-meta.mjs). Falls back to `title`. */
  metaTitle?: string;
  description: string;
  category: string;
  tags: string[];
  author: string;
  /** First published (datePublished). */
  date: string;
  /** Last substantive update (dateModified); defaults to `date`. */
  updated?: string;
  primaryTool: string;
}

export interface DocItem {
  filename: string;
  frontmatter: DocFrontmatter;
  markdown: string;
}

export const DOCS: DocItem[] = [
  {
    filename: 'rfc8259-json-specification.mdx',
    frontmatter: {
      title: 'RFC 8259 JSON Spec: Visual Cheat Sheet & Live Validator',
      metaTitle: 'RFC 8259 JSON Spec: Visual Cheat Sheet & Live Validator',
      description: 'Skip the dense IETF text. Read complete RFC 8259 JSON syntax rules with valid/invalid examples, escaping tables, and a live compliance checker.',
      category: 'Format & Validate',
      tags: ['json', 'rfc8259', 'specification', 'syntax', 'validator'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-07',
      primaryTool: 'json-validator'
    },
    markdown: `
# RFC 8259 JSON Spec: Visual Cheat Sheet & Live Validator

JSON (JavaScript Object Notation) is governed by **IETF RFC 8259** and **ECMA-404**. It is a lightweight, text-based, language-independent data interchange format built around six core value types and strict grammar invariants.

## 1. Core Data Types in RFC 8259

### Allowed Primitives

RFC 8259 defines six fundamental primitive and structural data types:

- **Objects (\`{ }\`):** Unordered collections of zero or more key-value pairs. Keys MUST be double-quoted strings.
- **Arrays (\`[ ]\`):** Ordered sequences of zero or more values of any type.
- **Strings (\`"..."\`):** Sequences of Unicode code points enclosed in double quotes (\`"...\`).
- **Numbers:** Signed decimal numbers in standard or scientific exponential notation.
- **Booleans:** Keyword literals \`true\` or \`false\` (strictly lowercase).
- **Null:** The keyword literal \`null\`.

\`\`\`json
{
  "name": "JSON2X Enterprise API",
  "version": 2.4,
  "isActive": true,
  "metadata": null,
  "tags": ["developer", "tools", "privacy-first"]
}
\`\`\`

<div class="my-3"><a href="/tools/json-validator" class="btn btn--ghost btn--sm" data-rfc-payload='{"name":"JSON2X Enterprise API","version":2.4,"isActive":true,"metadata":null,"tags":["developer","tools","privacy-first"]}'>Test in Validator &rarr;</a></div>

## 2. Unordered Collection Name/Value Pairs

Per **RFC 8259 §4**, a JSON object is an **unordered collection** of zero or more name/value pairs, where a name is a double-quoted string and a value can be any JSON type. Parsers are not required to preserve member declaration order, and duplicate object names should never be emitted because behavior across decoders differs.

| Construct | Valid RFC 8259 | Invalid Syntax |
| :--- | :--- | :--- |
| Quoted key | \`{"role": "admin"}\` | \`{role: "admin"}\` |
| Member separator | \`{"a": 1, "b": 2}\` | \`{"a": 1, "b": 2,}\` |
| Duplicate names | Unique member keys | \`{"id": 1, "id": 2}\` |

<div class="my-3"><a href="/tools/json-validator" class="btn btn--ghost btn--sm" data-rfc-payload='{"a":1,"b":2,}'>Test in Validator &rarr;</a></div>

## 3. String Escaping & Control Characters

### String Escaping Rules

Per **RFC 8259 §7**, all Unicode control characters (\`U+0000\` through \`U+001F\`) including literal tabs and newlines MUST be escaped inside double-quoted strings using backslash (\`\\\`) sequences:

| Character | Escape Sequence | Description |
| :--- | :--- | :--- |
| Quotation mark | \`\\"\` | Double quote character |
| Reverse solidus | \`\\\\\` | Backslash character |
| Solidus | \`\\/\` | Forward slash (optional) |
| Backspace | \`\\b\` | Backspace control code |
| Form feed | \`\\f\` | Form feed control code |
| Line feed | \`\\n\` | Standard Unix newline |
| Carriage return | \`\\r\` | Carriage return |
| Tab | \`\\t\` | Horizontal tab |
| Unicode code point | \`\\uXXXX\` | 4-hex digit Unicode hex |

<div class="my-3"><a href="/tools/json-validator" class="btn btn--ghost btn--sm" data-rfc-payload='{"escaped":"Line1\\nLine2\\t\\"ok\\""}'>Test in Validator &rarr;</a></div>

## 4. Top-Level Array/Value Rules

Per **RFC 8259 §2**, any JSON text can carry **any valid JSON value** at the top level — not only an object (\`{ }\`) or array (\`[ ]\`), but also a standalone string (\`"ok"\`), number (\`42\`), boolean (\`true\`), or \`null\`. Legacy RFC 4627 restricted root values to objects or arrays; modern RFC 8259 lifted that restriction.

<div class="my-3"><a href="/tools/json-validator" class="btn btn--ghost btn--sm" data-rfc-payload='[{"id":1,"status":"active"},{"id":2,"status":"pending"}]'>Test in Validator &rarr;</a></div>

## 5. Strict RFC 8259 Parsing Rules

### Strict Grammar Rules (No Trailing Commas or Comments)

1. **No Single Quotes:** Keys and string values must strictly use double quotes (\`"key": "value"\`).
2. **No Trailing Commas:** A comma after the final element in an object or array causes a syntax violation.
3. **No Unquoted Keys:** Property names like \`{ age: 30 }\` are valid JavaScript object literals, but invalid JSON.
4. **No Comments:** Comments (\`//\` or \`/* */\`) are prohibited under standard RFC 8259.
5. **No Leading Zeros:** Numbers like \`0123\` or \`+42\` are invalid in JSON.

<div class="my-3"><a href="/tools/json-validator" class="btn btn--ghost btn--sm" data-rfc-payload='/* comments disallowed in RFC 8259 */ {"trailingComma": true,}'>Test in Validator &rarr;</a></div>

## 6. Frequently Asked Questions

### Why does JSON reject single quotes?
RFC 8259 explicitly standardized on double quotes (\`"\`) to ensure absolute cross-platform interoperability across all programming language parsers (C, Java, Python, Go, Rust).

### How does client-side validation prevent data corruption?
Client-side validation runs in the browser's JavaScript engine before network transmission, preventing invalid payloads from hitting backend databases and APIs.
    `
  },
  {
    filename: 'json-formatting-and-linting-architecture.mdx',
    frontmatter: {
      title: 'JSON Formatting & Line-Level Linting Architecture',
      metaTitle: 'JSON Formatter Internals — Indentation & Error Pinpointing',
      description: 'How JSON pretty-printing works: recursive indentation, syntax highlighting, and exact line and column reporting for "Unexpected token" errors. With code.',
      category: 'Format & Validate',
      tags: ['formatter', 'beautify', 'linter', 'ast', 'formatting'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-formatter'
    },
    markdown: `
# JSON Formatting & Line-Level Linting Architecture

Formatting unformatted JSON transforms dense single-line network payloads into structured, human-readable representations.

## 1. Indentation Mechanics & Spacing Algorithms

The JSON formatter supports 2-space, 4-space, and tab-based recursive tree formatting.

\`\`\`javascript
// High-performance native formatting
function formatJson(rawText, indentLevel = 2) {
  const parsed = JSON.parse(rawText);
  return JSON.stringify(parsed, null, indentLevel);
}
\`\`\`

## 2. Line and Column Error Pinpointing

When parsing fails, the linter identifies the exact byte offset, calculating:
- **Line Number:** Count of newline characters (\`\\n\`) prior to the error offset + 1.
- **Column Number:** Number of characters between the previous newline and the error offset.
- **Error Excerpt:** A 3-line contextual window with an arrow pointer directly beneath the offending character.

## 3. Key Sorting & Deterministic Canonical JSON

In cryptographic workflows, deterministic hashing, and Git version control, sorting object keys alphabetically ensures idempotent diffs:

\`\`\`javascript
function sortObjectKeys(obj) {
  if (typeof obj !== 'object' || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(sortObjectKeys);
  return Object.keys(obj).sort().reduce((acc, key) => {
    acc[key] = sortObjectKeys(obj[key]);
    return acc;
  }, {});
}
\`\`\`

## 4. Best Practices for Large JSON Payloads
1. Offload formatting of files over 1MB to Web Workers to prevent main-thread UI jank.
2. Use streaming serializers for memory-constrained environments.

## 5. Choosing an Indentation Style

| Style | Typical use | Trade-off |
| :--- | :--- | :--- |
| 2 spaces | JavaScript and TypeScript projects, package.json | Compact, the most common default |
| 4 spaces | Python projects, many Java and C# codebases | Easier to scan deep nesting, wider lines |
| Tab | Teams that let each editor choose the width | Width differs between viewers |
| None (minified) | Network payloads, storage | Smallest size, unreadable |

\`JSON.stringify(value, null, 2)\` accepts a number from 0 to 10 (spaces) or a string of up to 10 characters such as a tab character. Values above 10 are capped at 10.

## 6. What a Formatter Will Not Fix

A formatter parses first and then prints, so it can only format input that is already valid JSON. Trailing commas, single quotes, comments and unquoted keys all stop the parser, and the formatter reports the line and column instead. Fix those first with the [JSON validator](/tools/json-validator), or read the [syntax error reference](/kb/json-errors) for the cause of each message.

Formatting also never changes data. Key order is kept unless you ask for sorted keys, and numbers are printed as the parser read them, so a value such as \`1.0\` may print as \`1\` because JavaScript stores both as the same number.

## 7. Formatting in Editors and CI

To keep a repository consistent, format JSON automatically instead of by hand:

- **Prettier** formats .json files with the same indentation rules as your code.
- **VS Code** formats the open file with Shift+Alt+F (Windows and Linux) or Shift+Option+F (macOS).
- **jq** formats on the command line with \`jq . input.json\`.
- **Python** formats with \`python -m json.tool input.json\`.

Running a format check in CI keeps whitespace-only changes out of code review. For quick one-off formatting, paste the payload into the [JSON formatter](/tools/json-formatter); everything runs in your browser.
    `
  },
  {
    filename: 'json-minification-performance.mdx',
    frontmatter: {
      title: 'High-Performance JSON Minification & Payload Compression',
      metaTitle: 'JSON Minification Performance — Size vs Gzip Savings',
      description: 'Engineering guide to JSON minification: whitespace-stripping algorithms, byte savings before and after Gzip, and when minifying API payloads pays off.',
      category: 'Format & Validate',
      tags: ['json', 'minification', 'performance', 'bandwidth', 'optimization'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-minifier'
    },
    markdown: `
# High-Performance JSON Minification & Payload Compression

Minifying JSON payloads strips all non-structural whitespace, tabs, and line feeds to produce the smallest possible text representation.

## 1. Single-Pass Token Scanning

Minification identifies quotes, escape sequences, and structural delimiters without allocating complex intermediate AST nodes:

\`\`\`javascript
function minifyJson(jsonString) {
  return JSON.stringify(JSON.parse(jsonString));
}
\`\`\`

## 2. Byte Savings Analysis & HTTP Compression

| Payload Type | Unformatted (KB) | Formatted (KB) | Minified (KB) | Minified + Brotli (KB) |
| :--- | :--- | :--- | :--- | :--- |
| User Profile API | 12.4 | 18.2 | 11.8 | 2.6 |
| Catalog Dataset | 245.0 | 380.5 | 231.2 | 34.8 |
| Large Log Export | 4,200.0 | 6,500.0 | 3,950.0 | 480.0 |

Minification combined with Brotli or Gzip HTTP transfer compression yields up to 90% bandwidth reductions.

## 3. What Minification Removes and What It Keeps

Minification removes only whitespace between tokens: spaces, tabs, carriage returns and line feeds outside strings. It never changes keys, values or order. Whitespace inside a string, such as \`"New York"\`, is data and is always kept.

Because \`JSON.stringify(JSON.parse(text))\` round-trips through native values, it has two side effects worth knowing:

- Numbers are normalised, so \`1.50\` becomes \`1.5\` and \`1e3\` becomes \`1000\`.
- Integers above 9007199254740991 (2 to the power 53, minus 1) can lose precision.

If you need byte-exact values, use a token-based minifier that copies number text unchanged instead of parsing to native numbers.

## 4. When Minifying Pays Off

| Situation | Benefit |
| :--- | :--- |
| API responses served with Gzip or Brotli | Small, usually a few percent after compression |
| API responses served without compression | Large, often 20 to 40 percent |
| JSON stored in databases, caches or localStorage | Large, since storage is uncompressed |
| JSON embedded in HTML or JavaScript bundles | Moderate, and it lowers parse time slightly |
| Config files in a repository | None: keep them formatted for readable diffs |

The biggest win almost always comes from enabling HTTP compression on the server. Minify as well when the payload is stored, cached or sent without compression.

## 5. Measuring the Difference

Compare sizes before and after in Node.js:

\`\`\`javascript
const zlib = require('zlib');
const pretty = JSON.stringify(data, null, 2);
const minified = JSON.stringify(data);
console.log('pretty', Buffer.byteLength(pretty));
console.log('minified', Buffer.byteLength(minified));
console.log('minified + gzip', zlib.gzipSync(minified).length);
\`\`\`

Measure with your real payloads, since the saving depends on how deeply nested the data is. The [JSON minifier](/tools/json-minifier) shows the byte saving for any input, and the [minification guide](/kb/json-minification) covers build and API workflows.
    `
  },
  {
    filename: 'structural-json-diffing-algorithms.mdx',
    frontmatter: {
      title: 'Structural JSON Diffing & Semantic Comparison Algorithms',
      metaTitle: 'Semantic JSON Diff Algorithms — Key Order & LCS Arrays',
      description: 'How structural JSON diffing works: key-order normalization, LCS array matching, and type-change detection that remove false positives in CI. With code.',
      category: 'Format & Validate',
      tags: ['diff', 'comparison', 'algorithms', 'json-diff'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-diff'
    },
    markdown: `
# Structural JSON Diffing & Semantic Comparison Algorithms

Standard line-by-line diff tools (like Git diff) often fail on JSON because unordered keys and formatting variations produce false positives. Structural JSON diffing analyzes the hierarchical tree.

## 1. Semantic vs Lexical Diffing

- **Lexical Diff:** Compares text line-by-line. Sensitive to spaces, indentation, and key reordering.
- **Structural / Semantic Diff:** Parses both inputs into abstract syntax trees, normalizes key orders, and compares value types and leaves.

## 2. The Myers Diff & Tree Delta Model

The diff engine classifies changes into 4 atomic states:
- \`ADDED\`: A key or array index present in the Right payload but absent in Left.
- \`REMOVED\`: A key or array index present in Left but absent in Right.
- \`MODIFIED\`: The key exists in both, but primitive values or types differ.
- \`UNCHANGED\`: Identical key and value.

\`\`\`javascript
// Delta node representation
type Delta = {
  path: string;
  type: 'added' | 'removed' | 'modified' | 'unchanged';
  leftValue?: any;
  rightValue?: any;
};
\`\`\`

## 3. Worked Example

Comparing these two documents:

\`\`\`json
{ "id": 7, "name": "Ana", "tags": ["a", "b"], "plan": "free" }
\`\`\`

\`\`\`json
{ "name": "Ana", "id": 7, "tags": ["a", "b", "c"], "plan": "pro", "trial": true }
\`\`\`

A line diff marks almost every line as changed because the key order moved. A structural diff reports only three changes:

| Path | Change | Left | Right |
| :--- | :--- | :--- | :--- |
| \`$.tags[2]\` | ADDED | none | \`"c"\` |
| \`$.plan\` | MODIFIED | \`"free"\` | \`"pro"\` |
| \`$.trial\` | ADDED | none | \`true\` |

## 4. How Arrays Are Compared

Arrays are ordered, so they need a different strategy from objects:

- **By index:** compares item 0 with item 0, and so on. Fast and correct for fixed-position data such as coordinates, but inserting one item at the start makes every later item look modified.
- **By sequence (LCS):** finds the longest common subsequence, as the Myers algorithm does for text, so an insert shows as one ADDED item.
- **By key:** for arrays of objects with a stable \`id\`, items are matched by that key, which handles both reordering and inserts.

## 5. Type Changes and Numbers

A change from \`"42"\` (string) to \`42\` (number) is reported as MODIFIED with a type change, because APIs often break on exactly this. Numbers are compared by value, so \`1.0\` and \`1\` are equal after parsing.

## 6. Diffs in CI and Code Review

Structural diffs are useful for API contract tests (compare a stored response with the current one), for config drift checks, and for reviewing fixture changes. Ignore volatile fields such as timestamps and request IDs before comparing. Compare two payloads side by side in the [JSON diff tool](/tools/json-diff), and see the [JSON diff checker guide](/kb/json-diff-checker) for more use cases.
    `
  },
  {
    filename: 'json-to-csv-flattening-mechanics.mdx',
    frontmatter: {
      title: 'JSON to CSV Flattening Mechanics & Dot-Notation Mapping',
      metaTitle: 'JSON to CSV Flattening — Dot-Notation Column Mapping',
      description: 'How nested JSON arrays flatten into RFC 4180 CSV: dot-notation column names, array handling, delimiter choice, and quoting rules. Worked examples and code.',
      category: 'Data Converters',
      tags: ['json-to-csv', 'csv', 'converter', 'export', 'data-engineering'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-to-csv'
    },
    markdown: `
# JSON to CSV Flattening Mechanics & Dot-Notation Mapping

Relational spreadsheets and analytics platforms (Excel, Google Sheets, Pandas) require tabular 2D structures. JSON to CSV conversion flattens multi-level objects into rectangular rows and columns.

## 1. Recursive Key Flattening (Dot-Notation)

Nested object properties are transformed into delimited column headers:

\`\`\`json
// Input JSON
[
  {
    "id": 101,
    "user": { "name": "Alice", "address": { "city": "London" } }
  }
]
\`\`\`

\`\`\`csv
id,user.name,user.address.city
101,Alice,London
\`\`\`

## 2. Array Serialization Modes
- **JSON String Mode:** Encodes inner arrays as stringified JSON (e.g. \`"[\"admin\", \"billing\"]"\`).
- **Joined String Mode:** Joins primitive array values with semicolons or pipes (e.g. \`"admin;billing"\`).

## 3. RFC 4180 Escaping Compliance
Fields containing commas, line breaks, or double quotes must be wrapped in double quotes, with internal quotes escaped as \`""\`.

## 4. Building the Header Row

Objects in an array do not always have the same keys. The converter scans every record and builds the header as the union of all flattened keys, in the order they are first seen. A record that lacks a key gets an empty cell in that column, so no data is lost and every row has the same number of fields.

| Record | id | user.name | user.email |
| :--- | :--- | :--- | :--- |
| 1 | 101 | Alice | (empty) |
| 2 | 102 | Bob | bob@example.com |

## 5. Arrays of Objects

An array of objects, such as order line items, cannot fit in one row without losing structure. There are three common choices:

- **Keep as JSON text** in one cell. Nothing is lost and it can be parsed back later.
- **Index the columns**, such as \`items.0.sku\` and \`items.1.sku\`. Works when arrays are short and of similar length.
- **One row per item**, repeating the parent fields. This is best for analysis in spreadsheets or Pandas, but row counts grow.

## 6. Opening the Result in Excel

- Add a UTF-8 byte order mark if Excel shows accented characters incorrectly.
- In locales that use a comma as the decimal separator, Excel expects a semicolon delimiter.
- Long numeric IDs such as 16-digit card or order numbers can be shown in scientific notation. Import the column as text to keep them intact.
- Values beginning with \`=\`, \`+\`, \`-\` or \`@\` can be run as formulas. If the CSV contains untrusted data, prefix such cells with a single quote to prevent CSV injection.

Convert your data with the [JSON to CSV converter](/tools/json-to-csv), and read the [JSON to CSV guide](/kb/json-to-csv-guide) for step-by-step examples.
    `
  },
  {
    filename: 'csv-to-json-parsing-and-type-inference.mdx',
    frontmatter: {
      title: 'CSV to JSON Parsing & Automatic Type Inference',
      metaTitle: 'CSV to JSON Parsing — RFC 4180 & Type Inference Rules',
      description: 'How RFC 4180 CSV is parsed into typed JSON: delimiter auto-detection, quoted fields, and boolean, integer, float, and null inference, with code examples.',
      category: 'Data Converters',
      tags: ['csv-to-json', 'csv', 'parser', 'type-inference', 'converter'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'csv-to-json'
    },
    markdown: `
# CSV to JSON Parsing & Automatic Type Inference

Converting raw CSV spreadsheets into valid JSON is essential for feeding databases and REST APIs.

## 1. Delimiter Auto-Detection

The parser analyzes the first 5 rows to statistically detect the primary separator:
- Comma (\`,\`)
- Semicolon (\`;\`)
- Tab (\`\\t\`)
- Pipe (\`|\`)

## 2. Type Inference Engine

Since CSV is pure un-typed text, the engine inspects values against regex patterns:

| Raw CSV Value | Inferred JSON Type | Parsed Output |
| :--- | :--- | :--- |
| \`"42"\` | Integer (\`number\`) | \`42\` |
| \`"3.1415"\` | Float (\`number\`) | \`3.1415\` |
| \`"true"\` / \`"TRUE"\` | Boolean (\`boolean\`) | \`true\` |
| \`"null"\` / \`"NULL"\` / \`""\` | Null | \`null\` |
| \`"2026-08-16T12:00:00Z"\` | String (ISO Date) | \`"2026-08-16T12:00:00Z"\` |

## 3. Quoted Fields and Line Breaks

RFC 4180 allows a field to contain the delimiter, a double quote or a line break when the field is wrapped in double quotes. A quote inside a quoted field is written twice. So this CSV row has three fields, the second one spanning two lines:

\`\`\`csv
id,comment,score
1,"Great tool, but ""beta"" label
is confusing",4
\`\`\`

\`\`\`json
[{ "id": 1, "comment": "Great tool, but \\"beta\\" label\\nis confusing", "score": 4 }]
\`\`\`

A parser that splits on line breaks and commas breaks on this input. Always use a real CSV parser.

## 4. When Type Inference Should Be Turned Off

Automatic typing is convenient, but some columns look numeric and are not:

| Column | Raw value | Risk if inferred as a number |
| :--- | :--- | :--- |
| ZIP or postal code | \`02134\` | The leading zero is lost |
| Phone number | \`0044 20 7946 0000\` | Spaces and leading zeros are lost |
| Long ID | \`12345678901234567890\` | Precision is lost above 2 to the power 53 |
| Version | \`1.10\` | Becomes 1.1 |

Keep these columns as strings, either by disabling inference or by setting the column type explicitly.

## 5. Headers and Empty Values

The first row becomes the object keys. Duplicate header names should be made unique (for example \`name\` and \`name_2\`) or values will overwrite each other. Empty cells can become \`null\`, an empty string or be left out entirely. Pick one rule and apply it consistently, since downstream code treats each case differently.

Try it in the [CSV to JSON converter](/tools/csv-to-json), and see the [CSV to JSON guide](/kb/csv-to-json-guide) for more examples.
    `
  },
  {
    filename: 'json-to-yaml-serialization-rules.mdx',
    frontmatter: {
      title: 'JSON to YAML Serialization & Formatting Guide',
      metaTitle: 'JSON to YAML 1.2 Serialization — Indentation & Quoting',
      description: 'How JSON serializes to clean YAML 1.2 for Kubernetes and CI configs: 2-space indentation, block scalars, and the quoting rules that keep values typed.',
      category: 'Data Converters',
      tags: ['json-to-yaml', 'yaml', 'kubernetes', 'docker', 'devops'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-to-yaml'
    },
    markdown: `
# JSON to YAML Serialization & Formatting Guide

YAML (YAML Ain't Markup Language) is the de facto standard for cloud-native configurations (Kubernetes manifests, GitHub Actions, Docker Compose, Ansible playbooks).

## 1. Structural Equivalence

Because JSON is a strict subset of YAML 1.2, every valid JSON document is syntactically valid YAML. However, formatting JSON as human-readable YAML eliminates curly braces, brackets, and quotes where safe.

\`\`\`yaml
# Output YAML
name: production-cluster
replicas: 3
environment:
  region: us-east-1
  tier: api
services:
  - name: auth-service
    port: 8080
  - name: billing-service
    port: 9000
\`\`\`

## 2. Block Scalars & Multiline Text
Multiline strings in JSON (with \`\\n\`) serialize into clean YAML block scalars (\`|\` or \`>\`), maintaining readability.

## 3. Quoting Rules That Keep Values Intact

A good converter quotes a string whenever YAML would otherwise read it as another type:

| JSON string | Unsafe YAML | Safe YAML |
| :--- | :--- | :--- |
| \`"yes"\` | yes (boolean in YAML 1.1) | "yes" |
| \`"NO"\` | NO (boolean in YAML 1.1) | "NO" |
| \`"1.10"\` | 1.10 (number 1.1) | "1.10" |
| \`"null"\` | null (null value) | "null" |
| \`"08"\` | 08 (number in some parsers) | "08" |
| \`"key: value"\` | breaks the mapping | "key: value" |

Strings that start with characters such as \`@\`, a backtick, \`!\`, \`&\`, \`%\` or \`{\` also need quotes, because YAML reserves them.

## 4. Indentation

YAML uses spaces only; a tab character in indentation is a syntax error. Two spaces per level is the convention for Kubernetes, Docker Compose and GitHub Actions. Every key at the same level must line up exactly, since one extra space changes which object a key belongs to.

## 5. What Does Not Survive the Round Trip

Converting JSON to YAML is lossless. Converting YAML back to JSON is not always:

- Comments are dropped, because JSON has none.
- Anchors and aliases are expanded into full copies.
- Custom tags such as \`!Ref\` in CloudFormation have no JSON form.

Keep the YAML file as the source of truth when it carries comments.

## 6. Checking the Output

Validate the result before deploying: \`kubectl apply --dry-run=client -f file.yaml\` for Kubernetes, \`docker compose config\` for Compose files, and the workflow editor for GitHub Actions. Convert with the [JSON to YAML converter](/tools/json-to-yaml), and read the [JSON vs YAML comparison](/kb/json-vs-yaml) for when to use each format.
    `
  },
  {
    filename: 'json-to-xml-mapping-and-attributes.mdx',
    frontmatter: {
      title: 'JSON to XML Mapping, Root Elements & Attribute Syntax',
      metaTitle: 'JSON to XML Mapping — Root Elements & Attribute Syntax',
      description: 'How JSON hierarchies become valid XML: root element choice, repeated array items, attribute prefixes, entity escaping, and XML declarations. With examples.',
      category: 'Data Converters',
      tags: ['json-to-xml', 'xml', 'soap', 'rss', 'markup'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-to-xml'
    },
    markdown: `
# JSON to XML Mapping, Root Elements & Attribute Syntax

While modern web applications utilize JSON, enterprise SOAP services, legacy finance systems, and RSS feeds rely on XML.

## 1. Tree Mapping Rules
- **Objects:** Converted into parent XML tags containing child element tags.
- **Arrays:** Repeated sibling tags with a configurable item tag (e.g. \`<item>\` or pluralized root).
- **Attributes:** Keys prefixed with \`@\` (e.g. \`"@id": "100"\`) map directly to XML element attributes.

\`\`\`xml
<?xml version="1.0" encoding="UTF-8"?>
<root>
  <user id="usr_101">
    <name>Alice Smith</name>
    <roles>
      <role>Admin</role>
      <role>Developer</role>
    </roles>
  </user>
</root>
\`\`\`

## 2. The Matching JSON Input

The XML above comes from this JSON. The \`@id\` key becomes an attribute, and the \`roles\` array becomes repeated \`role\` elements inside a \`roles\` wrapper:

\`\`\`json
{
  "user": {
    "@id": "usr_101",
    "name": "Alice Smith",
    "roles": ["Admin", "Developer"]
  }
}
\`\`\`

## 3. Choosing a Root Element

An XML document must have exactly one root element, but a JSON document can be an array or have several top-level keys. The converter wraps the output in a root element (by default \`root\`) so the XML is always well formed. Rename it to match the schema your receiving system expects, such as \`order\` or \`feed\`.

## 4. Key Names That Are Not Valid XML

XML element names cannot start with a digit, cannot contain spaces, and cannot start with the letters "xml" in any case. JSON keys have no such limits. Keys such as \`2fa\` or \`first name\` are converted to safe names, for example by adding a prefix or replacing spaces with underscores. Check these renamed keys against the receiving schema.

## 5. Escaping Text

Five characters have special meaning in XML. In text content, \`&\` and the less-than sign must always be escaped (as the entities amp and lt), and in attribute values the double quote must be escaped too. The converter escapes them automatically, so a value like \`Tom & Jerry\` becomes valid XML text.

## 6. Types and Nulls

XML has no number, boolean or null types; every value is text. \`42\`, \`true\` and \`null\` are written as text, and a null usually becomes an empty element. If the receiver needs types, describe them in an XSD schema.

Convert with the [JSON to XML converter](/tools/json-to-xml), and compare the formats in [JSON vs XML](/kb/json-vs-xml).
    `
  },
  {
    filename: 'json-to-toml-specification-guide.mdx',
    frontmatter: {
      title: 'JSON to TOML Transformation & Config Engineering',
      metaTitle: 'JSON to TOML v1.0.0 Mapping — Tables, Arrays & Configs',
      description: 'How JSON maps to TOML v1.0.0: tables, arrays of tables, and inline tables for Rust Cargo.toml, Python pyproject.toml, and Hugo. Copy-paste examples.',
      category: 'Data Converters',
      tags: ['json-to-toml', 'toml', 'rust', 'cargo', 'python'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-to-toml'
    },
    markdown: `
# JSON to TOML Transformation & Config Engineering

TOML (Tom's Obvious Minimal Language) is designed for unambiguous human configuration, widely adopted by Rust (\`Cargo.toml\`), Python (\`pyproject.toml\`), and Go tools.

## 1. Table Syntax & Array of Tables

- Primitive key-value pairs serialize at the root: \`key = "value"\`.
- Nested objects serialize as standard tables: \`[package.metadata]\`.
- Arrays of objects serialize as double-bracket tables: \`[[dependencies]]\`.

\`\`\`toml
[package]
name = "json2x-engine"
version = "2.8.0"
edition = "2024"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
tokio = { version = "1.35", features = ["full"] }
\`\`\`

## 2. A JSON to TOML Mapping Example

This JSON:

\`\`\`json
{
  "title": "site",
  "server": { "host": "0.0.0.0", "port": 8080 },
  "users": [
    { "name": "ana", "admin": true },
    { "name": "li", "admin": false }
  ]
}
\`\`\`

becomes this TOML:

\`\`\`toml
title = "site"
[server]
host = "0.0.0.0"
port = 8080
[[users]]
name = "ana"
admin = true
[[users]]
name = "li"
admin = false
\`\`\`

Root key-value pairs must come before the first table header, because every line after a header belongs to that table.

## 3. Type Mapping

| JSON | TOML |
| :--- | :--- |
| string | basic string in double quotes |
| integer | integer (64-bit) |
| decimal number | float |
| true / false | boolean |
| object | table or inline table |
| array of primitives | array |
| array of objects | array of tables |
| null | no equivalent: the key is left out |

TOML also has native date and time types. An ISO 8601 string from JSON can be written as an offset date-time such as \`1979-05-27T07:32:00Z\` if the reading program expects a date, or kept as a quoted string otherwise.

## 4. Limits to Know

- **No null:** TOML has no null value, so keys with null in JSON are dropped.
- **Mixed arrays:** TOML 1.0 allows arrays with mixed types, but some older parsers built for 0.5 reject them.
- **Top-level arrays:** a TOML document is always a table, so a JSON array at the root must be wrapped in a key first.
- **Deep nesting** produces long dotted headers like \`[a.b.c.d]\`, which is a sign the data may suit JSON or YAML better.

Convert with the [JSON to TOML converter](/tools/json-to-toml), and see [JSON vs TOML](/kb/json-vs-toml) for when TOML is the right choice.
    `
  },
  {
    filename: 'json-to-sql-schema-inference-ddl.mdx',
    frontmatter: {
      title: 'JSON to SQL Schema Inference, DDL & INSERT Generation',
      metaTitle: 'JSON to SQL — Infer CREATE TABLE DDL & INSERT Statements',
      description: 'How JSON objects map to relational SQL: column type inference, CREATE TABLE DDL, and escaped INSERT statements for PostgreSQL, MySQL, and SQLite.',
      category: 'Data Converters',
      tags: ['json-to-sql', 'sql', 'postgres', 'mysql', 'sqlite', 'database'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-to-sql'
    },
    markdown: `
# JSON to SQL Schema Inference, DDL & INSERT Generation

Converting document-oriented JSON into relational SQL requires inspecting sample records, determining optimal column data types, and synthesizing DDL.

## 1. Supported SQL Dialects
- **PostgreSQL:** Uses \`SERIAL PRIMARY KEY\`, \`VARCHAR\`, \`BOOLEAN\`, \`TIMESTAMP WITH TIME ZONE\`, \`JSONB\`.
- **MySQL:** Uses \`AUTO_INCREMENT\`, \`DATETIME\`, \`TEXT\`, \`JSON\`.
- **SQLite:** Uses \`INTEGER PRIMARY KEY AUTOINCREMENT\`, \`TEXT\`, \`REAL\`.

\`\`\`sql
-- Generated PostgreSQL DDL
CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Generated INSERT DML
INSERT INTO users (id, name, email, is_active) VALUES
(1, 'Alice Smith', 'alice@example.com', true),
(2, 'Bob Jones', 'bob@example.com', false);
\`\`\`

## 2. How Column Types Are Inferred

The generator reads every record, not just the first, and picks the narrowest type that fits all values in a column:

| Values seen in the column | Inferred type |
| :--- | :--- |
| Only whole numbers | INTEGER (BIGINT if any value exceeds the 32-bit range) |
| Whole and decimal numbers | DOUBLE PRECISION, or REAL in SQLite |
| Only true and false | BOOLEAN |
| ISO 8601 date-time strings | TIMESTAMP |
| Short strings | VARCHAR(255) |
| Strings longer than 255 characters | TEXT |
| Objects or arrays | JSONB in PostgreSQL, JSON in MySQL, TEXT in SQLite |
| Mixed types | TEXT, the safest common type |

A column that is missing or null in any record is created without \`NOT NULL\`.

## 3. Escaping in Generated INSERT Statements

String values are wrapped in single quotes, and a single quote inside a value is doubled, so \`O'Brien\` becomes \`'O''Brien'\`. Nested objects are serialised to JSON text before quoting. Booleans are written as \`TRUE\` and \`FALSE\` in PostgreSQL and as 1 and 0 where the dialect needs it.

## 4. Primary Keys and Indexes

If the data has an \`id\` field with unique values, it is a natural primary key. Otherwise, add a surrogate key: \`SERIAL\` or \`GENERATED ALWAYS AS IDENTITY\` in PostgreSQL, \`AUTO_INCREMENT\` in MySQL, or \`INTEGER PRIMARY KEY\` in SQLite. Add indexes for the columns you filter or join on; inference cannot know your query patterns.

## 5. Review Before Running

Inferred schemas describe your sample, not every future record. Before using the DDL in production, check string lengths against real limits, confirm which fields are truly required, and decide whether nested data belongs in a JSONB column or a child table. For application inserts, use parameterised queries instead of generated SQL text.

Generate DDL with the [JSON to SQL tool](/tools/json-to-sql), and read the [JSON to SQL guide](/kb/json-to-sql-guide) and [JSON to PostgreSQL guide](/kb/json-to-postgresql) for worked examples.
    `
  },
  {
    filename: 'json-multi-converter-architecture.mdx',
    frontmatter: {
      title: '7-in-1 JSON Multi-Converter Architecture & AST Pipelines',
      metaTitle: 'JSON Multi-Converter Architecture — One Parse, 7 Outputs',
      description: 'How one JSON parse feeds seven generators: TypeScript, Zod, Mongoose, SQL DDL, JSON Schema, OpenAPI 3.0, and mock data. Pipeline design with examples.',
      category: 'Code & Schema',
      tags: ['json-converter', 'multi-converter', 'typescript', 'zod', 'openapi', 'mongoose'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-converter'
    },
    markdown: `
# 7-in-1 JSON Multi-Converter Architecture & AST Pipelines

The 7-in-1 Multi-Converter parses raw JSON once into an intermediate type graph, emitting 7 targets concurrently in memory without server network latency.

## 1. Conversion Targets

1. **TypeScript:** Interfaces and optional Type aliases.
2. **Zod:** Runtime validation schemas with chained type checks.
3. **Mongoose:** MongoDB schema definitions with field types.
4. **SQL DDL:** Relational schema tables and insert statements.
5. **OpenAPI 3.0:** REST API contract schema components.
6. **JSON Schema:** Draft-07 compliant specification models.
7. **Mock Data:** Synthetic test records matching the inferred structure.

\`\`\`typescript
// Shared Type Node Graph
interface TypeNode {
  kind: 'string' | 'number' | 'boolean' | 'null' | 'array' | 'object';
  optional: boolean;
  properties?: Record<string, TypeNode>;
  itemType?: TypeNode;
}
\`\`\`

## 2. The Pipeline

1. **Parse:** the input is parsed once with the native JSON parser. A syntax error stops the pipeline and reports its line and column.
2. **Infer:** the parsed value is walked recursively to build the \`TypeNode\` graph shown above.
3. **Merge:** when the root is an array of objects, the type of every item is merged into one shape.
4. **Emit:** each of the seven generators walks the same graph and prints its own syntax.

Because every output comes from one graph, a field that is optional in TypeScript is also optional in Zod, nullable in SQL and absent from \`required\` in JSON Schema.

## 3. Merging Rules

| Situation in the input | Result in the graph |
| :--- | :--- |
| Key present in every item | Required property |
| Key missing from some items | \`optional: true\` |
| Value is null in some items | Type is nullable |
| Number in one item, string in another | Union of both types |
| Empty array | Item type unknown, emitted as a permissive type |

## 4. How Each Target Reads the Graph

| Node | TypeScript | Zod | SQL |
| :--- | :--- | :--- | :--- |
| string | \`string\` | \`z.string()\` | VARCHAR or TEXT |
| number (integer) | \`number\` | \`z.number().int()\` | INTEGER |
| boolean | \`boolean\` | \`z.boolean()\` | BOOLEAN |
| optional | \`key?:\` | \`.optional()\` | nullable column |
| object | nested interface | \`z.object()\` | JSONB column |

## 5. Performance and Privacy

The whole pipeline runs in the browser, so no JSON is uploaded. Inference is a single walk over the data, so time grows linearly with input size; large inputs can be moved to a Web Worker as described in [Parsing large JSON with Web Workers](/docs/parsing-large-json-web-workers). Try it with the [7-in-1 JSON converter](/tools/json-converter), or read the [multi-converter guide](/kb/json-multi-converter-guide).
    `
  },
  {
    filename: 'typescript-zod-generation-guide.mdx',
    frontmatter: {
      title: 'TypeScript Interface & Zod Schema Generation Guide',
      metaTitle: 'JSON to TypeScript & Zod Schemas — z.infer Code Guide',
      description: 'Turn raw JSON API responses into TypeScript interfaces and runtime Zod schemas. Covers optional vs nullable fields, z.infer, and nested arrays, with code.',
      category: 'Code & Schema',
      tags: ['typescript', 'zod', 'schema', 'api', 'types'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-to-ts'
    },
    markdown: `
# TypeScript Interface & Zod Schema Generation Guide

Type safety is critical for modern full-stack web applications. Converting raw JSON payloads into TypeScript interfaces eliminates runtime undefined errors.

## 1. Inferring Types from Dynamic Data

The generator inspects primitive values, nullability, nested dictionaries, and homogeneous arrays:

\`\`\`typescript
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  tags: string[];
  settings: {
    theme: 'dark' | 'light';
    notifications: boolean;
  };
}
\`\`\`

## 2. Synthesizing Runtime Zod Schemas

\`\`\`typescript
import { z } from 'zod';

export const UserProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  age: z.number().int().positive(),
  tags: z.array(z.string()),
  settings: z.object({
    theme: z.enum(['dark', 'light']),
    notifications: z.boolean()
  })
});

export type UserProfile = z.infer<typeof UserProfileSchema>;
\`\`\`

## 3. Optional vs Nullable

These are different, and a generator has to choose correctly from the sample data:

| Sample data | TypeScript | Zod |
| :--- | :--- | :--- |
| Key missing in some records | \`bio?: string\` | \`bio: z.string().optional()\` |
| Key present with null | \`bio: string or null\` | \`bio: z.string().nullable()\` |
| Both happen | optional and null | \`z.string().nullish()\` |

In TypeScript source, the nullable form is written with a union, \`string | null\`, which is shown in words in the table above for readability.

## 4. Validating an API Response

Types disappear at runtime, so a type alone cannot catch a bad response. Parse with the Zod schema at the boundary, and use the inferred type everywhere else:

\`\`\`typescript
const res = await fetch('/api/user');
const result = UserProfileSchema.safeParse(await res.json());
if (!result.success) {
  console.error(result.error.issues);
  throw new Error('Unexpected API response');
}
const user = result.data;
\`\`\`

\`safeParse\` returns a result object instead of throwing, which makes error handling explicit. Use \`parse\` when an invalid response should throw.

## 5. Tightening the Generated Schema

Generated schemas describe the sample, so review them before relying on them:

- Replace \`z.string()\` with \`z.enum([...])\` for fields with a small fixed set of values.
- Add \`.min()\`, \`.max()\` or \`.regex()\` for business rules the sample cannot show.
- Use \`.strict()\` on objects to reject unexpected keys, or \`.passthrough()\` to keep them.
- Use \`z.coerce.date()\` for ISO date strings you want as Date objects.

Generate both from your own payload with the [TypeScript generator](/tools/typescript-generator) or [JSON to Zod](/tools/json-to-zod), and read [JSON in React](/kb/json-in-react) and [JSON in Next.js](/kb/json-in-nextjs) for framework examples.
    `
  },
  {
    filename: 'json-to-code-models-go-rust-python.mdx',
    frontmatter: {
      title: 'Generating Idiomatic Code Models: Go, Rust & Python',
      metaTitle: 'JSON to Go Structs, Rust Serde & Pydantic — Code Guide',
      description: 'Generate idiomatic Go structs with json tags, Rust Serde models with derive macros, and Python Pydantic BaseModel classes from JSON. Code included.',
      category: 'Code & Schema',
      tags: ['json-to-code', 'go', 'golang', 'rust', 'serde', 'python', 'pydantic'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-to-code'
    },
    markdown: `
# Generating Idiomatic Code Models: Go, Rust & Python

Transforming sample API responses into backend models saves hours of boilerplate coding across microservices.

## 1. Go Structs (with JSON tags)

\`\`\`go
package models

type UserPayload struct {
    ID        int64    \`json:"id"\`
    Username  string   \`json:"username"\`
    Email     string   \`json:"email"\`
    IsAdmin   bool     \`json:"is_admin"\`
    Roles     []string \`json:"roles"\`
}
\`\`\`

## 2. Rust Structs (Serde Serialize & Deserialize)

\`\`\`rust
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct UserPayload {
    pub id: i64,
    pub username: String,
    pub email: String,
    pub is_admin: bool,
    pub roles: Vec<String>,
}
\`\`\`

## 3. Python (Pydantic v2 BaseModels)

\`\`\`python
from pydantic import BaseModel, EmailStr
from typing import List

class UserPayload(BaseModel):
    id: int
    username: str
    email: EmailStr
    is_admin: bool
    roles: List[str]
\`\`\`

## 4. Optional and Nullable Fields in Each Language

| Situation | Go | Rust (Serde) | Python (Pydantic) |
| :--- | :--- | :--- | :--- |
| May be missing | pointer type with omitempty tag | \`Option\` with serde default | default value such as \`None\` |
| May be null | pointer type, nil when null | \`Option\`, None when null | \`Optional[str] = None\` |
| Different JSON name | json tag | \`#[serde(rename = "...")]\` | \`Field(alias="...")\` |

Go is the trickiest: a plain \`int\` field reads both a missing key and \`0\` as zero. Use a pointer such as \`*int\` when you need to tell "missing" from "zero".

## 5. Decoding in Each Language

\`\`\`go
var user UserPayload
if err := json.Unmarshal(data, &user); err != nil {
    return err
}
\`\`\`

\`\`\`rust
let user: UserPayload = serde_json::from_str(&text)?;
\`\`\`

\`\`\`python
user = UserPayload.model_validate_json(text)
\`\`\`

Go ignores unknown keys by default; call \`DisallowUnknownFields()\` on a \`json.Decoder\` to reject them. Serde also ignores unknown keys unless the struct has \`#[serde(deny_unknown_fields)]\`. Pydantic v2 ignores extra keys by default, configurable with \`model_config\`.

## 6. Naming Conventions

JSON APIs often use camelCase or snake_case, while each language has its own style. The generator converts names to idiomatic field names (\`UserID\` in Go, \`user_id\` in Rust and Python) and keeps the original JSON name in a tag, attribute or alias, so the wire format does not change.

Generate models from your own payload with [JSON to code](/tools/json-to-code), and read the language guides for [Go](/kb/json-in-go), [Rust](/kb/json-in-rust) and [Python](/kb/json-in-python).
    `
  },
  {
    filename: 'json-schema-draft-07-inference.mdx',
    frontmatter: {
      title: 'JSON Schema Draft-07 Automated Inference & Validation',
      metaTitle: 'JSON Schema Draft-07 Inference — Required, Types & Formats',
      description: 'How Draft-07 JSON Schema is inferred from samples: required-property detection, type unions, and email, uri, and date-time formats. Copy-paste examples.',
      category: 'Code & Schema',
      tags: ['json-schema', 'schema', 'draft-07', 'validation', 'api-contracts'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'schema'
    },
    markdown: `
# JSON Schema Draft-07 Automated Inference & Validation

JSON Schema provides a formal contract for validating payload structure, data types, and required fields across microservices.

## 1. Draft-07 Schema Anatomy

\`\`\`json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "UserRecord",
  "type": "object",
  "properties": {
    "id": { "type": "integer" },
    "email": { "type": "string", "format": "email" },
    "createdAt": { "type": "string", "format": "date-time" }
  },
  "required": ["id", "email"]
}
\`\`\`

## 2. Automated Format Inference
The schema generator detects string formats automatically:
- \`email\`: Strings matching RFC 5322 email patterns.
- \`date-time\`: ISO 8601 timestamps (e.g. \`2026-08-16T12:00:00Z\`).
- \`uri\`: URLs starting with \`http://\` or \`https://\`.
- \`uuid\`: Canonical 36-character hexadecimal UUIDs.

## 3. How Required Properties Are Inferred

When the sample is an array of objects, a property is added to \`required\` only if it appears in every item. A property that is missing from at least one item is still described in \`properties\`, but left out of \`required\`. A property whose value is null in some items gets a type union such as \`["string", "null"]\`.

| Sample | Inferred rule |
| :--- | :--- |
| \`email\` in all 50 records | required, type string |
| \`phone\` in 30 of 50 records | optional, type string |
| \`score\` is a number or null | type number or null |
| \`tags\` is always an array of strings | type array, items of type string |

## 4. Validating Against the Schema

\`\`\`javascript
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const ajv = new Ajv({ allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);
if (!validate(payload)) console.log(validate.errors);
\`\`\`

Ajv only checks \`format\` values such as email and date-time after the \`ajv-formats\` plugin is added. Without it, formats are ignored.

## 5. Draft-07 vs Newer Drafts

Draft-07 remains the most widely supported version across validators and tools. Later drafts changed a few keywords:

| Draft-07 | 2019-09 and 2020-12 |
| :--- | :--- |
| \`definitions\` | \`$defs\` |
| \`items\` as an array for tuples | \`prefixItems\` (2020-12) |
| \`dependencies\` | \`dependentRequired\` and \`dependentSchemas\` |

OpenAPI 3.1 uses Draft 2020-12, while OpenAPI 3.0 uses its own subset close to Draft-05. If your toolchain targets OpenAPI 3.0, check that keywords such as \`const\` are supported.

## 6. Refining the Generated Schema

Inference only sees your sample. Add \`enum\` for fixed sets of values, \`minimum\` and \`maximum\` for numbers, \`maxLength\` for strings stored in limited columns, and \`additionalProperties: false\` to catch typos. Generate a starting schema with the [JSON Schema generator](/tools/json-schema-generator), and read [What is JSON Schema](/kb/what-is-json-schema) for the core keywords.
    `
  },
  {
    filename: 'synthetic-json-mock-generation.mdx',
    frontmatter: {
      title: 'Generating Realistic Synthetic Mock JSON Datasets',
      metaTitle: 'Synthetic JSON Mock Data — Zero-PII Test Fixture Guide',
      description: 'Generate realistic synthetic JSON for API tests, UI mockups, and benchmarks: UUIDs, ISO 8601 dates, and relational IDs with zero real PII. Code included.',
      category: 'Code & Schema',
      tags: ['json-mock-generator', 'mock', 'synthetic-data', 'testing', 'api'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-mock-generator'
    },
    markdown: `
# Generating Realistic Synthetic Mock JSON Datasets

Real-world API testing and frontend prototyping require realistic mock datasets without exposing sensitive Personally Identifiable Information (PII).

## 1. Pre-Configured Templates

- **User Accounts:** Realistic first/last names, company emails, avatars, UUIDs, phone numbers.
- **E-Commerce Orders:** Product catalogs, SKU identifiers, currency prices, shipping addresses.
- **Server Logs:** HTTP status codes, latency timings, user agent strings, client IP addresses.

\`\`\`json
[
  {
    "id": "usr_9912",
    "fullName": "Sarah Connor",
    "email": "sarah.connor@cyberdyne.org",
    "role": "Security Engineer",
    "isActive": true
  }
]
\`\`\`

## 2. Why Synthetic Data Instead of Production Copies

Copying production data into test environments spreads personal data to places with weaker access controls, which is a risk under privacy laws such as GDPR. Synthetic records have the same shape and realistic values but describe no real person, so they can be shared in fixtures, screenshots, demos and bug reports.

## 3. Making Mock Data Realistic

| Property | Why it matters |
| :--- | :--- |
| Correct formats | UUIDs, ISO 8601 dates and valid email syntax exercise the same parsing code as real data |
| Realistic ranges | Prices, ages and counts inside believable limits catch layout and overflow bugs |
| Optional and null values | Some records should lack optional fields, so UI and code handle missing data |
| Edge-case strings | Long names, accented characters and emoji reveal truncation and encoding bugs |
| Consistent relations | An order's userId should match a generated user |

## 4. Reproducible Datasets

Tests that use random data should still be repeatable. Generate a dataset once and commit it as a fixture, or use a seeded generator so the same seed produces the same records on every run. Unseeded random data in tests makes failures hard to reproduce.

## 5. Using Mock Data in Development

- **Frontend prototypes:** load a fixture file instead of calling an API that does not exist yet.
- **API mocking:** return generated JSON from a mock server or a request interceptor such as MSW.
- **Load tests:** generate thousands of records to measure rendering and parsing performance.
- **Database seeding:** convert generated JSON into INSERT statements with [JSON to SQL](/tools/json-to-sql).

## 6. Schema-First Generation

The most accurate mocks come from the same schema your code validates against. Generate a schema from a real sample with the [JSON Schema generator](/tools/json-schema-generator), then produce data that matches it. Create datasets in the [mock data generator](/tools/json-mock-generator), and read the [mock data guide](/kb/json-mock-generator-guide) for templates and options.
    `
  },
  {
    filename: 'jsonpath-syntax-and-evaluator-engine.mdx',
    frontmatter: {
      title: 'JSONPath Query Syntax & Real-Time Evaluator Guide',
      metaTitle: 'JSONPath Syntax Reference (RFC 9535) — Filters & Slices',
      description: 'JSONPath per RFC 9535: root $, recursive descent, wildcards, array slices, and filter expressions, with copy-paste queries and a live evaluator.',
      category: 'Query & Inspection',
      tags: ['jsonpath', 'query', 'filter', 'evaluator', 'rfc9535'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'jsonpath'
    },
    markdown: `
# JSONPath Query Syntax & Real-Time Evaluator Guide

JSONPath is an expression language for querying, filtering, and extracting nodes from JSON structures, codified under **IETF RFC 9535**.

## 1. Core Operators Syntax

| Operator | Syntax | Description |
| :--- | :--- | :--- |
| Root object | \`$\` | The root context object or array |
| Child operator | \`.\` or \`[]\` | Access named property or array index |
| Recursive descent | \`..\` | Search across all nested depths |
| Wildcard | \`*\` | Matches all elements or properties |
| Array slice | \`[start:end:step]\` | Subarray slicing |
| Filter expression | \`[?(@.price < 20)]\` | Predicate filtering on current node |

## 2. Real-World Query Examples

\`\`\`javascript
// Extract all author names across any depth
$.store.book[*].author

// Filter all items where price is greater than 10
$..book[?(@.price > 10)]

// Retrieve the last two elements of an array
$.orders[-2:]
\`\`\`

## 3. Filter Syntax in RFC 9535

RFC 9535 writes filters as \`[?expression]\`, with \`@\` for the current node. The older form with parentheses, \`[?(@.price > 10)]\`, still works because parentheses may wrap any expression. Filters support:

- Comparisons: \`==\`, \`!=\`, \`>\`, \`>=\` and their less-than forms.
- Logic: \`&&\`, \`||\` and \`!\`.
- Existence tests: \`[?@.isbn]\` keeps nodes that have an isbn member.
- Functions: \`length()\`, \`count()\`, \`match()\`, \`search()\` and \`value()\`.

\`\`\`javascript
// Books with an ISBN that cost less than 10
$.store.book[?@.isbn && @.price < 10].title
// Titles that start with "The"
$.store.book[?search(@.title, '^The')].title
\`\`\`

## 4. Slices

Slices use \`[start:end:step]\`, with \`end\` excluded, like Python:

| Expression | Selects |
| :--- | :--- |
| \`$.list[0:3]\` | Items 0, 1 and 2 |
| \`$.list[-2:]\` | The last two items |
| \`$.list[::2]\` | Every second item |
| \`$.list[::-1]\` | All items in reverse order |

## 5. Results Are Always a List

A JSONPath query returns a nodelist: every matching value, in document order. A path that matches one value returns a list of one, and a path that matches nothing returns an empty list, not an error. Code that expects a single value should check the list length.

## 6. Implementation Differences

Libraries written before RFC 9535 (2024) disagree on edge cases such as filter syntax, script expressions and duplicate handling. Some old libraries evaluated filter expressions as JavaScript, which is unsafe with untrusted queries. Prefer a library that implements RFC 9535.

Test queries against your own data in the [JSONPath tester](/tools/jsonpath), and read [What is JSONPath](/kb/what-is-jsonpath) for more examples.
    `
  },
  {
    filename: 'json-tree-viewer-virtualization.mdx',
    frontmatter: {
      title: 'JSON Tree Viewer Architecture & DOM Virtualization',
      metaTitle: 'JSON Tree Viewer Virtualization — Render Huge Payloads',
      description: 'How to render multi-megabyte JSON as a collapsible tree: DOM virtualization, lazy node expansion, depth limits, and search that keep the UI responsive.',
      category: 'Query & Inspection',
      tags: ['json-tree-viewer', 'viewer', 'tree', 'virtualization', 'dom'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'viewer'
    },
    markdown: `
# JSON Tree Viewer Architecture & DOM Virtualization

Visualizing deeply nested JSON payloads requires an intuitive, collapsible tree diagram capable of rendering thousands of nodes without browser lag.

## 1. Hierarchical Node Classification
Every node in the tree is labeled by its structural data type:
- \`Object\`: Collapsible container displaying total key count (e.g. \`object [5 keys]\`).
- \`Array\`: Collapsible list displaying element count (e.g. \`array [100 items]\`).
- \`Primitives\`: Color-coded string, number, boolean, and null badges.

## 2. Real-Time Tree Search & Filtering
The search engine traverses node keys and primitive values, automatically expanding parent paths containing query matches while dimming non-matching siblings.

## 3. How DOM Virtualization Works

A large JSON file can contain hundreds of thousands of nodes. Creating a DOM element for each one makes the page slow to render and scroll. A virtualized tree instead:

1. Flattens the expanded part of the tree into a list of visible rows.
2. Renders only the rows inside the viewport, plus a small buffer above and below.
3. Uses a spacer element with the full list height so the scrollbar stays accurate.
4. Reuses row elements as the user scrolls.

The number of DOM elements then stays roughly constant whatever the file size.

## 4. Lazy Expansion and Depth Limits

Children are only turned into rows when their parent is expanded. Opening the tree with only the first one or two levels expanded keeps the first render fast. "Expand all" on a very large document is the most expensive action, so a viewer may cap it or expand level by level.

## 5. Showing Paths

Each node has a path from the root, such as \`$.orders[3].items[0].sku\`. Showing and copying this path makes the viewer useful for writing code and queries: the same path works in the [JSONPath tester](/tools/jsonpath) and maps directly to property access in JavaScript.

## 6. Keyboard and Accessibility

A tree viewer should work without a mouse. The WAI-ARIA tree pattern uses \`role="tree"\` and \`role="treeitem"\`, with \`aria-expanded\` on nodes that have children. Arrow keys move between nodes, Right expands, Left collapses, and Home and End jump to the first and last visible node.

## 7. When to Use a Tree vs Formatted Text

| Task | Better view |
| :--- | :--- |
| Exploring an unfamiliar API response | Tree |
| Finding one value deep in the structure | Tree with search |
| Copying or editing the raw JSON | Formatted text |
| Spotting syntax errors | Formatted text with line numbers |

Explore your own data in the [JSON tree viewer](/tools/json-tree-viewer), or switch to the [JSON formatter](/tools/json-formatter) for text editing.
    `
  },
  {
    filename: 'parsing-large-json-web-workers.mdx',
    frontmatter: {
      title: 'Parsing 100MB+ JSON Payloads with Web Workers',
      metaTitle: 'Parse 100MB+ JSON with Web Workers — No UI Freezes',
      description: 'Offload JSON.parse and streaming tokenization to a Web Worker so 100MB+ payloads never block the main thread. postMessage patterns and copy-paste code.',
      category: 'Performance Notes',
      tags: ['web-workers', 'performance', 'parsing', 'javascript'],
      author: 'JSON2X',
      date: '2026-08-16',
      updated: '2026-12-11',
      primaryTool: 'json-formatter'
    },
    markdown: `
# Parsing 100MB+ JSON Payloads with Web Workers

Parsing massive JSON files directly on the main thread causes UI freezing, dropped frames, and poor Core Web Vitals (Interaction to Next Paint - INP).

## 1. Web Worker Thread Offloading

By delegating \`JSON.parse()\` and AST serialization to a dedicated background Worker, the main-thread event loop remains completely responsive.

\`\`\`javascript
// worker-formatter.js
self.onmessage = function (e) {
  try {
    const parsed = JSON.parse(e.data);
    const formatted = JSON.stringify(parsed, null, 2);
    self.postMessage({ status: 'success', result: formatted });
  } catch (err) {
    self.postMessage({ status: 'error', message: err.message });
  }
};
\`\`\`

## 2. Calling the Worker from the Page

\`\`\`javascript
const worker = new Worker('/worker-formatter.js');
worker.onmessage = (e) => {
  if (e.data.status === 'success') {
    output.textContent = e.data.result;
  } else {
    showError(e.data.message);
  }
};
worker.postMessage(rawText);
\`\`\`

The page stays responsive while the worker parses, so you can show a progress indicator and let the user cancel with \`worker.terminate()\`.

## 3. The Cost of postMessage

Data sent between threads is copied with the structured clone algorithm. Sending a large string is relatively cheap, but sending a large parsed object back to the main thread means copying the whole object graph, which can block the main thread again. Good patterns:

- Send text in and text out, as in the example above, when the result is for display.
- Send back only a summary or a slice of the data the UI needs.
- For binary data, transfer an \`ArrayBuffer\` instead of copying it, by listing it in the transfer argument of \`postMessage\`.

## 4. Memory Limits

A parsed JSON value usually takes several times more memory than its text, because every object, string and number becomes a separate JavaScript value. A 100 MB file can need many hundreds of megabytes while parsing, and browser tabs have memory limits, especially on mobile devices. For files that are too large to hold in memory, use a streaming parser that processes the input in chunks and emits values one by one, keeping only what you need.

## 5. Measuring the Improvement

Long tasks over 50 ms on the main thread hurt Interaction to Next Paint (INP). Record a trace in the browser's Performance panel with and without the worker: parsing on the main thread shows as one long task, while with the worker the main thread only handles small message events.

The [JSON formatter](/tools/json-formatter) and [JSON validator](/tools/json-validator) use this approach for large inputs. See [JSON parsing](/kb/json-parsing) for parsing basics.
    `
  }
];

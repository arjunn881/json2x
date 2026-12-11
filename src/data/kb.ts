export interface KbFAQ {
  q: string;
  a: string;
}

export interface KbTopic {
  slug: string;
  title: string;
  h1: string;
  category: string;
  metaDesc: string;
  primaryTool: string;
  keywords: string;
  content: string;
  codeExample?: string;
  faqs?: KbFAQ[];
  answer?: string; // AEO: concise 1-2 sentence direct answer for snippet/AI extraction
  /** ISO date the article text last changed (schema dateModified, sitemap lastmod). */
  dateModified?: string;
}

export const KB_TOPICS: KbTopic[] = [
  {
    slug: 'json-errors',
    title: 'Fix JSON Syntax Errors — Every Parse Error & Its Fix',
    h1: 'Complete JSON Syntax Error Reference',
    category: 'Troubleshooting',
    metaDesc: 'Fix "Unexpected token", "Unexpected end of JSON input", trailing commas, and unclosed quotes. Each JSON parse error with its cause and a copy-paste fix.',
    primaryTool: 'json-validator',
    keywords: 'json errors, fix json syntax error, unexpected token json, trailing comma json',
    answer: 'Almost every JSON parse error comes from one of eight faults: an HTML or empty response parsed as JSON, single quotes, unquoted keys, a trailing comma, a comment, an unescaped control character in a string, a non-JSON value such as undefined or NaN, or a document cut off before its closing bracket. The error message names the position; the table below maps each message to its fix.',
    content: `
      <h2>Diagnosing Common JSON Syntax Errors</h2>
      <p>JSON parse errors occur when text fails strict RFC 8259 syntax. JSON has far fewer rules than JavaScript, so text that looks fine to a developer, such as an object literal copied from source code, is often invalid JSON. Every parser stops at the first character it cannot accept and reports that position, which is why the same root cause produces different messages in Chrome, Firefox, Python or Go.</p>

      <h3>Error Messages Mapped to Their Cause</h3>
      <p>Find the message you are seeing, then jump to the fix. Wording varies by runtime and version; the cause does not.</p>
      <table>
        <thead><tr><th>Message (runtime)</th><th>Usual cause</th><th>Fix</th></tr></thead>
        <tbody>
          <tr><td><code>Unexpected token '&lt;', "&lt;!DOCTYPE "... is not valid JSON</code> (Chrome, Node.js)</td><td>An HTML page, usually a 404, 500 or login redirect, was parsed as JSON</td><td>Check <code>response.ok</code> and the <code>Content-Type</code> header before parsing</td></tr>
          <tr><td><code>Unexpected end of JSON input</code> (Chrome, Node.js, Go)</td><td>Empty string, empty response body, or a truncated document</td><td>Guard against empty bodies; find the unclosed <code>{</code> or <code>[</code></td></tr>
          <tr><td><code>Expected double-quoted property name</code> (Chrome, Node.js)</td><td>Trailing comma before <code>}</code>, or an unquoted or single-quoted key</td><td>Remove the last comma; wrap every key in double quotes</td></tr>
          <tr><td><code>Bad control character in string literal</code> (Chrome, Node.js)</td><td>A raw newline or tab inside a string</td><td>Escape it as <code>\\n</code> or <code>\\t</code>, or build the JSON with <code>JSON.stringify</code></td></tr>
          <tr><td><code>JSON.parse: unexpected character at line 1 column 1</code> (Firefox)</td><td>Same as the HTML case above, or a byte order mark</td><td>Inspect the raw response body; strip a leading BOM</td></tr>
          <tr><td><code>JSON Parse error: Unrecognized token '&lt;'</code> (Safari)</td><td>HTML or another non-JSON body</td><td>Same as the HTML case</td></tr>
          <tr><td><code>Expecting value: line 1 column 1 (char 0)</code> (Python)</td><td>Empty input or a non-JSON body</td><td>Print <code>repr(text[:200])</code> before calling <code>json.loads</code></td></tr>
          <tr><td><code>Expecting property name enclosed in double quotes</code> (Python)</td><td>Single-quoted keys or a trailing comma</td><td>Quote keys with <code>"</code>; for Python dict text use <code>ast.literal_eval</code>, not <code>json.loads</code></td></tr>
          <tr><td><code>Extra data: line N column M</code> (Python)</td><td>Two JSON documents back to back, such as JSON Lines</td><td>Parse line by line, or wrap the values in an array</td></tr>
          <tr><td><code>invalid character '&lt;' looking for beginning of value</code> (Go)</td><td>HTML or plain text where JSON was expected</td><td>Check the status code before <code>json.Unmarshal</code></td></tr>
        </tbody>
      </table>

      <h3>The Eight Root Causes</h3>
      <ol>
        <li><strong>A non-JSON response:</strong> the server returned an error page, a redirect to a login form, or plain text. The parser fails on the very first character, position 0. See <a href="/kb/json-unexpected-token">Unexpected token in JSON</a>.</li>
        <li><strong>Empty or truncated input:</strong> a 204 No Content response, an empty file, or a stream cut off mid-document. See <a href="/kb/json-unexpected-end-of-input">Unexpected end of JSON input</a>.</li>
        <li><strong>Single quotes:</strong> JSON strings, keys included, must use double quotes.</li>
        <li><strong>Unquoted keys:</strong> <code>{name: "Alice"}</code> is a valid JavaScript object literal but invalid JSON.</li>
        <li><strong>Trailing commas:</strong> a comma after the last array item or object member is rejected.</li>
        <li><strong>Comments:</strong> neither <code>//</code> nor <code>/* */</code> exist in JSON. Config formats that allow them are JSONC or JSON5, not JSON.</li>
        <li><strong>Unescaped characters in strings:</strong> raw newlines, tabs and other control characters below U+0020 must be escaped, as must <code>"</code> and <code>\\</code>. See <a href="/kb/json-escaping">JSON escaping</a>.</li>
        <li><strong>Values JSON does not have:</strong> <code>undefined</code>, <code>NaN</code>, <code>Infinity</code>, dates, and functions. Use <code>null</code>, a number, or an ISO 8601 string instead.</li>
      </ol>

      <h3>A Debugging Routine That Always Works</h3>
      <ol>
        <li>Log the raw text, not the parsed value: the first 200 characters usually reveal an HTML page or an empty body immediately.</li>
        <li>Check the HTTP status and the <code>Content-Type</code> header. JSON APIs answer with <code>application/json</code>.</li>
        <li>Paste the text into the <a href="/tools/json-validator">JSON Validator</a>. It reports the exact line and column of the first fault, which is more precise than the character offset most runtimes print.</li>
        <li>Fix the first error, then validate again: a single missing quote can produce a cascade of later errors that disappear once it is fixed.</li>
        <li>If you generate JSON yourself, stop concatenating strings and use the language serializer (<code>JSON.stringify</code>, <code>json.dumps</code>, <code>json.Marshal</code>), which cannot produce invalid syntax.</li>
      </ol>

      <h3>Preventing Parse Errors in Production</h3>
      <p>Wrap every parse of external input in error handling, and treat a parse failure as a data problem to log with context rather than a crash. Validate structure as well as syntax: a payload can be valid JSON and still miss required fields, which a <a href="/tools/json-schema-generator">JSON Schema</a> or a <a href="/tools/json-to-zod">Zod schema</a> catches at the boundary. For configuration files, run a JSON lint step in CI so a stray comma never reaches a deploy.</p>
    `,
    codeExample: `// Invalid JSON
{
  'name': 'Alice',
  "roles": ["admin",],
}

// Valid JSON
{
  "name": "Alice",
  "roles": ["admin"]
}`,
    faqs: [
      { q: 'Why does JSON throw an unexpected token error?', a: 'Unexpected token errors happen when a JSON parser finds single quotes, unquoted keys, or invalid characters not allowed by RFC 8259.' },
      { q: 'Can I use trailing commas in JSON?', a: 'No. Unlike JavaScript object literals, strict JSON forbids trailing commas.' },
      { q: 'Why does the same JSON error read differently in Chrome, Firefox and Python?', a: 'Each parser words its errors differently and reports position differently: V8 prints a character offset, Firefox and Python print a line and column. The underlying fault, such as a trailing comma or an HTML body, is the same.' },
      { q: 'Is a JSON file with comments invalid?', a: 'Yes for standard JSON parsers. Comments are allowed only in variants such as JSONC (used by VS Code settings) and JSON5, which need their own parsers.' }
    ]
  },
  {
    slug: 'json-tutorials',
    title: 'JSON Tutorials — Parse, Convert & Validate with Code',
    h1: 'Mastering JSON Data Workflows & Pipelines',
    category: 'Tutorials',
    metaDesc: 'Step-by-step JSON tutorials with copy-paste code: parse API responses, convert JSON to CSV or SQL, generate TypeScript types, and validate payloads.',
    primaryTool: 'json-formatter',
    keywords: 'json tutorials, learn json, json step-by-step guide, backend json pipeline',
    answer: 'A practical JSON learning path goes in five steps: learn the syntax and six data types, parse and serialise safely in your language, validate structure with JSON Schema, convert to and from CSV, YAML and SQL, and generate types from real payloads.',
    dateModified: '2026-12-11',
    content: `
      <h2>Comprehensive JSON Development Tutorials</h2>
      <p>Modern web engineering relies heavily on JSON for data interchange. This tutorial series walks through building robust API payloads, managing data schemas, and converting formats seamlessly.</p>
      <h3>Core Learning Objectives:</h3>
      <ul>
        <li>Building valid JSON paylaods for REST and GraphQL endpoints.</li>
        <li>Converting JSON arrays to downloadable CSV spreadsheets for analytics.</li>
        <li>Generating TypeScript interfaces and Zod schemas directly from sample JSON.</li>
      </ul>
<h2>Step 1: Learn the Syntax</h2>
<p>JSON has six value types (string, number, boolean, null, object and array) and a handful of strict rules: double-quoted strings and keys, no trailing commas, no comments. Start with <a href="/kb/what-is-json">What is JSON?</a>, then <a href="/kb/json-objects">objects</a>, <a href="/kb/json-arrays">arrays</a> and <a href="/kb/json-keywords">the true, false and null literals</a>.</p>

<h2>Step 2: Parse and Serialise Safely</h2>
<p>Every language turns JSON text into native data and back. The safe pattern is the same everywhere: check the response status, parse inside error handling, and never build JSON by concatenating strings.</p>
<pre><code>async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  try {
    return await res.json();
  } catch (err) {
    throw new Error('Response was not valid JSON: ' + err.message);
  }
}</code></pre>
<p>Language guides: <a href="/kb/json-in-javascript">JavaScript</a>, <a href="/kb/json-in-python">Python</a>, <a href="/kb/json-in-java">Java</a>, <a href="/kb/json-in-csharp">C#</a>, <a href="/kb/json-in-go">Go</a>, <a href="/kb/json-in-rust">Rust</a> and <a href="/kb/json-in-php">PHP</a>.</p>

<h2>Step 3: Debug Errors</h2>
<p>Most failures are one of a few causes: an HTML error page parsed as JSON, an empty body, or a syntax slip such as a trailing comma. The <a href="/kb/json-errors">JSON syntax error reference</a> maps each error message to its fix, and the <a href="/tools/json-validator">JSON validator</a> points to the exact line and column.</p>

<h2>Step 4: Validate Structure</h2>
<p>Valid syntax does not mean correct data. Describe the expected shape with a JSON Schema and validate every payload at your API boundary. Read <a href="/kb/json-validation">syntax vs schema validation</a>, then generate a starting schema with the <a href="/tools/json-schema-generator">JSON Schema generator</a>.</p>

<h2>Step 5: Convert Between Formats</h2>
<table>
  <thead><tr><th>Task</th><th>Guide</th><th>Tool</th></tr></thead>
  <tbody>
    <tr><td>Spreadsheet export</td><td><a href="/kb/json-to-csv-guide">JSON to CSV</a></td><td><a href="/tools/json-to-csv">Converter</a></td></tr>
    <tr><td>Spreadsheet import</td><td><a href="/kb/csv-to-json-guide">CSV to JSON</a></td><td><a href="/tools/csv-to-json">Converter</a></td></tr>
    <tr><td>Kubernetes and CI config</td><td><a href="/kb/json-to-yaml-guide">JSON to YAML</a></td><td><a href="/tools/json-to-yaml">Converter</a></td></tr>
    <tr><td>Relational database</td><td><a href="/kb/json-to-sql-guide">JSON to SQL</a></td><td><a href="/tools/json-to-sql">Generator</a></td></tr>
  </tbody>
</table>

<h2>Step 6: Generate Types from Payloads</h2>
<p>Instead of writing models by hand, generate them from a real response: TypeScript interfaces with the <a href="/tools/typescript-generator">TypeScript generator</a>, runtime validators with <a href="/tools/json-to-zod">JSON to Zod</a>, or Go, Rust and Python models with <a href="/tools/json-to-code">JSON to code</a>. See <a href="/kb/json-to-code-guide">the code generation guide</a>.</p>

<h2>Practice Data</h2>
<p>Copy realistic payloads from <a href="/kb/json-examples">JSON examples</a>, or generate as many records as you need with the <a href="/tools/json-mock-generator">mock data generator</a>.</p>
    `,
    codeExample: `// Fetching and Parsing JSON in Modern JavaScript
async function fetchPayload(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Network error');
  const data = await response.json();
  return data;
}`,
    faqs: [
      { q: 'What is the best way to parse JSON safely?', a: 'Always wrap JSON.parse() calls in try/catch blocks or use client-side worker validation tools.' },
      { q: 'How do I convert JSON to TypeScript interfaces?', a: 'Use our free online JSON to TypeScript generator tool to automatically synthesize types.' },
      { q: 'How long does it take to learn JSON?', a: 'The syntax can be learned in under an hour. Working confidently with parsing, validation and conversion in real projects takes a few days of practice.' }
    ]
  },
  {
    slug: 'json-examples',
    title: 'JSON Examples — Copy-Paste Sample Payloads for Testing',
    h1: 'Real-World JSON Code Examples & Structures',
    category: 'Examples',
    metaDesc: 'Copy-paste valid JSON examples: user objects, product lists, nested arrays, config files, and REST API responses. Every sample is RFC 8259 compliant.',
    primaryTool: 'json-formatter',
    keywords: 'json examples, json sample payloads, valid json snippet, api payload example',
    answer: 'Useful JSON examples cover the common shapes: a flat object, a nested object, an array of objects, a paginated API response, an error response, a configuration file and GeoJSON. Each example below is valid RFC 8259 JSON you can copy directly.',
    dateModified: '2026-12-11',
    content: `
      <h2>Ready-to-Use JSON Examples</h2>
      <p>Need sample data to test your application or API mock server? Below are copy-paste JSON structures representing common enterprise entities.</p>
      <h3>Sample Payload Categories:</h3>
      <ul>
        <li><strong>User Profile Object:</strong> Nested properties, contact details, and role arrays.</li>
        <li><strong>E-Commerce Order Catalog:</strong> Complex arrays of objects with pricing and inventory metadata.</li>
        <li><strong>GeoJSON Coordinates:</strong> Standardized geographic feature collections.</li>
      </ul>
<h2>User Profile (Nested Object)</h2>
<pre><code>{
  "id": 1024,
  "username": "ana.silva",
  "email": "ana@example.com",
  "isVerified": true,
  "roles": ["admin", "editor"],
  "profile": {
    "displayName": "Ana Silva",
    "avatarUrl": "https://example.com/avatars/1024.png",
    "bio": null
  },
  "createdAt": "2026-03-15T09:30:00Z"
}</code></pre>

<h2>E-Commerce Order (Array of Objects)</h2>
<pre><code>{
  "orderId": "ORD-2026-00042",
  "currency": "USD",
  "items": [
    { "sku": "KB-101", "name": "Mechanical Keyboard", "qty": 1, "unitPriceCents": 8999 },
    { "sku": "MS-220", "name": "Wireless Mouse", "qty": 2, "unitPriceCents": 2499 }
  ],
  "totalCents": 13997,
  "shipping": { "method": "express", "address": { "city": "Austin", "country": "US" } }
}</code></pre>
<p>Prices are integer cents to avoid floating-point rounding, a common convention for money in JSON.</p>

<h2>Paginated API Response</h2>
<pre><code>{
  "data": [
    { "id": 1, "title": "First post" },
    { "id": 2, "title": "Second post" }
  ],
  "meta": { "page": 1, "perPage": 2, "total": 57 },
  "links": { "next": "/api/posts?page=2", "prev": null }
}</code></pre>

<h2>Error Response (RFC 9457 Problem Details)</h2>
<pre><code>{
  "type": "https://example.com/problems/validation",
  "title": "Your request is not valid.",
  "status": 422,
  "detail": "2 fields failed validation.",
  "errors": [
    { "field": "email", "message": "must be a valid email" },
    { "field": "age", "message": "must be at least 18" }
  ]
}</code></pre>

<h2>Configuration File</h2>
<pre><code>{
  "name": "my-app",
  "version": "1.4.0",
  "private": true,
  "scripts": { "build": "astro build", "test": "vitest" },
  "engines": { "node": "&gt;=20" }
}</code></pre>

<h2>GeoJSON Feature (RFC 7946)</h2>
<pre><code>{
  "type": "Feature",
  "geometry": { "type": "Point", "coordinates": [-9.1393, 38.7223] },
  "properties": { "name": "Lisbon" }
}</code></pre>
<p>GeoJSON orders coordinates as longitude, latitude, which is the reverse of how most people say them.</p>

<h2>Edge Cases Worth Testing</h2>
<pre><code>{
  "emptyObject": {},
  "emptyArray": [],
  "unicode": "Zürich, 東京, 😀",
  "escaped": "line one\\nline \\"two\\"",
  "bigId": "9007199254740993",
  "scientific": 6.022e23,
  "negativeZero": -0
}</code></pre>
<p>Need many records rather than one? The <a href="/tools/json-mock-generator">JSON mock data generator</a> creates realistic users, orders and events in bulk. Validate any example with the <a href="/tools/json-validator">JSON validator</a>.</p>
    `,
    codeExample: `{
  "id": "usr_9921",
  "name": "Jane Doe",
  "email": "jane@example.com",
  "isVerified": true,
  "metadata": {
    "loginCount": 42,
    "lastIp": "192.168.1.1"
  }
}`,
    faqs: [
      { q: 'Can I copy these JSON examples for API mock servers?', a: 'Yes, all examples are 100% valid RFC 8259 JSON ready for Postman or mock API servers.' },
      { q: 'How do I validate these sample payloads?', a: 'Paste any JSON sample into our JSON Validator tool for instant feedback.' },
      { q: 'What is a simple example of JSON?', a: '{"name": "Ana", "age": 30, "isActive": true} is a complete JSON document: an object with a string, a number and a boolean.' },
      { q: 'How should money be represented in JSON?', a: 'As integer minor units (8999 for $89.99) or as a decimal string ("89.99"), never as a floating-point number.' }
    ]
  },
  {
    slug: 'json-keywords',
    title: 'JSON Literals — true, false, null & Reserved Syntax Rules',
    h1: 'Understanding JSON Keywords & Literals',
    category: 'Reference',
    metaDesc: 'Which literals are valid JSON under RFC 8259: true, false, null, numbers, and strings. Why undefined, NaN, and comments break parsers, with fixes.',
    primaryTool: 'json-validator',
    keywords: 'json keywords, json literals, json true false null, json syntax reference',
    answer: 'JSON has exactly three literal names: true, false and null. They must be lowercase. JSON has no keywords for undefined, NaN, Infinity, dates or comments, so values like True, None, undefined or NaN make a document invalid.',
    dateModified: '2026-12-11',
    content: `
      <h2>JSON Literal Values & Keywords</h2>
      <p>Unlike full programming languages, JSON defines only three keyword literals: <code>true</code>, <code>false</code>, and <code>null</code>. All three must be strictly lowercase.</p>
      <h3>Literal Specifications:</h3>
      <ul>
        <li><code>true</code> / <code>false</code>: Boolean primitives. Keywords like <code>True</code> or <code>FALSE</code> trigger syntax errors.</li>
        <li><code>null</code>: Represents empty or non-existent values. <code>None</code> or <code>undefined</code> are invalid in JSON.</li>
      </ul>
<h2>What Each Literal Means</h2>
<table>
  <thead><tr><th>Literal</th><th>Meaning</th><th>JavaScript</th><th>Python</th><th>Java / C#</th></tr></thead>
  <tbody>
    <tr><td><code>true</code></td><td>Boolean true</td><td><code>true</code></td><td><code>True</code></td><td><code>true</code></td></tr>
    <tr><td><code>false</code></td><td>Boolean false</td><td><code>false</code></td><td><code>False</code></td><td><code>false</code></td></tr>
    <tr><td><code>null</code></td><td>Explicitly no value</td><td><code>null</code></td><td><code>None</code></td><td><code>null</code></td></tr>
  </tbody>
</table>
<p>Each language's serializer translates these automatically, which is why Python code says <code>None</code> but the JSON it writes says <code>null</code>.</p>

<h2>Values That Are Not JSON</h2>
<table>
  <thead><tr><th>Value</th><th>What happens</th><th>What to send instead</th></tr></thead>
  <tbody>
    <tr><td><code>undefined</code></td><td><code>JSON.stringify</code> drops the key from objects and writes <code>null</code> in arrays</td><td>Omit the key, or use <code>null</code></td></tr>
    <tr><td><code>NaN</code>, <code>Infinity</code></td><td>JavaScript writes <code>null</code>; Python writes <code>NaN</code>, which is invalid JSON</td><td><code>null</code> or a string such as <code>"NaN"</code></td></tr>
    <tr><td><code>True</code>, <code>FALSE</code>, <code>Null</code></td><td>Syntax error</td><td>Lowercase literals</td></tr>
    <tr><td><code>None</code>, <code>nil</code></td><td>Syntax error</td><td><code>null</code></td></tr>
    <tr><td>Dates</td><td>No date type</td><td>ISO 8601 string, <code>"2026-12-11T09:30:00Z"</code></td></tr>
  </tbody>
</table>
<p>Python's <code>json.dumps</code> writes <code>NaN</code> and <code>Infinity</code> by default. Pass <code>allow_nan=False</code> to raise an error instead of producing JSON other parsers will reject.</p>

<h2>null vs a Missing Key</h2>
<p>These two documents can mean different things:</p>
<pre><code>{"name": "Ana", "phone": null}   // phone is known to be empty
{"name": "Ana"}                   // phone was not sent</code></pre>
<p>In a PATCH request, <code>"phone": null</code> often means "clear the phone number", while leaving the key out means "do not change it". Document which convention your API uses, and use <code>required</code> plus <code>"type": ["string", "null"]</code> in a JSON Schema to express it.</p>

<h2>Booleans as Strings</h2>
<p><code>"true"</code> in quotes is a string, not a boolean, and <code>"false"</code> is truthy in JavaScript. CSV imports and form posts often produce string booleans; convert them before serialising. The <a href="/tools/json-validator">JSON validator</a> flags invalid literals with the exact position, and the <a href="/kb/what-is-json">What is JSON?</a> guide covers all six data types.</p>

<h2>Reserved Words Are Fine as Keys</h2>
<p>Keys are always quoted strings, so <code>{"class": 1, "null": 2, "true": 3}</code> is valid JSON. Some generated code needs to rename such keys (for example <code>class</code> in Java or <code>type</code> in Rust), which code generators handle with annotations.</p>
    `,
    codeExample: `{
  "isActive": true,
  "isDeleted": false,
  "deletedAt": null
}`,
    faqs: [
      { q: 'Is undefined allowed in JSON?', a: 'No, undefined is not a valid JSON primitive. Use null instead.' },
      { q: 'Are boolean values in JSON case sensitive?', a: 'Yes, boolean literals must strictly be lowercase true or false.' },
      { q: 'Why does Python write NaN into JSON?', a: 'json.dumps allows NaN and Infinity by default for compatibility with JavaScript, even though they are not valid JSON. Pass allow_nan=False to reject them.' },
      { q: 'Is "true" in quotes a boolean in JSON?', a: 'No. Quoted, it is a string. Only the bare lowercase literal true is a boolean.' }
    ]
  },
  {
    slug: 'json-arrays',
    title: 'JSON Arrays — Syntax, Nesting & Array of Objects Code',
    h1: 'Working with JSON Arrays',
    category: 'Structures',
    metaDesc: 'JSON array syntax explained: arrays of objects, nested and multidimensional arrays, looping in JavaScript and Python, and exporting arrays to CSV.',
    primaryTool: 'json-to-csv',
    keywords: 'json array, array of objects json, nested json array, json to csv array',
    answer: 'A JSON array is an ordered list of values in square brackets, separated by commas: ["a", 1, true, null]. Values can be any JSON type, including objects and other arrays. Order is significant, the first index is 0, and trailing commas are not allowed.',
    dateModified: '2026-12-11',
    content: `
      <h2>Deep Dive into JSON Arrays</h2>
      <p>A JSON array is an ordered list of values enclosed in square brackets (<code>[ ]</code>). Elements in an array can be any valid JSON data type, including nested arrays or objects.</p>
      <h3>Array Best Practices:</h3>
      <ul>
        <li>Maintain uniform object schemas inside arrays for smooth CSV export.</li>
        <li>Avoid trailing commas after the final array element.</li>
      </ul>
<h2>Valid and Invalid Arrays</h2>
<table>
  <thead><tr><th>Text</th><th>Valid?</th><th>Note</th></tr></thead>
  <tbody>
    <tr><td><code>[]</code></td><td>Yes</td><td>Empty array</td></tr>
    <tr><td><code>[1, 2, 3]</code></td><td>Yes</td><td>Array of numbers</td></tr>
    <tr><td><code>["a", 1, true, null, {"k": "v"}]</code></td><td>Yes</td><td>Mixed types are legal</td></tr>
    <tr><td><code>[[1, 2], [3, 4]]</code></td><td>Yes</td><td>Nested arrays (a matrix)</td></tr>
    <tr><td><code>[1, 2, 3,]</code></td><td>No</td><td>Trailing comma</td></tr>
    <tr><td><code>[1,,3]</code></td><td>No</td><td>Empty element; JSON has no holes</td></tr>
    <tr><td><code>['a', 'b']</code></td><td>No</td><td>Single quotes</td></tr>
  </tbody>
</table>

<h2>Arrays of Objects: the Most Common Shape</h2>
<pre><code>[
  { "id": 1, "name": "Ana", "role": "admin" },
  { "id": 2, "name": "Ben", "role": "editor" }
]</code></pre>
<p>This is how APIs return lists and how tables are represented in JSON. Keep every object the same shape: the same keys with the same types. Uniform arrays convert cleanly to CSV, map to one database table and produce one clean type in the <a href="/tools/typescript-generator">TypeScript generator</a>.</p>

<h2>Working with Arrays in Code</h2>
<pre><code>// JavaScript
const users = JSON.parse(text);
const admins = users.filter(u =&gt; u.role === 'admin');
const names = users.map(u =&gt; u.name);

# Python
users = json.loads(text)
admins = [u for u in users if u["role"] == "admin"]</code></pre>
<p>To query arrays without code, a <a href="/kb/jsonpath">JSONPath</a> filter such as <code>$[?@.role == 'admin'].name</code> does the same thing.</p>

<h2>Top-Level Arrays</h2>
<p>Since RFC 7159, any JSON value can be the top level of a document, so <code>[1, 2, 3]</code> is a complete JSON document. Some API designers still wrap lists in an object, <code>{"data": [...]}</code>, so they can add pagination metadata later without breaking clients. That is a design choice, not a syntax rule.</p>

<h2>Validating Arrays with JSON Schema</h2>
<pre><code>{
  "type": "array",
  "items": { "type": "object", "required": ["id", "name"] },
  "minItems": 1,
  "uniqueItems": true
}</code></pre>
<p><code>items</code> applies a schema to every element, and <code>minItems</code>, <code>maxItems</code> and <code>uniqueItems</code> constrain the list. Generate a starting schema with the <a href="/tools/json-schema-generator">JSON Schema generator</a>.</p>

<h2>Arrays to CSV</h2>
<p>An array of flat objects becomes a CSV table with one row per element. Nested arrays need a choice: join them into one cell or expand them into extra rows. The <a href="/kb/json-to-csv-guide">JSON to CSV guide</a> explains both, and the <a href="/tools/json-to-csv">JSON to CSV converter</a> does it in your browser.</p>
    `,
    codeExample: `[
  { "id": 1, "product": "Widget A", "price": 19.99 },
  { "id": 2, "product": "Widget B", "price": 29.99 }
]`,
    faqs: [
      { q: 'Can a JSON array contain mixed data types?', a: 'Yes, JSON arrays can contain numbers, strings, objects, and nested arrays in a single list.' },
      { q: 'How do I convert a JSON array of objects to CSV?', a: 'Use our free JSON to CSV converter tool to flatten array objects into columns.' },
      { q: 'Can a JSON document be just an array?', a: 'Yes. Any JSON value, including an array, can be the top level of a document under RFC 8259.' },
      { q: 'Does order matter in a JSON array?', a: 'Yes. Arrays are ordered, unlike objects. Parsers must keep elements in the order they appear.' }
    ]
  },
  {
    slug: 'json-objects',
    title: 'JSON Objects — Key-Value Syntax, Nesting & Valid Keys',
    h1: 'Mastering JSON Objects',
    category: 'Structures',
    metaDesc: 'JSON object syntax explained: key-value pairs, valid key rules, nested objects, and defining object shapes with JSON Schema. Valid and invalid examples.',
    primaryTool: 'json-schema-generator',
    keywords: 'json object, json key value pair, nested json object, json structure',
    answer: 'A JSON object is an unordered set of name/value pairs inside curly braces. Every name must be a double-quoted string, names and values are separated by a colon, pairs are separated by commas, and values can be strings, numbers, booleans, null, arrays or other objects.',
    dateModified: '2026-12-11',
    content: `
      <h2>JSON Object Architecture</h2>
      <p>A JSON object is an unordered set of key-value pairs enclosed in curly braces (<code>{ }</code>). Every key must be a double-quoted string followed by a colon.</p>
<h2>Valid and Invalid Objects</h2>
<table>
  <thead><tr><th>Text</th><th>Valid?</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td><code>{"name": "Ana", "age": 30}</code></td><td>Yes</td><td>Quoted keys, comma-separated pairs</td></tr>
    <tr><td><code>{}</code></td><td>Yes</td><td>An empty object is allowed</td></tr>
    <tr><td><code>{name: "Ana"}</code></td><td>No</td><td>Keys must be double-quoted strings</td></tr>
    <tr><td><code>{'name': 'Ana'}</code></td><td>No</td><td>Single quotes are not allowed</td></tr>
    <tr><td><code>{"a": 1,}</code></td><td>No</td><td>Trailing comma</td></tr>
    <tr><td><code>{"1": "one"}</code></td><td>Yes</td><td>A numeric-looking key is fine if quoted</td></tr>
    <tr><td><code>{"": 0}</code></td><td>Yes</td><td>The empty string is a legal key</td></tr>
  </tbody>
</table>

<h2>Key Rules in Detail</h2>
<ul>
  <li><strong>Keys are strings,</strong> so they can contain spaces, dashes, dots and any Unicode text, as long as quotes and backslashes are escaped.</li>
  <li><strong>Duplicate keys:</strong> RFC 8259 says names SHOULD be unique but does not forbid duplicates. Most parsers, including <code>JSON.parse</code> and Python's <code>json</code>, silently keep the last value. Treat duplicates as a bug.</li>
  <li><strong>Order is not guaranteed.</strong> RFC 8259 defines objects as unordered. Many libraries preserve insertion order, but never rely on key order for meaning; use an array when order matters.</li>
  <li><strong>Case matters:</strong> <code>"Name"</code> and <code>"name"</code> are different keys.</li>
</ul>

<h2>Nesting Objects</h2>
<p>A value can itself be an object or an array, which is how JSON represents structured records:</p>
<pre><code>{
  "id": 7,
  "customer": { "name": "Ana", "email": "ana@example.com" },
  "items": [
    { "sku": "A-1", "qty": 2 },
    { "sku": "B-9", "qty": 1 }
  ]
}</code></pre>
<p>Read nested values with a path such as <code>order.customer.email</code>. For techniques to traverse and flatten deep structures, see <a href="/kb/nested-json">nested JSON</a>; for arrays, see <a href="/kb/json-arrays">JSON arrays</a>.</p>

<h2>Objects vs Arrays</h2>
<p>Use an <strong>object</strong> when each value has a name (a record with fields), and an <strong>array</strong> when you have an ordered list of similar items. A common modelling question is whether to key a collection by ID, <code>{"u1": {...}, "u2": {...}}</code>, or list it, <code>[{"id": "u1", ...}]</code>. Arrays are easier to validate with JSON Schema and to iterate in every language, so they are the safer default for API responses.</p>

<h2>Describing an Object's Shape</h2>
<p>To document which keys an object must have and what types their values take, write a JSON Schema with <code>properties</code>, <code>required</code> and <code>additionalProperties</code>. The <a href="/tools/json-schema-generator">JSON Schema generator</a> infers one from a sample object, and the <a href="/tools/typescript-generator">TypeScript generator</a> turns the same sample into an interface.</p>
    `,
    codeExample: `{
  "company": "Tech Corp",
  "departments": {
    "engineering": 50,
    "design": 15
  }
}`,
    faqs: [
      { q: 'Can JSON object keys be numbers or unquoted strings?', a: 'No. JSON object keys must strictly be double-quoted strings.' },
      { q: 'Does key order matter in a JSON object?', a: 'No. RFC 8259 defines objects as unordered collections. Many parsers keep insertion order, but code should not depend on it.' },
      { q: 'What happens with duplicate keys in JSON?', a: 'The specification only says keys SHOULD be unique. Most parsers keep the last value and drop the earlier ones without warning.' },
      { q: 'Can a JSON object be empty?', a: 'Yes. {} is a valid JSON object, and it is also a valid complete JSON document.' }
    ]
  },
  {
    slug: 'json-validation',
    title: 'JSON Validation — Syntax Checks vs Schema Validation',
    h1: 'Automated JSON Validation',
    category: 'Validation',
    metaDesc: 'Validate JSON in two layers: RFC 8259 syntax checks that pinpoint the error line, then Draft-07 schema rules for types and required fields. With examples.',
    primaryTool: 'json-validator',
    keywords: 'json validation, validate json online, json schema validator, json error checker',
    answer: 'JSON validation happens at two levels. Syntax validation checks that text is well-formed JSON under RFC 8259. Schema validation checks that well-formed JSON has the expected structure, such as required fields and types, using a JSON Schema. Production APIs need both.',
    dateModified: '2026-12-11',
    content: `
      <h2>Why Automated JSON Validation Matters</h2>
      <p>Validating JSON data prior to processing prevents database corruptions, unhandled exceptions, and API downtime.</p>
<h2>Level 1: Syntax Validation</h2>
<p>Syntax validation answers one question: can this text be parsed as JSON at all? A strict parser rejects trailing commas, single quotes, unquoted keys, comments, <code>NaN</code>, <code>undefined</code> and unescaped control characters, and reports the line and column of the first problem. In code this is simply a parse inside a try/catch:</p>
<pre><code>try {
  const data = JSON.parse(text);
} catch (err) {
  console.error('Invalid JSON:', err.message);
}</code></pre>
<p>Syntax validation says nothing about meaning. <code>{"age": "thirty"}</code> is perfectly valid JSON.</p>

<h2>Level 2: Schema Validation</h2>
<p>Schema validation checks a parsed document against a contract. A JSON Schema declares which properties exist, their types, which are required, numeric ranges, string formats such as <code>email</code> or <code>date-time</code>, and whether unknown properties are allowed. Validators such as Ajv (JavaScript), <code>jsonschema</code> (Python) and NJsonSchema (.NET) return a list of every violation with a JSON Pointer to the failing location, for example <code>/user/age must be integer</code>.</p>

<h2>Which Check Catches What</h2>
<table>
  <thead><tr><th>Problem</th><th>Syntax check</th><th>Schema check</th></tr></thead>
  <tbody>
    <tr><td>Trailing comma, single quotes, comments</td><td>Yes</td><td>No (never parsed)</td></tr>
    <tr><td>Missing required field</td><td>No</td><td>Yes</td></tr>
    <tr><td>Wrong type (<code>"42"</code> instead of <code>42</code>)</td><td>No</td><td>Yes</td></tr>
    <tr><td>Value out of range, bad email format</td><td>No</td><td>Yes</td></tr>
    <tr><td>Unexpected extra property</td><td>No</td><td>Yes, with <code>additionalProperties: false</code></td></tr>
    <tr><td>Duplicate keys</td><td>Usually not (RFC 8259 only says names SHOULD be unique)</td><td>No</td></tr>
  </tbody>
</table>

<h2>Where to Validate</h2>
<ul>
  <li><strong>At the API boundary:</strong> validate every incoming request body before it reaches business logic, and return a 400 or 422 with the list of errors.</li>
  <li><strong>In CI:</strong> validate fixtures and configuration files on every commit so a broken file never ships.</li>
  <li><strong>On third-party responses:</strong> validate data you consume, not only data you produce. Upstream APIs change without notice.</li>
</ul>
<p>To check syntax, paste a document into the <a href="/tools/json-validator">JSON validator</a>. To get a starting contract, generate a Draft-07 schema from a sample with the <a href="/tools/json-schema-generator">JSON Schema generator</a> and then tighten it by hand.</p>
    `,
    codeExample: `// Browser Native JSON Validation Check
function isValidJson(text) {
  try {
    JSON.parse(text);
    return true;
  } catch (e) {
    return false;
  }
}`,
    faqs: [
      { q: 'How does client-side JSON validation work?', a: 'It uses single-pass O(N) parsing in Web Workers without uploading your data to any server.' },
      { q: 'Does valid JSON mean my data is correct?', a: 'No. Valid JSON only means the text parses. Use a JSON Schema to check required fields, types and value ranges.' },
      { q: 'Which JSON Schema validator should I use in JavaScript?', a: 'Ajv is the most widely used. It supports Draft-07, 2019-09 and 2020-12 and compiles schemas to fast validation functions.' }
    ]
  },
  {
    slug: 'json-escaping',
    title: 'JSON Escaping Rules — Quotes, Backslashes & Unicode',
    h1: 'Proper Character Escaping in JSON',
    category: 'Formatting',
    metaDesc: 'Escape double quotes, backslashes, newlines, control characters, and Unicode sequences in JSON strings. Full RFC 8259 escape table and copy-paste examples.',
    primaryTool: 'json-formatter',
    keywords: 'json escaping, escape double quotes in json, json newline escape, json unicode sequence',
    answer: 'Inside a JSON string you must escape the double quote as \\", the backslash as \\\\, and every control character below U+0020, such as newline (\\n) and tab (\\t). Any character can also be written as \\u followed by four hex digits. Forward slashes may be escaped as \\/ but do not need to be.',
    dateModified: '2026-12-11',
    content: `
      <h2>JSON Escape Sequences</h2>
      <p>Strings in JSON must escape double quotes, backslashes, and control characters using a backslash (<code>\\</code>).</p>
      <h3>Supported Escape Characters:</h3>
      <ul>
        <li><code>\\"</code> — Double quote</li>
        <li><code>\\\\</code> — Backslash</li>
        <li><code>\\n</code> — Newline</li>
        <li><code>\\t</code> — Tab</li>
      </ul>
<h2>The Complete List of JSON Escapes</h2>
<p>RFC 8259 allows exactly these escape sequences. Anything else after a backslash, such as <code>\\x41</code> or <code>\\'</code>, is invalid.</p>
<table>
  <thead><tr><th>Escape</th><th>Character</th><th>Required?</th></tr></thead>
  <tbody>
    <tr><td><code>\\"</code></td><td>Double quote</td><td>Yes</td></tr>
    <tr><td><code>\\\\</code></td><td>Backslash</td><td>Yes</td></tr>
    <tr><td><code>\\/</code></td><td>Forward slash</td><td>No (optional)</td></tr>
    <tr><td><code>\\b</code></td><td>Backspace, U+0008</td><td>Yes (or <code>\\u0008</code>)</td></tr>
    <tr><td><code>\\f</code></td><td>Form feed, U+000C</td><td>Yes (or <code>\\u000C</code>)</td></tr>
    <tr><td><code>\\n</code></td><td>Line feed, U+000A</td><td>Yes (or <code>\\u000A</code>)</td></tr>
    <tr><td><code>\\r</code></td><td>Carriage return, U+000D</td><td>Yes (or <code>\\u000D</code>)</td></tr>
    <tr><td><code>\\t</code></td><td>Tab, U+0009</td><td>Yes (or <code>\\u0009</code>)</td></tr>
    <tr><td><code>\\uXXXX</code></td><td>Any UTF-16 code unit</td><td>Required for other controls U+0000–U+001F</td></tr>
  </tbody>
</table>

<h2>Unicode and Emoji</h2>
<p>JSON text is UTF-8, so characters such as <code>é</code>, <code>日本</code> or emoji can appear directly in strings without escaping. If you do escape them, characters outside the Basic Multilingual Plane are written as a UTF-16 surrogate pair: the emoji U+1F600 becomes <code>\\uD83D\\uDE00</code>. A lone surrogate like <code>\\uD83D</code> with no partner is technically accepted by many parsers but produces invalid Unicode.</p>

<h2>Common Escaping Mistakes</h2>
<ul>
  <li><strong>Raw line breaks inside strings.</strong> Pasting multi-line text into a JSON value without converting line breaks to <code>\\n</code> causes "Bad control character in string literal".</li>
  <li><strong>Windows paths.</strong> <code>"C:\\Users\\ana"</code> is invalid because <code>\\U</code> and <code>\\a</code> are not escapes. Write <code>"C:\\\\Users\\\\ana"</code> or use forward slashes.</li>
  <li><strong>Escaping single quotes.</strong> <code>\\'</code> is not a JSON escape. Single quotes need no escaping inside double-quoted strings.</li>
  <li><strong>Escaping by hand.</strong> Build JSON with <code>JSON.stringify</code>, <code>json.dumps</code> or your language's serializer, which escape correctly every time, instead of concatenating strings.</li>
</ul>

<h2>Escaping in Code</h2>
<pre><code>// JavaScript
JSON.stringify({ path: 'C:\\\\temp', quote: 'say "hi"' });
// {"path":"C:\\\\temp","quote":"say \\"hi\\""}

# Python: keep non-ASCII characters readable
json.dumps({"city": "Zürich"}, ensure_ascii=False)  # {"city": "Zürich"}
json.dumps({"city": "Zürich"})                      # {"city": "Z\\u00fcrich"}</code></pre>

<h2>Escaping JSON Inside HTML</h2>
<p>When you embed JSON in a <code>&lt;script&gt;</code> tag, a string containing <code>&lt;/script&gt;</code> ends the tag early and opens an injection hole. Escape <code>&lt;</code> as <code>\\u003c</code> when serialising JSON for inline scripts. If your JSON arrived over-escaped, with backslashes before every quote, see <a href="/kb/json-unescape-fixer">unescaping double-escaped JSON</a>.</p>
    `,
    codeExample: `{
  "message": "He said, \\"Hello World!\\"\\nNext line text."
}`,
    faqs: [
      { q: 'How do I escape a backslash in JSON?', a: 'Use a double backslash (\\\\).' },
      { q: 'Do I need to escape forward slashes in JSON?', a: 'No. \\/ is allowed but optional. Some serializers, such as PHP\'s json_encode by default, escape slashes anyway; both forms parse to the same string.' },
      { q: 'How do I put a newline in a JSON string?', a: 'Write it as \\n. A literal line break inside a JSON string is invalid.' },
      { q: 'Can JSON strings contain emoji?', a: 'Yes. Emoji can be written directly in UTF-8 or as a UTF-16 surrogate pair such as \\uD83D\\uDE00.' }
    ]
  },
  {
    slug: 'json-formatting',
    title: 'JSON Formatting Guide — 2 vs 4 Space Indent & Pretty Print',
    h1: 'Formatting & Prettifying JSON',
    category: 'Formatting',
    metaDesc: 'Format JSON with 2- or 4-space indentation for readable code reviews and API debugging. Code for JSON.stringify and Python json.dumps included.',
    primaryTool: 'json-formatter',
    keywords: 'json formatting, format json online, pretty print json, indent json 2 spaces',
    answer: 'Formatting JSON means adding line breaks and consistent indentation, usually 2 or 4 spaces, without changing the data. Use formatted JSON for config files, code review and debugging, and minified JSON for network transfer.',
    dateModified: '2026-12-11',
    content: `
      <h2>Formatting JSON for Human Readability</h2>
      <p>Minified JSON saves network bandwidth, but formatted JSON is essential for code reviews and API debugging.</p>
<h2>What a Formatter Changes, and What It Must Not</h2>
<p>RFC 8259 allows insignificant whitespace (space, tab, line feed and carriage return) between any two tokens. A formatter only adds or removes that whitespace. It must never change key order, number precision or string contents. Two documents that differ only in formatting parse to exactly the same data.</p>

<h2>Indentation: 2 Spaces, 4 Spaces or Tabs</h2>
<table>
  <thead><tr><th>Style</th><th>Typical users</th><th>Trade-off</th></tr></thead>
  <tbody>
    <tr><td>2 spaces</td><td>npm <code>package.json</code>, Prettier, most JavaScript projects and API docs</td><td>Compact, keeps deep nesting on screen</td></tr>
    <tr><td>4 spaces</td><td>Python projects, many .NET and Java codebases</td><td>Easier to scan, wider lines</td></tr>
    <tr><td>Tabs</td><td>Teams that want each reader to choose the width</td><td>Smallest files; display varies by editor</td></tr>
  </tbody>
</table>
<p>The right answer is whatever your repository already uses. Commit an <code>.editorconfig</code> or Prettier config so every editor formats JSON the same way and diffs stay clean.</p>

<h2>Formatting Conventions Worth Following</h2>
<ul>
  <li><strong>One key per line</strong> in objects, so a changed value shows up as a one-line diff.</li>
  <li><strong>Short arrays of primitives</strong> may stay on one line (<code>"tags": ["a", "b"]</code>) if your formatter supports it; arrays of objects should break.</li>
  <li><strong>Sorted keys</strong> make large config files easier to search and produce stable diffs. Python's <code>json.dumps(obj, indent=2, sort_keys=True)</code> and <code>jq -S</code> do this.</li>
  <li><strong>A final newline</strong> at the end of the file avoids "no newline at end of file" diff noise.</li>
  <li><strong>UTF-8 without a byte order mark.</strong> RFC 8259 requires UTF-8 for JSON exchanged between systems, and some parsers reject a leading BOM.</li>
</ul>

<h2>Formatting in Editors and on the Command Line</h2>
<p>VS Code formats the open JSON file with <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> on Windows and Linux or <kbd>Shift</kbd>+<kbd>Option</kbd>+<kbd>F</kbd> on macOS. On the command line, <code>jq . in.json &gt; out.json</code> or <code>python -m json.tool in.json</code> reformats a file. See <a href="/kb/json-editors-plugins">formatting JSON in VS Code, Notepad++ and IDEs</a> for more editors.</p>

<h2>Format, Then Validate</h2>
<p>A formatter must parse the document first, so formatting doubles as a syntax check: if the formatter reports an error, the JSON is invalid. Paste your document into the <a href="/tools/json-formatter">JSON formatter</a> to indent it with 2 spaces, 4 spaces or tabs and see any parse error with its line number.</p>
    `,
    codeExample: `// 2-Space Pretty Print in JavaScript
const pretty = JSON.stringify(data, null, 2);`,
    faqs: [
      { q: 'What is JSON Schema draft-07?', a: 'Draft-07 is the standard draft version widely supported by OpenAPI, Swagger, and Ajv validation libraries.' },
      { q: 'Does formatting JSON change the data?', a: 'No. Formatting only changes whitespace between tokens, which RFC 8259 defines as insignificant. The parsed data is identical.' },
      { q: 'How do I format JSON in VS Code?', a: 'Open the file and press Shift+Alt+F (Windows, Linux) or Shift+Option+F (macOS), or run "Format Document" from the Command Palette.' },
      { q: 'Should JSON keys be sorted?', a: 'JSON objects are unordered, so sorting is optional. Sorting keys in config files makes them easier to scan and keeps version-control diffs stable.' }
    ]
  },
  {
    slug: 'json-to-sql-guide',
    title: 'JSON to SQL Guide — CREATE TABLE & INSERT Generation',
    h1: 'Converting JSON to SQL DDL and DML Queries',
    category: 'Databases',
    metaDesc: 'Turn JSON objects into SQL CREATE TABLE DDL and INSERT statements for PostgreSQL, MySQL, and SQLite. Type-mapping rules, escaping, and copy-paste output.',
    primaryTool: 'json-to-sql',
    keywords: 'json to sql, convert json to sql table, postgresql json create table, mysql json insert, sqlite json conversion',
    answer: 'To convert JSON to SQL, infer a column type for each key (INTEGER, DOUBLE PRECISION, VARCHAR or TEXT, BOOLEAN, TIMESTAMP, JSONB for nested data), generate a CREATE TABLE statement, then turn each object into a parameterised INSERT row.',
    dateModified: '2026-12-11',
    content: `
      <h2>Automating JSON to SQL Schema Generation</h2>
      <p>Modern backend microservices frequently extract raw JSON payloads from HTTP endpoints or third-party webhooks and ingest them into relational SQL databases. Converting unstructured JSON into typed SQL tables requires analyzing key presence, inferring SQL data types, and formatting safe INSERT queries.</p>
      <h3>Key SQL Data Type Inferences:</h3>
      <ul>
        <li><strong>INTEGER & DOUBLE PRECISION:</strong> Whole numbers map to <code>INTEGER</code> while floating-point values map to <code>FLOAT</code> or <code>DOUBLE PRECISION</code>.</li>
        <li><strong>VARCHAR vs TEXT:</strong> Short string values default to <code>VARCHAR(255)</code> while long texts (>255 chars) map to <code>TEXT</code>.</li>
        <li><strong>TIMESTAMP & JSONB:</strong> ISO 8601 strings auto-infer as <code>TIMESTAMP</code>, and nested objects translate into native <code>JSONB</code> or <code>JSON</code> columns.</li>
      </ul>
<h2>Worked Example</h2>
<p>Input:</p>
<pre><code>[
  { "id": 1, "name": "Ana", "active": true, "joined": "2026-01-05T10:00:00Z", "tags": ["admin"] },
  { "id": 2, "name": "Li",  "active": false, "joined": "2026-02-11T08:30:00Z", "tags": [] }
]</code></pre>
<p>PostgreSQL output:</p>
<pre><code>CREATE TABLE users (
  id INTEGER NOT NULL,
  name VARCHAR(255) NOT NULL,
  active BOOLEAN NOT NULL,
  joined TIMESTAMP NOT NULL,
  tags JSONB
);

INSERT INTO users (id, name, active, joined, tags) VALUES
  (1, 'Ana', TRUE, '2026-01-05T10:00:00Z', '["admin"]'),
  (2, 'Li', FALSE, '2026-02-11T08:30:00Z', '[]');</code></pre>

<h2>Type Mapping by Database</h2>
<table>
  <thead><tr><th>JSON value</th><th>PostgreSQL</th><th>MySQL</th><th>SQLite</th></tr></thead>
  <tbody>
    <tr><td>Whole number</td><td>INTEGER or BIGINT</td><td>INT or BIGINT</td><td>INTEGER</td></tr>
    <tr><td>Decimal number</td><td>DOUBLE PRECISION or NUMERIC</td><td>DOUBLE or DECIMAL</td><td>REAL</td></tr>
    <tr><td>true / false</td><td>BOOLEAN</td><td>TINYINT(1)</td><td>INTEGER (0 or 1)</td></tr>
    <tr><td>ISO 8601 string</td><td>TIMESTAMP or TIMESTAMPTZ</td><td>DATETIME</td><td>TEXT</td></tr>
    <tr><td>Object or array</td><td>JSONB</td><td>JSON</td><td>TEXT</td></tr>
  </tbody>
</table>

<h2>Nested Data: JSON Column or Child Table?</h2>
<p>Keep nested objects in a JSONB or JSON column when you mostly read them whole. Move them into a separate table with a foreign key when you need to filter, join or index on their fields, or when an array can grow without limit. The <a href="/kb/json-to-postgresql">JSON to PostgreSQL guide</a> covers querying JSONB columns.</p>

<h2>Safe Inserts</h2>
<p>Generated INSERT statements are useful for seeding and one-off imports. In application code, never build SQL by concatenating JSON values into a string, because a value containing a quote can break the query or inject SQL. Use parameterised queries, where values are sent separately:</p>
<pre><code>await db.query(
  'INSERT INTO users (id, name, active) VALUES ($1, $2, $3)',
  [user.id, user.name, user.active]
);</code></pre>
<p>Generate the schema and inserts with the <a href="/tools/json-to-sql">JSON to SQL generator</a>, or use <a href="/tools/json-to-prisma">JSON to Prisma</a> or <a href="/tools/json-to-drizzle">JSON to Drizzle</a> for an ORM model. The <a href="/docs/json-to-sql-schema-inference-ddl">SQL schema inference docs</a> explain the inference rules in detail.</p>
    `,
    codeExample: `-- Automatically generated SQL Schema & Insert
CREATE TABLE "users" (
  "id" INTEGER,
  "name" VARCHAR(255),
  "is_admin" BOOLEAN,
  "created_at" TIMESTAMP
);

INSERT INTO "users" ("id", "name", "is_admin", "created_at") VALUES (101, 'Alice', TRUE, '2026-08-10T12:00:00Z');`,
    faqs: [
      { q: 'How does JSON to SQL handle nested objects?', a: 'Nested objects are automatically mapped to native JSONB columns in PostgreSQL and JSON columns in MySQL.' },
      { q: 'Can I export SQL statements to a .sql file?', a: 'Yes. JSON2X provides a 1-click Download .sql file button.' },
      { q: 'Should I store nested JSON in a JSONB column or a separate table?', a: 'Use JSONB when you mostly read the nested data whole. Use a separate table with a foreign key when you need to join, filter or index on its fields, or when the array can grow large.' },
      { q: 'Is it safe to run generated INSERT statements in production?', a: 'They are fine for seeding and one-off imports after review. For application code, use parameterised queries so values are never concatenated into SQL text.' }
    ]
  },
  {
    slug: 'json-to-code-guide',
    title: 'JSON to Go, Rust & Python Models — Generator Guide',
    h1: 'Generating Strongly-Typed Backend Models from JSON',
    category: 'Backend',
    metaDesc: 'Generate Go structs with json tags, Rust Serde structs, and Python Pydantic models from raw JSON. Type-mapping rules and copy-paste output included.',
    primaryTool: 'json-to-code',
    keywords: 'json to go struct, json to rust serde, json to python pydantic, backend model generator, json type inference',
    answer: 'A JSON-to-code generator reads a sample payload, infers a type for every field, and writes idiomatic models: Go structs with json tags, Rust structs with serde derives, or Python Pydantic models. Review the output, because one sample cannot reveal optional fields, nullable values or the full range of a number.',
    dateModified: '2026-12-11',
    content: `
      <h2>Generating Strongly-Typed Backend Models</h2>
      <p>When consuming external REST APIs in statically typed languages like Go, Rust, or Python Pydantic, writing boilerplate model structs manually is time-consuming and error-prone. Automated type inference creates clean, idiomatic struct definitions directly from sample JSON responses.</p>
      <h3>Supported Language Targets:</h3>
      <ul>
        <li><strong>Go (Golang):</strong> Generates PascalCase struct fields with <code>json:"key"</code> struct field tags.</li>
        <li><strong>Rust (Serde):</strong> Generates snake_case struct fields with <code>#[derive(Serialize, Deserialize)]</code> and <code>#[serde(rename)]</code> attributes.</li>
        <li><strong>Python (Pydantic):</strong> Generates <code>BaseModel</code> classes with type hints (<code>int</code>, <code>float</code>, <code>str</code>, <code>List[...]</code>, <code>Optional[...]</code>).</li>
      </ul>
<h2>One Payload, Three Languages</h2>
<pre><code>{ "id": 7, "user_name": "ana", "score": 9.5, "tags": ["a"], "address": { "city": "Lisbon" } }</code></pre>
<pre><code>// Go
type Root struct {
    ID       int64    \`json:"id"\`
    UserName string   \`json:"user_name"\`
    Score    float64  \`json:"score"\`
    Tags     []string \`json:"tags"\`
    Address  Address  \`json:"address"\`
}
type Address struct {
    City string \`json:"city"\`
}</code></pre>
<pre><code>// Rust
#[derive(Debug, Serialize, Deserialize)]
pub struct Root {
    pub id: i64,
    pub user_name: String,
    pub score: f64,
    pub tags: Vec&lt;String&gt;,
    pub address: Address,
}</code></pre>
<pre><code># Python (Pydantic v2)
class Address(BaseModel):
    city: str

class Root(BaseModel):
    id: int
    user_name: str
    score: float
    tags: list[str]
    address: Address</code></pre>

<h2>How Types Are Inferred</h2>
<table>
  <thead><tr><th>JSON value</th><th>Go</th><th>Rust</th><th>Python</th></tr></thead>
  <tbody>
    <tr><td>Whole number</td><td><code>int64</code></td><td><code>i64</code></td><td><code>int</code></td></tr>
    <tr><td>Decimal number</td><td><code>float64</code></td><td><code>f64</code></td><td><code>float</code></td></tr>
    <tr><td>String</td><td><code>string</code></td><td><code>String</code></td><td><code>str</code></td></tr>
    <tr><td>Boolean</td><td><code>bool</code></td><td><code>bool</code></td><td><code>bool</code></td></tr>
    <tr><td><code>null</code></td><td>pointer or <code>any</code></td><td><code>Option&lt;T&gt;</code></td><td><code>Optional[T]</code></td></tr>
    <tr><td>Object</td><td>new struct</td><td>new struct</td><td>new model</td></tr>
    <tr><td>Array</td><td>slice</td><td><code>Vec</code></td><td><code>list</code></td></tr>
  </tbody>
</table>

<h2>What to Review After Generating</h2>
<ul>
  <li><strong>Optional fields:</strong> a field present in your sample may be missing in other responses. Make it a pointer, <code>Option</code> or <code>Optional</code>.</li>
  <li><strong>Null in the sample:</strong> the generator cannot know the real type of a <code>null</code> value; replace <code>any</code> with the actual type.</li>
  <li><strong>Numbers that look whole:</strong> <code>10</code> in the sample may be <code>10.5</code> elsewhere. Prices and measurements usually need a float or decimal type.</li>
  <li><strong>Dates:</strong> ISO strings are typed as strings; switch to <code>time.Time</code>, <code>chrono::DateTime</code> or <code>datetime</code> if you want parsing.</li>
  <li><strong>Names:</strong> rename generic types such as <code>Root</code> and merge duplicate structs generated for identical nested objects.</li>
</ul>

<h2>Better Samples, Better Models</h2>
<p>Feed the generator an array with several varied records rather than one, so fields that are sometimes absent or null show up. Combine real responses from different cases (empty lists, error states) where possible.</p>

<p>Generate models in your browser with the <a href="/tools/json-to-code">JSON to code generator</a>. Language-specific details are in <a href="/docs/json-to-code-models-go-rust-python">JSON to Go structs, Rust serde and Pydantic</a>, and for TypeScript see the <a href="/tools/typescript-generator">TypeScript generator</a>.</p>
    `,
    codeExample: `// Generated Go Struct
type AutoGenerated struct {
	ID       int      \`json:"id"\`
	Name     string   \`json:"name"\`
	IsActive bool     \`json:"is_active"\`
	Roles    []string \`json:"roles"\`
}`,
    faqs: [
      { q: 'Does it handle nested JSON arrays?', a: 'Yes. Nested arrays and objects are recursively parsed into sub-structs and sub-classes.' },
      { q: 'Is Pydantic v2 supported for Python?', a: 'Yes. Generated Python code uses standard Pydantic BaseModel definitions compatible with Pydantic v1 and v2.' },
      { q: 'Can a generator tell which JSON fields are optional?', a: 'Only if your sample shows it, for example an array of records where some lack the field. From a single object it assumes every field is required.' }
    ]
  },
  {
    slug: 'json-mock-generator-guide',
    title: 'JSON Mock Data Guide — Fake Users, Orders & Event Logs',
    h1: 'Generating Synthetic JSON Datasets for API Testing',
    category: 'Testing',
    metaDesc: 'Generate synthetic JSON mock data for users, products, transactions, and logs to test REST APIs without leaking PII. Copy-paste fixture examples.',
    primaryTool: 'json-mock-generator',
    keywords: 'json mock generator, fake json dataset, synthetic test data, mock api payload, dummy json generator',
    answer: 'Mock JSON data is synthetic, realistic-looking data used in place of production records for tests, demos and prototypes. Generate it with a fixed shape and realistic values, keep it free of real personal data, and make it reproducible so tests do not change between runs.',
    dateModified: '2026-12-11',
    content: `
      <h2>Why Use Synthetic JSON Mock Data?</h2>
      <p>Testing frontend applications, backend services, and database performance requires realistic datasets. Using real production data in local development or staging risks leaking Personally Identifiable Information (PII) or compliance violations under GDPR and CCPA.</p>
      <h3>Synthetic Dataset Presets:</h3>
      <ul>
        <li><strong>User Profiles:</strong> Includes IDs, names, email addresses, roles, active flags, and timestamps.</li>
        <li><strong>E-Commerce Products:</strong> Includes product IDs, titles, prices, stock levels, tags, and ratings.</li>
        <li><strong>Financial Transactions:</strong> Includes transaction IDs, user IDs, amounts, currencies, and status codes.</li>
        <li><strong>Server Access Logs:</strong> Includes timestamps, log levels (INFO, WARN, ERROR), services, endpoints, and HTTP status codes.</li>
      </ul>
<h2>Example: A Generated User Record</h2>
<pre><code>{
  "id": "usr_8f3k2m",
  "name": "Maya Okafor",
  "email": "maya.okafor@example.com",
  "role": "editor",
  "isActive": true,
  "signupDate": "2026-04-02T14:21:07Z",
  "address": { "city": "Leeds", "country": "GB" }
}</code></pre>
<p>Emails use the reserved <code>example.com</code> domain (RFC 2606), so a test that accidentally sends mail never reaches a real inbox.</p>

<h2>What Makes Mock Data Useful</h2>
<ul>
  <li><strong>Realistic shape:</strong> the same keys, types and nesting as your real API, so the UI and validators are exercised properly.</li>
  <li><strong>Realistic variety:</strong> long names, accented characters, empty arrays, missing optional fields and <code>null</code> values. Data that is too clean hides bugs.</li>
  <li><strong>Edge cases on purpose:</strong> a 0 price, a 500-character description, a date on 29 February, a name with an apostrophe.</li>
  <li><strong>Reproducibility:</strong> generate from a fixed seed, or commit the generated file, so snapshot tests do not change on every run.</li>
  <li><strong>Volume when you need it:</strong> thousands of rows to test pagination, virtual scrolling and query performance.</li>
</ul>

<h2>Where Mock JSON Fits</h2>
<table>
  <thead><tr><th>Use</th><th>How</th></tr></thead>
  <tbody>
    <tr><td>Frontend before the API exists</td><td>Serve fixtures with Mock Service Worker (MSW) or a JSON server</td></tr>
    <tr><td>Unit and integration tests</td><td>Committed fixture files loaded by the test</td></tr>
    <tr><td>Seeding a local database</td><td>Generate an array and insert it with <code>insertMany</code> or SQL</td></tr>
    <tr><td>Demos and screenshots</td><td>Realistic but fictional names and companies</td></tr>
    <tr><td>Load testing</td><td>Large generated datasets</td></tr>
  </tbody>
</table>

<h2>Why Not Copy Production Data?</h2>
<p>Production records contain personal data covered by GDPR, CCPA and similar laws. Copying them into development, staging, test fixtures or bug reports multiplies the places that data can leak from. Masking is error-prone: free-text fields, logs and nested objects often keep names, emails or IDs. Synthetic data avoids the problem entirely. See <a href="/blog/zero-pii-api-testing-with-synthetic-json-mock-data">zero-PII API testing with synthetic data</a>.</p>

<h2>Generating in Code</h2>
<pre><code>import { faker } from '@faker-js/faker';
faker.seed(42); // same output on every run

const users = Array.from({ length: 100 }, () =&gt; ({
  id: faker.string.uuid(),
  name: faker.person.fullName(),
  email: faker.internet.email({ provider: 'example.com' }),
  createdAt: faker.date.past().toISOString()
}));</code></pre>

<p>To generate users, products, orders, transactions or log events without writing code, use the <a href="/tools/json-mock-generator">JSON mock data generator</a>; it runs in your browser and sends nothing over the network. The generation approach is explained in <a href="/docs/synthetic-json-mock-generation">synthetic JSON mock generation</a>.</p>
    `,
    codeExample: `// Generated Mock User Dataset
[
  {
    "id": 1001,
    "name": "Alice Smith",
    "email": "alice.smith@company.io",
    "role": "developer",
    "is_active": true,
    "created_at": "2026-04-15T08:30:00.000Z"
  }
]`,
    faqs: [
      { q: 'How many mock records can I generate at once?', a: 'You can generate between 1 and 500 mock records per click instantly in your browser.' },
      { q: 'Is any mock data sent over the network?', a: 'No. All synthetic data algorithms execute 100% locally in your browser.' },
      { q: 'How do I make mock JSON data reproducible?', a: 'Seed the random generator (for example faker.seed(42)) or commit the generated fixture files so every run uses identical data.' }
    ]
  },
  {
    slug: 'json-parsing',
    title: 'JSON Parsing Performance — Streaming & Web Workers',
    h1: 'JSON Parsing Engine Architecture',
    category: 'Performance',
    metaDesc: 'Parse large JSON without freezing the UI or running out of memory: streaming tokenizers, Web Worker offloading, and memory tuning for big payloads.',
    primaryTool: 'json-formatter',
    keywords: 'json parsing, fast json parser, web worker json, json parse memory limits',
    answer: 'JSON.parse is fast but synchronous: parsing a large payload blocks the browser main thread. For files above a few megabytes, parse in a Web Worker, stream the input instead of buffering it, or fetch less data in the first place.',
    dateModified: '2026-12-11',
    content: `
      <h2>Parsing Large JSON Payloads Efficiently</h2>
      <p>Parsing 50MB+ JSON payloads on the main UI thread causes browser lag. Using Web Workers isolates parsing execution.</p>
<h2>How a JSON Parser Works</h2>
<p>A parser makes one pass over the text. A tokenizer splits it into tokens (braces, brackets, colons, commas, strings, numbers and the literals <code>true</code>, <code>false</code> and <code>null</code>), and the parser builds the matching objects and arrays in memory. JSON's grammar needs no backtracking, so parsing is linear in the input size, but the whole result must fit in memory and, with <code>JSON.parse</code>, the whole operation runs without yielding.</p>

<h2>What Makes Parsing Slow</h2>
<ul>
  <li><strong>Size:</strong> parsing time and memory grow with the document. A parsed object usually takes several times the size of its text in memory.</li>
  <li><strong>Main-thread blocking:</strong> anything over about 50 ms counts as a long task and delays clicks and typing, which hurts Interaction to Next Paint.</li>
  <li><strong>Reviver functions:</strong> the second argument to <code>JSON.parse</code> runs for every value and can make parsing several times slower.</li>
  <li><strong>Repeated parsing:</strong> parsing the same response in several components, or cloning with <code>JSON.parse(JSON.stringify(x))</code> inside a loop.</li>
</ul>

<h2>Strategies by Payload Size</h2>
<table>
  <thead><tr><th>Payload</th><th>Approach</th></tr></thead>
  <tbody>
    <tr><td>Under about 1 MB</td><td>Plain <code>JSON.parse</code> or <code>response.json()</code> is fine</td></tr>
    <tr><td>1–50 MB</td><td>Parse in a Web Worker so the UI stays responsive</td></tr>
    <tr><td>50 MB and up, or unbounded</td><td>Stream: NDJSON line by line, or a streaming parser that emits values as they arrive</td></tr>
    <tr><td>Any size, server side</td><td>Stream files with Node.js streams instead of <code>fs.readFileSync</code> plus <code>JSON.parse</code></td></tr>
  </tbody>
</table>

<h2>Parsing in a Web Worker</h2>
<pre><code>// main.js
const worker = new Worker('/parse-worker.js');
worker.onmessage = (e) => render(e.data);
worker.postMessage(rawText);

// parse-worker.js
self.onmessage = (e) => self.postMessage(JSON.parse(e.data));</code></pre>
<p>The parsed object is copied back to the main thread with the structured clone algorithm, which has its own cost. If the main thread only needs a summary or a page of results, compute that in the worker and send back only what you will render. The full pattern, with error handling, is in <a href="/docs/parsing-large-json-web-workers">parsing 100MB+ JSON with Web Workers</a>.</p>

<h2>Streaming Formats</h2>
<p>Newline-delimited JSON (NDJSON or JSON Lines) puts one complete JSON value on each line, so a reader can parse records one at a time with constant memory. It is the usual format for logs, exports and bulk APIs. A regular JSON array can also be streamed, but that needs a streaming parser library rather than <code>JSON.parse</code>.</p>

<h2>Handling Parse Errors</h2>
<p>Always wrap <code>JSON.parse</code> in try/catch when the input comes from a network or a user. The two most common failures, an HTML error page parsed as JSON and an empty body, are covered in <a href="/kb/json-unexpected-token">Unexpected token in JSON</a> and <a href="/kb/json-unexpected-end-of-input">Unexpected end of JSON input</a>. The <a href="/tools/json-formatter">JSON2X formatter</a> parses in a Web Worker, so you can open large files without freezing the tab.</p>
    `,
    codeExample: `// Offloading JSON parse to Web Worker
const worker = new Worker('worker.js');
worker.postMessage(rawJsonString);`,
    faqs: [
      { q: 'How large a JSON file can be parsed in the browser?', a: 'With Web Workers, payloads up to 100MB+ can be processed smoothly.' },
      { q: 'Is JSON.parse synchronous?', a: 'Yes. It blocks the thread until the whole string is parsed. Use a Web Worker or a streaming parser for large inputs.' },
      { q: 'What is NDJSON?', a: 'Newline-delimited JSON: one complete JSON value per line. It can be read and parsed record by record, which suits logs and very large exports.' }
    ]
  },
  {
    slug: 'json-apis',
    title: 'JSON API Design — REST & GraphQL Payload Standards',
    h1: 'Designing JSON APIs',
    category: 'APIs',
    metaDesc: 'Design REST and GraphQL JSON APIs well: status codes, envelope vs bare responses, error objects, and Content-Type headers, with payload examples.',
    primaryTool: 'typescript-generator',
    keywords: 'json apis, rest api json format, graphql json response, json api specification',
    answer: 'A well-designed JSON API returns the same response shape on every endpoint, uses HTTP status codes for the outcome, sends errors as a structured object with a machine-readable code, and serves every body with Content-Type: application/json.',
    dateModified: '2026-12-11',
    content: `
      <h2>JSON API Architecture Standards</h2>
      <p>Consistent API response structures reduce integration friction for mobile and web clients.</p>
<h2>Envelope or Bare Response?</h2>
<p>There are two common response shapes. A <strong>bare</strong> response returns the resource itself (<code>{"id": 101, "name": "Alice"}</code>) and lets the HTTP status code carry success or failure. An <strong>envelope</strong> wraps the resource in a fixed outer object, such as <code>{"data": {...}, "error": null, "meta": {...}}</code>. Bare responses are simpler and match how most REST frameworks behave. Envelopes help when a client needs pagination cursors, request IDs or warnings next to the data. Pick one style and use it on every endpoint: mixing them forces each client to special-case routes.</p>

<h2>Use Status Codes, Not a "success" Flag</h2>
<p>HTTP already has a field for the outcome. Returning <code>200 OK</code> with <code>{"success": false}</code> hides failures from caches, monitoring and retry logic. Map outcomes to codes instead:</p>
<table>
  <thead><tr><th>Situation</th><th>Status</th></tr></thead>
  <tbody>
    <tr><td>Read succeeded</td><td><code>200 OK</code></td></tr>
    <tr><td>Resource created</td><td><code>201 Created</code> with a <code>Location</code> header</td></tr>
    <tr><td>Success with no body</td><td><code>204 No Content</code> (clients must not call <code>JSON.parse</code> on it)</td></tr>
    <tr><td>Malformed JSON or invalid fields</td><td><code>400 Bad Request</code> or <code>422 Unprocessable Content</code></td></tr>
    <tr><td>Not signed in / not allowed</td><td><code>401</code> / <code>403</code></td></tr>
    <tr><td>Rate limited</td><td><code>429 Too Many Requests</code> with <code>Retry-After</code></td></tr>
  </tbody>
</table>

<h2>A Structured Error Object</h2>
<p>Errors should be as parseable as successes. RFC 9457 (Problem Details for HTTP APIs) defines a standard shape served as <code>application/problem+json</code>: <code>type</code>, <code>title</code>, <code>status</code>, <code>detail</code> and <code>instance</code>, plus any extension fields such as a list of invalid fields. Whatever shape you choose, include a stable machine-readable code so clients branch on <code>"code": "email_taken"</code> rather than on English text that may change.</p>

<h2>Naming and Typing Conventions</h2>
<ul>
  <li><strong>Pick one key case:</strong> camelCase suits JavaScript clients, snake_case suits Python and Ruby. Never mix them in one API.</li>
  <li><strong>Dates as ISO 8601 strings</strong> in UTC, such as <code>"2026-12-11T09:30:00Z"</code>. JSON has no date type.</li>
  <li><strong>Large IDs as strings.</strong> JavaScript numbers lose precision above 2<sup>53</sup> − 1, so 64-bit database IDs should be sent as <code>"9007199254740993"</code>.</li>
  <li><strong>Money as integer minor units or decimal strings</strong> (<code>1999</code> cents or <code>"19.99"</code>), never as floats.</li>
  <li><strong>Return empty arrays, not null,</strong> for empty collections so clients can always iterate.</li>
</ul>

<h2>REST vs GraphQL Payloads</h2>
<p>A REST endpoint decides the response shape on the server. GraphQL lets the client select fields, and always answers with a top-level <code>data</code> object and, when something failed, an <code>errors</code> array, often with HTTP 200 even for partial failures. If you consume both, generate typed models from real responses with the <a href="/tools/typescript-generator">JSON to TypeScript generator</a> or the <a href="/tools/json-to-graphql">JSON to GraphQL tool</a> so drift is caught at compile time.</p>
    `,
    codeExample: `// Standard API Response Envelope
{
  "status": "success",
  "data": {
    "id": "101",
    "type": "user"
  },
  "error": null
}`,
    faqs: [
      { q: 'What Content-Type header should be used for JSON APIs?', a: 'Use Content-Type: application/json; charset=utf-8.' },
      { q: 'Should a JSON API wrap responses in a data envelope?', a: 'Either works. Bare responses are simpler; an envelope is useful when you also return pagination, request IDs or warnings. Choose one and use it on every endpoint.' },
      { q: 'How should a JSON API return errors?', a: 'With a 4xx or 5xx status code and a structured body, ideally RFC 9457 Problem Details (application/problem+json), including a stable machine-readable error code.' },
      { q: 'Why send large IDs as strings in JSON?', a: 'JavaScript parses JSON numbers as 64-bit floats, which are exact only up to 9,007,199,254,740,991. Larger integer IDs silently change unless they are sent as strings.' }
    ]
  },
  {
    slug: 'json-schema',
    title: 'JSON Schema Draft-07 Guide — Validate API Payloads',
    h1: 'JSON Schema Specification & Generation',
    category: 'Schemas',
    metaDesc: 'Define, generate, and validate Draft-07 JSON Schemas for API contracts: type, required, properties, and format keywords, with a worked example to copy.',
    primaryTool: 'json-schema-generator',
    keywords: 'json schema, generate json schema, draft-07 json schema, json type validation',
    answer: 'JSON Schema is a JSON document that describes the allowed shape of other JSON: its types, required properties, value ranges and formats. Draft-07 is the most widely supported version; validators such as Ajv use a schema to reject payloads that do not match.',
    dateModified: '2026-12-11',
    content: `
      <h2>Understanding JSON Schema</h2>
      <p>JSON Schema provides a vocabulary to annotate and validate JSON documents, ensuring incoming payloads conform to expected types.</p>
<h2>The Keywords You Will Use Most</h2>
<table>
  <thead><tr><th>Keyword</th><th>Purpose</th><th>Example</th></tr></thead>
  <tbody>
    <tr><td><code>type</code></td><td>Allowed JSON type</td><td><code>"type": "integer"</code></td></tr>
    <tr><td><code>properties</code></td><td>Schema for each named member</td><td><code>"properties": {"name": {...}}</code></td></tr>
    <tr><td><code>required</code></td><td>Members that must be present</td><td><code>"required": ["id", "email"]</code></td></tr>
    <tr><td><code>additionalProperties</code></td><td>Allow or forbid unknown members</td><td><code>false</code></td></tr>
    <tr><td><code>items</code></td><td>Schema for array elements</td><td><code>"items": {"type": "string"}</code></td></tr>
    <tr><td><code>enum</code> / <code>const</code></td><td>Fixed set of allowed values</td><td><code>"enum": ["draft", "live"]</code></td></tr>
    <tr><td><code>minimum</code>, <code>maxLength</code>, <code>pattern</code></td><td>Value constraints</td><td><code>"minimum": 0</code></td></tr>
    <tr><td><code>format</code></td><td>Semantic string format</td><td><code>"format": "email"</code></td></tr>
    <tr><td><code>$ref</code></td><td>Reuse a schema defined elsewhere</td><td><code>"$ref": "#/definitions/Address"</code></td></tr>
  </tbody>
</table>

<h2>A Practical Workflow</h2>
<ol>
  <li><strong>Start from a real sample.</strong> Paste a representative payload into the <a href="/tools/json-schema-generator">JSON Schema generator</a> to infer types and nesting.</li>
  <li><strong>Tighten by hand.</strong> Inference only sees one example, so decide which fields are truly required, add <code>format</code>, <code>enum</code> and range constraints, and set <code>additionalProperties: false</code> where unknown fields should be rejected.</li>
  <li><strong>Validate in code.</strong> Compile the schema once with Ajv (JavaScript) or <code>jsonschema</code> (Python) and validate every incoming request.</li>
  <li><strong>Keep it in version control</strong> next to the API, and validate fixtures against it in CI.</li>
</ol>

<h2>Validating with Ajv</h2>
<pre><code>import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true });
addFormats(ajv); // enables "email", "date-time", "uri", ...
const validate = ajv.compile(schema);

if (!validate(payload)) {
  console.log(validate.errors); // [{ instancePath: '/email', message: 'must match format "email"' }]
}</code></pre>
<p>Note that in Ajv, <code>format</code> is only enforced when a formats plugin is loaded. Without it, an invalid email still passes.</p>

<h2>Draft-07 vs 2019-09 vs 2020-12</h2>
<p>Newer drafts rename <code>definitions</code> to <code>$defs</code>, replace tuple-style <code>items</code> arrays with <code>prefixItems</code>, and add <code>unevaluatedProperties</code>. Draft-07 remains the most broadly supported by tools, editors and OpenAPI 3.0, which is why JSON2X generates it. OpenAPI 3.1 aligns with 2020-12. Declare the version you target with <code>$schema</code> so validators apply the right rules. For a deeper introduction see <a href="/kb/what-is-json-schema">What is JSON Schema?</a></p>
    `,
    codeExample: `{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "name": { "type": "string" }
  },
  "required": ["name"]
}`,
    faqs: [
      { q: 'How do I generate a JSON Schema from a sample JSON?', a: 'Use our online JSON Schema Generator to synthesize draft-07 schemas automatically.' },
      { q: 'Which JSON Schema version should I use?', a: 'Draft-07 has the broadest tool support and works with OpenAPI 3.0. Use 2020-12 if you need its newer keywords or are on OpenAPI 3.1.' },
      { q: 'Can a JSON Schema be generated automatically?', a: 'Yes. A generator infers types and structure from a sample document. Review the result: it cannot know which fields are optional or what value ranges are allowed.' }
    ]
  },
  {
    slug: 'jsonpath',
    title: 'JSONPath Syntax Cheat Sheet — $, .., Filters & Slices',
    h1: 'Querying Data with JSONPath',
    category: 'Querying',
    metaDesc: 'JSONPath cheat sheet: the root $ operator, wildcards, recursive descent, array slices, and filter expressions, with copy-paste queries and a live tester.',
    primaryTool: 'jsonpath',
    keywords: 'jsonpath, jsonpath evaluator, query json online, jsonpath expression example',
    answer: 'JSONPath is a query language for JSON, standardised as RFC 9535 in 2024. A query starts at the root $, walks members with .name or [\'name\'], selects array items with [index] or [start:end], searches recursively with .., and filters with [?expression], for example $.store.book[?@.price < 10].title.',
    dateModified: '2026-12-11',
    content: `
      <h2>JSONPath Query Syntax</h2>
      <p>JSONPath enables XPath-like queries on JSON structures to extract specific fields or filter arrays.</p>
<h2>Core Selectors at a Glance</h2>
<table>
  <thead><tr><th>Syntax</th><th>Meaning</th><th>Example</th></tr></thead>
  <tbody>
    <tr><td><code>$</code></td><td>Root of the document</td><td><code>$</code></td></tr>
    <tr><td><code>.name</code> / <code>['name']</code></td><td>Child member</td><td><code>$.store.book</code></td></tr>
    <tr><td><code>[0]</code>, <code>[-1]</code></td><td>Array index, negative counts from the end</td><td><code>$.store.book[-1]</code></td></tr>
    <tr><td><code>[0:2]</code></td><td>Slice, end exclusive</td><td><code>$.store.book[0:2]</code></td></tr>
    <tr><td><code>*</code></td><td>Every member or element</td><td><code>$.store.*</code></td></tr>
    <tr><td><code>..</code></td><td>Descendants at any depth</td><td><code>$..author</code></td></tr>
    <tr><td><code>[?expr]</code></td><td>Filter; <code>@</code> is the current node</td><td><code>$..book[?@.price &lt; 10]</code></td></tr>
  </tbody>
</table>

<h2>Worked Examples</h2>
<p>Against a typical bookstore document with a <code>store.book</code> array:</p>
<ul>
  <li><code>$.store.book[*].title</code> returns every title.</li>
  <li><code>$..price</code> returns every price anywhere in the document, including the bicycle's.</li>
  <li><code>$.store.book[?@.isbn]</code> returns only books that have an <code>isbn</code> member (an existence test).</li>
  <li><code>$.store.book[?@.price &lt; 10 &amp;&amp; @.category == 'fiction']</code> combines conditions with <code>&amp;&amp;</code>, <code>||</code> and <code>!</code>.</li>
  <li><code>$.store.book[?length(@.title) &gt; 20]</code> uses one of the RFC 9535 functions: <code>length()</code>, <code>count()</code>, <code>match()</code>, <code>search()</code> and <code>value()</code>.</li>
</ul>

<h2>RFC 9535 vs Older Implementations</h2>
<p>Before RFC 9535, JSONPath was defined only by Stefan Goessner's 2007 article, so libraries disagreed on details. The standard settles several of them, and older code may need updating:</p>
<ul>
  <li>Filters are written <code>[?@.price &lt; 10]</code>. The older <code>[?(@.price &lt; 10)]</code> form with parentheses is still accepted because parentheses are allowed in expressions.</li>
  <li>String literals may use single or double quotes.</li>
  <li>Script expressions such as <code>[(@.length-1)]</code> are not part of the standard. Use <code>[-1]</code> instead.</li>
  <li>The result is always a <strong>node list</strong>, which may be empty. A query never throws because a path is missing.</li>
</ul>

<h2>JSONPath vs JMESPath vs jq</h2>
<p>JSONPath selects nodes and is the format used by Kubernetes <code>kubectl -o jsonpath</code>, many API test tools and JSON Schema-adjacent tooling. JMESPath (used by the AWS CLI <code>--query</code> flag) can also reshape results into new objects. jq is a full transformation language for the command line. If you only need to find and extract values, JSONPath is the simplest of the three. Test queries live against your own payload in the <a href="/tools/jsonpath">JSONPath tester</a>, and see the full grammar in the <a href="/docs/jsonpath-syntax-and-evaluator-engine">JSONPath syntax reference</a>.</p>
    `,
    codeExample: `// JSONPath Query Examples
$.store.book[*].author  // Extract all book authors
$.store.book[?(@.price < 10)] // Filter books under $10`,
    faqs: [
      { q: 'What is the root symbol in JSONPath?', a: 'The dollar sign ($) represents the root object or array.' },
      { q: 'What is the difference between . and .. in JSONPath?', a: 'A single dot selects a direct child. Two dots (the descendant segment) search the whole subtree, so $..id returns every id at any depth.' },
      { q: 'Is JSONPath an official standard?', a: 'Yes. The IETF published RFC 9535, JSONPath: Query Expressions for JSON, in February 2024.' },
      { q: 'How do I filter an array by a value in JSONPath?', a: 'Use a filter selector with @ for the current element, for example $.users[?@.active == true].email.' }
    ]
  },
  {
    slug: 'rest-api-json',
    title: 'REST API JSON Payloads — Shrink Size & Speed Responses',
    h1: 'Optimizing REST API JSON Payloads',
    category: 'APIs',
    metaDesc: 'Cut REST API JSON payload size for mobile and web clients: field filtering, minification, and gzip compression, with before-and-after examples.',
    primaryTool: 'json-minifier',
    keywords: 'rest api json, minified api response, json payload size, optimize rest api',
    answer: 'The biggest REST API JSON payload savings come from HTTP compression (gzip or Brotli), then from sending fewer fields and paginating large lists. Minifying whitespace helps less once compression is on, but it is free and still reduces parse time.',
    dateModified: '2026-12-11',
    content: `
      <h2>Reducing REST API Payload Latency</h2>
      <p>Minifying API payloads removes unnecessary whitespace, reducing network bandwidth requirements by up to 30%.</p>
<h2>Where the Bytes Actually Go</h2>
<p>A JSON response has three sources of overhead: whitespace from pretty printing, repeated key names in arrays of objects, and fields the client never reads. Compression removes most of the first two automatically, because whitespace and repeated keys are exactly the kind of repetition gzip and Brotli are built for. Fields the client does not need can only be removed by changing what the API sends.</p>

<h2>Techniques Ranked by Impact</h2>
<ol>
  <li><strong>Turn on compression.</strong> Serve <code>Content-Encoding: br</code> or <code>gzip</code> for JSON. Text-heavy JSON typically shrinks by 70 to 90 percent. Most CDNs and frameworks do this with one setting.</li>
  <li><strong>Paginate.</strong> Return 50 items with a cursor rather than 5,000. Payload size, server time and client memory all drop together.</li>
  <li><strong>Send only needed fields.</strong> Support sparse fieldsets such as <code>?fields=id,name,price</code>, or use GraphQL where clients choose fields.</li>
  <li><strong>Drop nulls and defaults</strong> when the client treats a missing key the same as <code>null</code>.</li>
  <li><strong>Minify.</strong> Never pretty print production responses. Minification is free, cuts uncompressed size and slightly speeds up parsing.</li>
  <li><strong>Cache.</strong> Send <code>ETag</code> or <code>Last-Modified</code> so unchanged resources return <code>304 Not Modified</code> with no body at all.</li>
</ol>

<h2>Minification vs Compression</h2>
<table>
  <thead><tr><th>Response</th><th>Relative size</th></tr></thead>
  <tbody>
    <tr><td>Pretty printed, uncompressed</td><td>100%</td></tr>
    <tr><td>Minified, uncompressed</td><td>about 70–90%</td></tr>
    <tr><td>Pretty printed, gzip</td><td>about 10–25%</td></tr>
    <tr><td>Minified, gzip or Brotli</td><td>about 8–20%</td></tr>
  </tbody>
</table>
<p>These ranges are typical for API-style JSON with repeated keys; your payload will differ. Measured numbers for real payloads are in the <a href="/blog/json-minification-benchmarks-network-savings">JSON minification benchmarks</a>. Check your own response in the <a href="/tools/json-minifier">JSON minifier</a>, which reports the exact bytes saved.</p>

<h2>Parsing Cost on the Client</h2>
<p>Download size is only half the cost. <code>JSON.parse</code> on a multi-megabyte response blocks the browser main thread and hurts Interaction to Next Paint. Keep responses small, and parse unavoidably large ones in a Web Worker as described in <a href="/docs/parsing-large-json-web-workers">parsing large JSON with Web Workers</a>.</p>

<h2>Shorter Keys?</h2>
<p>Renaming <code>"customerIdentifier"</code> to <code>"c"</code> saves bytes uncompressed, but gzip already encodes repeated keys cheaply, and short keys make the API harder to use and debug. It is rarely worth it outside extremely high-volume internal services.</p>
    `,
    codeExample: `// Unminified vs Minified
// Unminified (112 bytes) vs Minified (52 bytes)
{"status":200,"message":"OK"}`,
    faqs: [
      { q: 'How much smaller does minification make an API response?', a: 'Minification typically saves 20% to 40% of uncompressed byte size.' },
      { q: 'Is gzip or Brotli better for JSON APIs?', a: 'Brotli usually compresses JSON 10 to 20 percent smaller than gzip at similar speed for dynamic responses. Serve Brotli when the client sends Accept-Encoding: br and fall back to gzip.' },
      { q: 'Does minifying JSON matter if I already use gzip?', a: 'Less than compression does, but it still removes bytes the compressor must process, reduces uncompressed size in memory and costs nothing.' }
    ]
  },
  {
    slug: 'nested-json',
    title: 'Nested JSON — Traverse, Flatten & View Deep Objects',
    h1: 'Handling Deeply Nested JSON',
    category: 'Structures',
    metaDesc: 'Work with deeply nested JSON: recursive traversal, collapsible tree navigation, and flattening to dot-notation columns for CSV, with a local tree viewer.',
    primaryTool: 'json-tree-viewer',
    keywords: 'nested json, flatten nested json, deep json tree, traverse json object',
    answer: 'Nested JSON is an object or array that contains other objects or arrays. Read a deep value with a path such as data.user.address.city, guard missing levels with optional chaining (?.), and flatten it into dot-notation keys when you need a table, CSV or spreadsheet.',
    dateModified: '2026-12-11',
    content: `
      <h2>Navigating Deeply Nested JSON</h2>
      <p>Deeply nested JSON can be challenging to inspect. Using a collapsible tree viewer simplifies navigation.</p>
<h2>Reading Deep Values Safely</h2>
<p>Each level of nesting is another property access, and any missing level throws <code>TypeError: Cannot read properties of undefined</code>. Guard each step:</p>
<pre><code>// JavaScript
const city = data?.user?.address?.city ?? 'unknown';

# Python
city = data.get('user', {}).get('address', {}).get('city', 'unknown')</code></pre>
<p>For complex lookups, a <a href="/kb/what-is-jsonpath">JSONPath</a> expression such as <code>$..address.city</code> finds a value at any depth without writing a loop.</p>

<h2>Walking Every Node</h2>
<p>To process every value, such as redacting all <code>password</code> fields, write a recursive function that branches on type:</p>
<pre><code>function walk(node, path = '$') {
  if (Array.isArray(node)) return node.forEach((v, i) => walk(v, path + '[' + i + ']'));
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) walk(v, path + '.' + k);
    return;
  }
  console.log(path, node); // a leaf value
}</code></pre>
<p>Very deep documents (thousands of levels) can overflow the call stack in recursive code. For untrusted input, use an explicit stack array instead of recursion, or cap the depth.</p>

<h2>Flattening for Tables and CSV</h2>
<p>Spreadsheets and SQL tables are flat, so nested JSON is usually flattened into dot-notation keys:</p>
<table>
  <thead><tr><th>Nested</th><th>Flattened key</th></tr></thead>
  <tbody>
    <tr><td><code>{"user": {"name": "Ana"}}</code></td><td><code>user.name</code></td></tr>
    <tr><td><code>{"user": {"address": {"city": "Lisbon"}}}</code></td><td><code>user.address.city</code></td></tr>
    <tr><td><code>{"tags": ["a", "b"]}</code></td><td><code>tags.0</code>, <code>tags.1</code>, or one joined cell</td></tr>
  </tbody>
</table>
<p>Arrays of objects need a decision: one row per parent with the array joined into one cell, or one row per array item with the parent's fields repeated. The <a href="/tools/json-to-csv">JSON to CSV converter</a> uses dot-notation flattening, and the <a href="/kb/json-to-csv-guide">JSON to CSV guide</a> explains each strategy.</p>

<h2>Inspecting Deep Structures</h2>
<p>A formatted text view becomes hard to follow past four or five levels. A collapsible tree lets you fold branches you do not need, see the type and child count of each node, and copy the path to a value. Paste the document into the <a href="/tools/json-tree-viewer">JSON tree viewer</a>; it runs in your browser, so large or sensitive payloads never leave your machine.</p>

<h2>Is Deep Nesting a Design Smell?</h2>
<p>Often, yes. More than three or four levels in an API response usually means related resources are embedded instead of referenced. Flatter shapes are easier to document, validate with JSON Schema and query in databases. Keep nesting where it reflects real containment, such as an order and its line items.</p>
    `,
    codeExample: `{
  "level1": {
    "level2": {
      "level3": "Deep Value"
    }
  }
}`,
    faqs: [
      { q: 'How do I view deeply nested JSON visually?', a: 'Use our JSON Tree Viewer to expand and search complex trees interactively.' },
      { q: 'How do I flatten nested JSON?', a: 'Recursively walk the object and join the keys of each path with a dot, so {"a": {"b": 1}} becomes {"a.b": 1}. The JSON to CSV converter does this automatically.' },
      { q: 'Is there a maximum nesting depth in JSON?', a: 'RFC 8259 sets no limit, but parsers may. Python\'s json module and many JavaScript engines raise a recursion or stack error at very deep nesting, typically in the thousands of levels.' }
    ]
  },
  {
    slug: 'pretty-print',
    title: 'Pretty Print JSON — Indent Minified JSON in One Paste',
    h1: 'Pretty Print & Beautify JSON',
    category: 'Formatting',
    metaDesc: 'Pretty print minified JSON with clean indentation and syntax highlighting, then copy it in one click. Runs 100% client-side with no signup and no upload.',
    primaryTool: 'json-formatter',
    keywords: 'pretty print json, beautify json, json beautifier online, format minified json',
    answer: 'To pretty print JSON, parse it and re-serialise it with indentation: JSON.stringify(obj, null, 2) in JavaScript, json.dumps(obj, indent=2) in Python, or jq . on the command line. An online formatter does the same in one paste.',
    dateModified: '2026-12-11',
    content: `
      <h2>Instant JSON Beautification</h2>
      <p>Paste any ugly or minified JSON string to instantly transform it into formatted, colorized, human-readable code.</p>
<h2>Pretty Print in Your Language</h2>
<table>
  <thead><tr><th>Environment</th><th>Command</th></tr></thead>
  <tbody>
    <tr><td>JavaScript / Node.js</td><td><code>JSON.stringify(obj, null, 2)</code></td></tr>
    <tr><td>Python</td><td><code>json.dumps(obj, indent=2, ensure_ascii=False)</code></td></tr>
    <tr><td>Python (shell)</td><td><code>python -m json.tool data.json</code></td></tr>
    <tr><td>jq</td><td><code>jq . data.json</code></td></tr>
    <tr><td>PHP</td><td><code>json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)</code></td></tr>
    <tr><td>Go</td><td><code>json.MarshalIndent(v, "", "  ")</code></td></tr>
    <tr><td>Java (Jackson)</td><td><code>mapper.writerWithDefaultPrettyPrinter().writeValueAsString(obj)</code></td></tr>
  </tbody>
</table>
<p>In JavaScript the third argument may also be a string, such as <code>'\\t'</code> for tab indentation, and the second argument can be an array of keys to keep only those fields in the output.</p>

<h2>Before and After</h2>
<p>A minified API response is one long line:</p>
<pre><code>{"id":7,"name":"Ana","roles":["admin","editor"],"address":{"city":"Lisbon","zip":"1100-148"}}</code></pre>
<p>Pretty printed with two spaces it becomes:</p>
<pre><code>{
  "id": 7,
  "name": "Ana",
  "roles": [
    "admin",
    "editor"
  ],
  "address": {
    "city": "Lisbon",
    "zip": "1100-148"
  }
}</code></pre>
<p>The data is identical. Only insignificant whitespace between tokens changed, which RFC 8259 explicitly allows.</p>

<h2>Pretty Print Only Works on Valid JSON</h2>
<p>Every formatter parses before it indents, so a single trailing comma or single-quoted string makes pretty printing fail. If your input will not format, run it through the <a href="/tools/json-validator">JSON validator</a> first to find the exact line, or read the <a href="/kb/json-errors">JSON syntax error reference</a>.</p>

<h2>When Not to Pretty Print</h2>
<p>Indentation adds roughly 10 to 30 percent to the byte size of a typical API payload before compression. Keep pretty printing for logs you read, config files in version control and debugging. For responses sent over the network, minify instead; see <a href="/kb/json-minification">JSON minification</a>.</p>

<h2>Private by Design</h2>
<p>Pasting tokens, customer records or internal API responses into a server-side formatter sends that data to someone else's machine. The <a href="/tools/json-formatter">JSON2X formatter</a> runs entirely in your browser, so the text you paste is never uploaded.</p>
    `,
    codeExample: `// Before Pretty Print:
{"id":1,"active":true}

// After Pretty Print:
{
  "id": 1,
  "active": true
}`,
    faqs: [
      { q: 'Is my data safe when using this pretty printer?', a: 'Yes! 100% of formatting happens locally in your browser.' },
      { q: 'What is the difference between pretty print and beautify?', a: 'None. Pretty print, beautify, prettify and format all mean adding line breaks and indentation to JSON without changing its data.' },
      { q: 'Should I use 2 or 4 spaces to pretty print JSON?', a: 'Two spaces is the most common default (npm, Prettier, most APIs). Four spaces is common in Python projects. Either is valid JSON.' }
    ]
  },
  {
    slug: 'json-minification',
    title: 'JSON Minification — How Stripping Whitespace Cuts Size',
    h1: 'Minifying & Compressing JSON Payloads',
    category: 'Performance',
    metaDesc: 'How JSON minification removes whitespace, newlines, and indentation to cut API payload size by up to 40%, with before-and-after examples you can copy.',
    primaryTool: 'json-minifier',
    keywords: 'json minifier, minify json online, json whitespace removal, compress json api',
    answer: 'JSON minification removes the whitespace that RFC 8259 treats as insignificant (spaces, tabs and line breaks between tokens) without touching data. It typically cuts uncompressed size by 10 to 40 percent; with gzip or Brotli enabled the extra saving is smaller but still free.',
    dateModified: '2026-12-11',
    content: `
      <h2>Minifying JSON for Production Endpoints</h2>
      <p>JSON minification strips non-essential spaces, tabs, and newlines without altering data semantics, resulting in smaller network payloads and faster HTTP transfer rates.</p>
      <h3>Benefits of JSON Minification:</h3>
      <ul>
        <li>Reduces HTTP response body size by 20% to 40%.</li>
        <li>Decreases network transfer time for mobile clients.</li>
        <li>Optimizes storage footprint in document databases like MongoDB and CouchDB.</li>
      </ul>
<h2>What Minification Removes, and What It Keeps</h2>
<p>A minifier parses the document and writes it back with no whitespace between tokens. It never changes:</p>
<ul>
  <li>whitespace <strong>inside strings</strong>, such as <code>"New York"</code>;</li>
  <li>key names, key order or values;</li>
  <li>number formatting, except that re-serialising may normalise forms like <code>1.0</code> to <code>1</code>, which is the same JSON number.</li>
</ul>
<pre><code>// Before: 63 bytes
{
  "id": 7,
  "name": "New York",
  "tags": [ "a", "b" ]
}

// After: 40 bytes
{"id":7,"name":"New York","tags":["a","b"]}</code></pre>

<h2>Minify in Code</h2>
<table>
  <thead><tr><th>Environment</th><th>Command</th></tr></thead>
  <tbody>
    <tr><td>JavaScript</td><td><code>JSON.stringify(JSON.parse(text))</code></td></tr>
    <tr><td>Python</td><td><code>json.dumps(obj, separators=(",", ":"))</code></td></tr>
    <tr><td>jq</td><td><code>jq -c . in.json</code></td></tr>
    <tr><td>PHP</td><td><code>json_encode($data)</code> (compact by default)</td></tr>
  </tbody>
</table>
<p>Note Python's default <code>json.dumps</code> output adds a space after each comma and colon; pass <code>separators</code> for truly compact output.</p>

<h2>Minification and Compression Work Together</h2>
<p>HTTP compression (gzip, Brotli) shrinks JSON far more than minification does, because it removes repetition such as repeated key names. Minifying first still helps: there are fewer bytes to compress, the uncompressed size held in memory is smaller, and parsing is slightly faster. Measured comparisons are in the <a href="/blog/json-minification-benchmarks-network-savings">JSON minification benchmarks</a>, and the interaction is explained in <a href="/docs/json-minification-performance">JSON minification performance</a>.</p>

<h2>When to Minify and When Not To</h2>
<table>
  <thead><tr><th>Use case</th><th>Minify?</th></tr></thead>
  <tbody>
    <tr><td>API responses</td><td>Yes</td></tr>
    <tr><td>JSON embedded in HTML or bundled into JavaScript</td><td>Yes</td></tr>
    <tr><td>Message queues, caches, database columns</td><td>Yes</td></tr>
    <tr><td>Config files in version control</td><td>No: readable diffs matter more</td></tr>
    <tr><td>Logs people read directly</td><td>Usually no, or use one compact object per line (NDJSON)</td></tr>
  </tbody>
</table>

<h2>Going Back</h2>
<p>Minification is fully reversible in practice: any formatter restores readable indentation. Paste minified JSON into the <a href="/tools/json-formatter">JSON formatter</a> to expand it, or into the <a href="/tools/json-minifier">JSON minifier</a> to compress it and see the exact bytes saved.</p>
    `,
    codeExample: `// Minifying JSON string in JavaScript
const minified = JSON.stringify(JSON.parse(rawJson));`,
    faqs: [
      { q: 'Does minifying JSON change the data structure?', a: 'No. Minification only removes extra whitespace and newlines while keeping all keys, values, and array order intact.' },
      { q: 'Can I unminify or format minified JSON later?', a: 'Yes! Use our free JSON Formatter tool to restore indentation and pretty print any minified JSON.' },
      { q: 'How do I minify JSON in Python?', a: 'Use json.dumps(obj, separators=(",", ":")). The default separators add spaces after commas and colons.' },
      { q: 'Is minified JSON still valid JSON?', a: 'Yes. Whitespace between tokens is optional in RFC 8259, so minified JSON parses to exactly the same data.' }
    ]
  },
  {
    slug: 'json-diff-checker',
    title: 'JSON Diff Checker Guide — Compare Objects Structurally',
    h1: 'Comparing & Diffing JSON Documents',
    category: 'Comparison',
    metaDesc: 'Compare two JSON objects or files without false positives: ignore key order, spot added, deleted, and changed values, and diff API responses side by side.',
    primaryTool: 'json-diff',
    keywords: 'json diff, compare json online, json difference checker, deep json diff, unordered json compare',
    answer: 'A JSON diff compares two documents by structure rather than by text: it ignores formatting and key order, then reports each added, removed and changed value with its path, such as $.user.email. Arrays are compared by position unless items are matched by an ID.',
    dateModified: '2026-12-11',
    content: `
      <h2>Visual JSON Diff & Delta Inspection</h2>
      <p>Debugging API regression errors requires precise comparison between expected and actual JSON payloads. A visual diff tool highlights exact field level modifications.</p>
      <h3>Key Diff Features:</h3>
      <ul>
        <li>Side-by-side split view and unified line-by-line view.</li>
        <li>Order-insensitive object key comparison.</li>
        <li>Deep nested array element delta detection.</li>
      </ul>
<h2>Text Diff vs Structural Diff</h2>
<p>A line-based diff such as <code>git diff</code> flags every line that moved, so reformatting a file or reordering keys produces a wall of false changes. A structural (semantic) JSON diff parses both documents first, so these are treated as identical:</p>
<pre><code>{"id": 1, "name": "Ana"}

{
  "name": "Ana",
  "id": 1
}</code></pre>

<h2>The Three Kinds of Change</h2>
<table>
  <thead><tr><th>Change</th><th>Example path</th><th>Meaning</th></tr></thead>
  <tbody>
    <tr><td>Added</td><td><code>$.user.phone</code></td><td>Present only in the right document</td></tr>
    <tr><td>Removed</td><td><code>$.user.fax</code></td><td>Present only in the left document</td></tr>
    <tr><td>Changed</td><td><code>$.order.total</code>: 99 → 105</td><td>Same path, different value</td></tr>
    <tr><td>Type change</td><td><code>$.id</code>: 7 → "7"</td><td>Same path, different JSON type, often a breaking API change</td></tr>
  </tbody>
</table>

<h2>How Arrays Are Compared</h2>
<p>Arrays are the hard part. Compared by index, inserting one item at the start marks every following item as changed. Better strategies:</p>
<ul>
  <li><strong>Match by key:</strong> pair array items by an <code>id</code> field, then diff each pair. Best for lists of records.</li>
  <li><strong>Longest common subsequence:</strong> finds the minimal set of inserts and deletes, like a text diff but per element.</li>
  <li><strong>Order-insensitive:</strong> treat the array as a set when order carries no meaning, such as a list of tags.</li>
</ul>
<p>The algorithms are compared in <a href="/docs/structural-json-diffing-algorithms">structural JSON diffing algorithms</a>.</p>

<h2>Practical Uses</h2>
<ul>
  <li><strong>API regression testing:</strong> compare a response from staging with one from production after a deploy.</li>
  <li><strong>Breaking-change review:</strong> diff responses from two API versions; removed fields and type changes break clients. See <a href="/kb/tools/json-diff-api-versions">API version JSON diff</a>.</li>
  <li><strong>Config drift:</strong> compare a Kubernetes or Terraform JSON export with the committed version.</li>
  <li><strong>Snapshot tests:</strong> review exactly which fields changed when a snapshot fails.</li>
</ul>

<h2>Ignoring Noise</h2>
<p>Timestamps, request IDs and generated UUIDs change on every call and drown out real differences. Remove or mask those paths before comparing. Also watch numbers: <code>1.0</code> and <code>1</code> are the same JSON number to most parsers, but a strict text comparison would call them different.</p>

<h2>Diff in Code</h2>
<p>In tests, compare parsed values rather than strings: <code>assert.deepStrictEqual(actual, expected)</code> in Node.js or <code>assert a == b</code> on dicts in Python both ignore key order. To see the differences side by side and colour-coded, paste both documents into the <a href="/tools/json-diff">JSON diff tool</a>; nothing is uploaded.</p>
    `,
    codeExample: `// Sample Diff Output Concept
- "status": "pending"
+ "status": "completed"`,
    faqs: [
      { q: 'Can I compare JSON objects if key ordering is different?', a: 'Yes! Our JSON Diff tool normalizes key ordering before computing deltas.' },
      { q: 'Does JSON diff care about key order?', a: 'A structural JSON diff does not, because JSON objects are unordered. A plain text diff does, which is why it reports false changes after reformatting.' },
      { q: 'How do I compare JSON arrays when items move?', a: 'Match items by a stable key such as id before comparing, or use an order-insensitive comparison if order has no meaning.' }
    ]
  },
  {
    slug: 'json-to-csv-guide',
    title: 'JSON to CSV for Excel — Export & Flatten Nested Data',
    h1: 'Converting JSON Arrays to CSV',
    category: 'Conversion',
    metaDesc: 'Export JSON arrays to CSV files that open cleanly in Excel, Google Sheets, and analytics tools: flatten nested objects and pick the right delimiter.',
    primaryTool: 'json-to-csv',
    keywords: 'json to csv, convert json to csv, json array to csv, json excel converter, download json csv',
    answer: 'To convert JSON to CSV, take an array of objects, use the union of their keys as the header row, flatten nested objects into dot-notation columns such as address.city, and decide how arrays are stored. Escape commas, quotes and line breaks per RFC 4180.',
    dateModified: '2026-12-11',
    content: `
      <h2>Flattening JSON for Spreadsheet Analytics</h2>
      <p>JSON is ideal for hierarchical data, but tabular analysis requires flat CSV format. Converting JSON arrays to CSV enables instant import into Excel and Google Sheets.</p>
<h2>What Shape of JSON Converts Cleanly</h2>
<p>CSV is a table, so the ideal input is an array of flat objects with the same keys:</p>
<pre><code>[
  { "id": 1, "name": "Ana", "city": "Lisbon" },
  { "id": 2, "name": "Ben", "city": "Austin" }
]</code></pre>
<p>A single object becomes one row. Objects with different keys are still convertible: the header is the union of all keys, and missing values become empty cells.</p>

<h2>Flattening Nested Objects</h2>
<p>Nested objects are flattened into dot-notation columns:</p>
<table>
  <thead><tr><th>JSON</th><th>CSV columns</th></tr></thead>
  <tbody>
    <tr><td><code>{"user": {"name": "Ana", "address": {"city": "Lisbon"}}}</code></td><td><code>user.name</code>, <code>user.address.city</code></td></tr>
  </tbody>
</table>
<p>Dot notation is reversible: a converter that reads <code>user.address.city</code> can rebuild the nested object later.</p>

<h2>Three Ways to Handle Arrays</h2>
<ol>
  <li><strong>Join into one cell:</strong> <code>"tags": ["a", "b"]</code> becomes <code>a|b</code> or <code>a, b</code>. Simple, but filtering in a spreadsheet is harder.</li>
  <li><strong>Index columns:</strong> <code>tags.0</code>, <code>tags.1</code>. Fine for short fixed-length arrays; very wide for long ones.</li>
  <li><strong>One row per item:</strong> an order with three line items becomes three rows, each repeating the order's fields. Best for analysis in Excel, pandas or SQL, but row counts change.</li>
</ol>

<h2>Escaping Rules</h2>
<p>Per RFC 4180, any value containing a comma, a double quote or a line break is wrapped in double quotes, and inner quotes are doubled: <code>She said "hi"</code> becomes <code>"She said ""hi"""</code>. Converters that skip this produce files that open with shifted columns.</p>

<h2>Opening the CSV in Excel</h2>
<ul>
  <li><strong>Accents and non-Latin text look garbled:</strong> save as UTF-8 with a byte order mark, which Excel uses to detect the encoding. The <a href="/tools/json-to-csv">JSON to CSV converter</a> has a UTF-8 BOM option.</li>
  <li><strong>Everything lands in column A:</strong> your Excel locale expects semicolons. Export with <code>;</code> as the delimiter.</li>
  <li><strong>Long IDs turn into 1.23E+18:</strong> Excel converts long numbers to floating point. Import the column as text with Data, From Text/CSV.</li>
</ul>

<h2>Code Equivalents</h2>
<pre><code># Python with pandas: flattens nested objects with "." separators
import pandas as pd, json
df = pd.json_normalize(json.load(open('data.json')))
df.to_csv('data.csv', index=False)</code></pre>
<p>For more detail on flattening rules, see <a href="/docs/json-to-csv-flattening-mechanics">JSON to CSV flattening mechanics</a>, and for the reverse direction, the <a href="/kb/csv-to-json-guide">CSV to JSON guide</a>.</p>
    `,
    codeExample: `// JSON Input:
[{"name": "Alice", "score": 95}, {"name": "Bob", "score": 88}]

// CSV Output:
name,score
Alice,95
Bob,88`,
    faqs: [
      { q: 'How are nested objects handled during CSV conversion?', a: 'Nested object keys are flattened into dot-separated column headers (e.g. user.address.city).' },
      { q: 'How do I convert nested JSON to CSV?', a: 'Flatten nested objects into dot-notation columns (user.address.city) and choose how to store arrays: joined into one cell, as indexed columns, or as one row per item.' },
      { q: 'Why does my CSV show strange characters in Excel?', a: 'Excel guessed the wrong encoding. Export the CSV as UTF-8 with a byte order mark (BOM).' }
    ]
  },
  {
    slug: 'csv-to-json-guide',
    title: 'CSV to JSON Guide — Headers, Delimiters & Typed Values',
    h1: 'Converting CSV Spreadsheets to JSON',
    category: 'Conversion',
    metaDesc: 'Parse CSV into JSON arrays of objects: header detection, comma, semicolon, and tab delimiters, quoted fields, and typed numbers and booleans.',
    primaryTool: 'csv-to-json',
    keywords: 'csv to json, convert csv to json, csv file to json array, parse csv online',
    answer: 'To convert CSV to JSON, read the header row as keys, turn each following row into an object, and convert values to real types: numbers, booleans and null instead of strings. Quoted fields, embedded commas and line breaks follow RFC 4180.',
    dateModified: '2026-12-11',
    content: `
      <h2>Parsing Tabular CSV into JSON Objects</h2>
      <p>Transform raw CSV data exported from databases or spreadsheets into clean JSON arrays for API payloads and frontend components.</p>
<h2>From Rows to Objects</h2>
<p>The standard mapping makes the first row the keys and every other row an object, giving an array of objects:</p>
<pre><code>id,name,active,score
1,Ana,true,9.5
2,"Smith, John",false,</code></pre>
<p>becomes</p>
<pre><code>[
  { "id": 1, "name": "Ana", "active": true, "score": 9.5 },
  { "id": 2, "name": "Smith, John", "active": false, "score": null }
]</code></pre>

<h2>RFC 4180 Rules That Trip Up Naive Parsers</h2>
<ul>
  <li>A field containing a comma, a double quote or a line break must be wrapped in double quotes, as in <code>"Smith, John"</code>.</li>
  <li>A double quote inside a quoted field is written twice: <code>"He said ""hi"""</code>.</li>
  <li>A quoted field may contain a line break, so one record can span several physical lines.</li>
</ul>
<p>Because of these rules, splitting each line on commas breaks real-world files. Use a proper CSV parser, such as Python's <code>csv</code> module, Papa Parse in JavaScript, or the <a href="/tools/csv-to-json">CSV to JSON converter</a>.</p>

<h2>Type Inference</h2>
<p>CSV has no types: every value is text. A good converter infers them:</p>
<table>
  <thead><tr><th>CSV value</th><th>JSON value</th><th>Watch out for</th></tr></thead>
  <tbody>
    <tr><td><code>42</code>, <code>9.5</code></td><td>number</td><td>Leading zeros: ZIP code <code>02134</code> or phone numbers must stay strings</td></tr>
    <tr><td><code>true</code>, <code>false</code></td><td>boolean</td><td><code>yes</code>/<code>no</code> and <code>1</code>/<code>0</code> are ambiguous</td></tr>
    <tr><td>empty</td><td><code>null</code> or <code>""</code></td><td>Decide which your consumer expects</td></tr>
    <tr><td><code>2026-12-11</code></td><td>string</td><td>JSON has no date type; keep ISO 8601 strings</td></tr>
    <tr><td><code>12345678901234567890</code></td><td>string</td><td>Integers beyond 2<sup>53</sup> − 1 lose precision as JSON numbers</td></tr>
  </tbody>
</table>

<h2>Delimiters and Encodings</h2>
<p>Not every "CSV" uses commas. Excel in many European locales writes semicolons, and TSV files use tabs. Files exported from Excel may start with a UTF-8 byte order mark that ends up glued to the first header name (<code>\\uFEFFid</code>) unless it is stripped. The JSON2X converter auto-detects the delimiter and removes a leading BOM.</p>

<h2>Header Names Become Keys</h2>
<p>Headers like <code>First Name</code> or <code>Price (USD)</code> are valid JSON keys but awkward in code. Consider normalising them to <code>firstName</code> or <code>price_usd</code>. Duplicate header names are a common source of silent data loss, because the later column overwrites the earlier one in each object.</p>

<h2>Going the Other Way</h2>
<p>To turn JSON back into a spreadsheet, see the <a href="/kb/json-to-csv-guide">JSON to CSV guide</a>. For the parsing rules in depth, read <a href="/docs/csv-to-json-parsing-and-type-inference">CSV to JSON parsing and type inference</a>.</p>
    `,
    codeExample: `// CSV Input:
id,product,price
101,Widget A,19.99

// JSON Output:
[
  { "id": 101, "product": "Widget A", "price": 19.99 }
]`,
    faqs: [
      { q: 'Does CSV to JSON preserve numeric and boolean data types?', a: 'Yes! Numbers and booleans are parsed into true JSON primitives rather than quoted strings.' },
      { q: 'How do I keep leading zeros when converting CSV to JSON?', a: 'Treat that column as text. Turn off number inference for it, or quote the values, so 02134 stays the string "02134".' },
      { q: 'Can CSV to JSON produce nested objects?', a: 'Yes, if headers use dot notation such as address.city. A converter that unflattens dot-notation keys rebuilds the nested object.' }
    ]
  },
  {
    slug: 'json-unescape-fixer',
    title: 'Unescape JSON Strings — Fix Double-Escaped Backslashes',
    h1: 'Escaping & Unescaping JSON Strings',
    category: 'Fixing',
    metaDesc: 'Fix double-escaped JSON strings, strip unnecessary backslashes, unwrap stringified payloads from logs, and escape quote characters correctly.',
    primaryTool: 'json-formatter',
    keywords: 'json unescape, remove backslashes json, json escape quotes, json fixer online',
    answer: 'Double-escaped JSON is JSON that was serialised twice, so it appears as a quoted string full of backslashes such as "{\\"id\\":1}". Fix it by parsing twice: the first JSON.parse returns the inner string, the second returns the object.',
    dateModified: '2026-12-11',
    content: `
      <h2>Handling Escaped Strings in JSON</h2>
      <p>Stringified JSON inside log payloads often contains double-escaped backslashes (<code>\\\\\"</code>). Unescaping restores valid JSON structures.</p>
<h2>How Double Escaping Happens</h2>
<p>The usual cause is calling <code>JSON.stringify</code> (or <code>json.dumps</code>) on data that is already a JSON string. The first call produces <code>{"id":1}</code>. The second call treats that text as an ordinary string, wraps it in quotes and escapes every inner quote, giving <code>"{\\"id\\":1}"</code>. The same thing happens when a logging library serialises a message that already contains JSON, or when a JSON document is stored inside a string column and exported as JSON again.</p>

<h2>Fixing It in Code</h2>
<pre><code>// JavaScript: parse until you reach a non-string
let value = JSON.parse(raw);
while (typeof value === 'string') value = JSON.parse(value);

# Python
import json
value = json.loads(raw)
while isinstance(value, str):
    value = json.loads(value)</code></pre>
<p>Loop with a limit in production code, because a plain string that happens to look like JSON would otherwise be parsed when you did not intend it.</p>

<h2>Escaped vs Double-Escaped</h2>
<table>
  <thead><tr><th>What you see</th><th>What it is</th><th>Fix</th></tr></thead>
  <tbody>
    <tr><td><code>{"msg": "say \\"hi\\""}</code></td><td>Normal JSON with an escaped quote inside a string</td><td>Nothing; this is correct</td></tr>
    <tr><td><code>"{\\"id\\":1}"</code></td><td>A JSON object serialised as a string</td><td>Parse twice</td></tr>
    <tr><td><code>"{\\\\\\"id\\\\\\":1}"</code></td><td>Serialised three times</td><td>Parse three times, then fix the source</td></tr>
    <tr><td><code>{\\"id\\":1}</code> with no outer quotes</td><td>Escaped text copied from a log or debugger</td><td>Wrap in quotes, then parse twice</td></tr>
  </tbody>
</table>

<h2>Fix the Producer, Not Just the Consumer</h2>
<p>Unescaping on the reading side is a workaround. Find where the extra serialisation happens and remove it: pass objects, not strings, to your HTTP client or logger. In Express, <code>res.json(obj)</code> serialises for you, so <code>res.json(JSON.stringify(obj))</code> double-escapes. In Python's <code>requests</code>, use <code>json=obj</code>, not <code>data=json.dumps(obj)</code> combined with a second encode.</p>

<h2>Unescaping in the Browser</h2>
<p>For one-off debugging, paste the escaped string into the <a href="/tools/json-formatter">JSON formatter</a>. It detects a JSON document wrapped in a string, unescapes it and pretty prints the result locally. The full list of escape sequences JSON allows is in <a href="/kb/json-escaping">JSON escaping rules</a>.</p>
    `,
    codeExample: `// Escaped String:
"{\\"name\\": \\"Alice\\"}"

// Unescaped Valid JSON:
{
  "name": "Alice"
}`,
    faqs: [
      { q: 'How do I unescape double-escaped JSON?', a: 'Paste your escaped string into our JSON Formatter tool and click Unescape.' },
      { q: 'Why does my JSON have backslashes before every quote?', a: 'It was serialised twice, so the whole document became a string. Parse it twice, and remove the extra JSON.stringify or json.dumps call where it was produced.' },
      { q: 'Is a backslash before a quote ever correct in JSON?', a: 'Yes. Inside a string value, a literal double quote must be written as \\". That is normal escaping, not double escaping.' }
    ]
  },
  {
    slug: 'json-editors-plugins',
    title: 'Format JSON in VS Code, Notepad++ & IDEs — Shortcuts',
    h1: 'JSON Formatting for VSCode, Notepad++, Chrome & IDEs',
    category: 'Editors & Plugins',
    metaDesc: 'Format JSON in VS Code, Notepad++, Sublime Text, IntelliJ, and Chrome DevTools: the shortcuts and plugins that work, plus a no-install browser option.',
    primaryTool: 'json-formatter',
    keywords: 'json formatter vscode, json formatter notepad++, json formatter chrome extension, json formatter edge extension, json formatting shortcuts',
    answer: 'VS Code formats JSON with Shift+Alt+F (Windows, Linux) or Shift+Option+F (macOS). Notepad++ needs the JSTool or JSON Viewer plugin, Sublime Text uses the Pretty JSON package, JetBrains IDEs use Ctrl+Alt+L (Cmd+Option+L on macOS), and Vim can pipe through jq with :%!jq .',
    dateModified: '2026-12-11',
    content: `
      <h2>Formatting JSON across Popular Code Editors & Extensions</h2>
      <p>Whether you work in Visual Studio Code, Notepad++, Sublime Text, IntelliJ IDEA, or Chrome Browser extensions, formatting JSON accurately keeps your API workflows clean.</p>
      <h3>Editor Shortcuts & Workflow Tips:</h3>
      <ul>
        <li><strong>VSCode:</strong> Press <code>Shift + Alt + F</code> (Windows/Linux) or <code>Shift + Option + F</code> (Mac) to format open JSON documents.</li>
        <li><strong>Notepad++:</strong> Install the JSTool plugin or use JSON Viewer plugin from Plugin Admin to format raw payloads.</li>
        <li><strong>Browser Extensions:</strong> Use JSON2X for 100% private, client-side formatting without sending sensitive payload data to external servers.</li>
      </ul>
<h2>Shortcuts by Editor</h2>
<table>
  <thead><tr><th>Editor</th><th>Format JSON</th><th>Notes</th></tr></thead>
  <tbody>
    <tr><td>VS Code</td><td><kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> / <kbd>Shift</kbd>+<kbd>Option</kbd>+<kbd>F</kbd></td><td>Built in; uses Prettier if installed and set as default formatter</td></tr>
    <tr><td>JetBrains (IntelliJ, WebStorm, PyCharm)</td><td><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>L</kbd> / <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>L</kbd></td><td>Reformat Code; indent set under Code Style, JSON</td></tr>
    <tr><td>Notepad++</td><td>Plugins, JSTool, JSFormat (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>M</kbd>)</td><td>Install JSTool or JSON Viewer from Plugins Admin</td></tr>
    <tr><td>Sublime Text</td><td><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>J</kbd> / <kbd>Cmd</kbd>+<kbd>Ctrl</kbd>+<kbd>J</kbd></td><td>Pretty JSON package via Package Control</td></tr>
    <tr><td>Vim / Neovim</td><td><code>:%!jq .</code></td><td>Needs jq installed; <code>:%!python -m json.tool</code> also works</td></tr>
    <tr><td>Emacs</td><td><code>M-x json-pretty-print-buffer</code></td><td>Built in</td></tr>
  </tbody>
</table>

<h2>VS Code Settings Worth Changing</h2>
<pre><code>// settings.json
{
  "[json]": {
    "editor.defaultFormatter": "vscode.json-language-features",
    "editor.formatOnSave": true,
    "editor.tabSize": 2
  },
  "json.schemas": [
    { "fileMatch": ["/config/*.json"], "url": "./schemas/config.schema.json" }
  ]
}</code></pre>
<p>Mapping a JSON Schema with <code>json.schemas</code> gives you autocomplete, hover documentation and red squiggles for invalid values in your own config files. Many common files, such as <code>package.json</code> and <code>tsconfig.json</code>, get schemas automatically from SchemaStore.</p>

<h2>JSON with Comments (JSONC)</h2>
<p>VS Code's own settings and <code>tsconfig.json</code> accept comments and trailing commas because they are parsed as JSONC, not JSON. That is why a comment works in <code>tsconfig.json</code> but breaks <code>package.json</code>. Never copy JSONC into an API request or a strict parser.</p>

<h2>In the Browser</h2>
<p>Chrome and Edge show a "pretty print" toggle for JSON responses opened directly in a tab, and Firefox has a full JSON viewer with filtering built in. Viewer extensions can be convenient, but some request permission to read every page you visit. Check the permissions an extension asks for before installing it, especially if you open API responses that contain tokens.</p>

<h2>On the Command Line</h2>
<pre><code>jq . data.json                  # pretty print
jq -c . data.json               # minify
jq -S . data.json               # sort keys
python -m json.tool data.json   # no install needed if Python is present</code></pre>

<p>When you are not in an editor, paste JSON into the <a href="/tools/json-formatter">JSON2X formatter</a>; it runs locally in your browser. For indentation choices and conventions, see <a href="/kb/json-formatting">the JSON formatting guide</a>.</p>
    `,
    codeExample: `// VSCode settings.json for automatic JSON formatting:
{
  "[json]": {
    "editor.defaultFormatter": "vscode.json-language-features",
    "editor.formatOnSave": true
  }
}`,
    faqs: [
      { q: 'What is the shortcut to format JSON in VSCode?', a: 'Press Shift + Alt + F on Windows or Shift + Option + F on macOS.' },
      { q: 'Is it safe to paste API keys into online Chrome JSON extensions?', a: 'Only if the extension runs 100% locally without network telemetry. JSON2X guarantees zero network calls.' },
      { q: 'Why can tsconfig.json have comments but package.json cannot?', a: 'TypeScript parses tsconfig.json as JSONC (JSON with comments). npm parses package.json as strict JSON, so comments make it invalid.' },
      { q: 'How do I format JSON in IntelliJ IDEA?', a: 'Press Ctrl+Alt+L on Windows and Linux or Cmd+Option+L on macOS (Code, Reformat Code).' }
    ]
  },
  {
    slug: 'programming-languages-json',
    title: 'JSON in 6 Languages — Python, JS, Java, C#, Go & Rust',
    h1: 'JSON Developer Guide for Python, JavaScript, Java & C#',
    category: 'Languages',
    metaDesc: 'Parse, serialize, and pretty print JSON in Python, JavaScript, Java, C#, Go, and Rust. Side-by-side copy-paste snippets for each standard library.',
    primaryTool: 'json-validator',
    keywords: 'json formatter python, json formatter javascript, json formatter java, json formatter c#, json formatter golang, json dumps pretty',
    answer: 'Every major language parses and writes JSON with a standard or de facto library: JSON.parse and JSON.stringify in JavaScript, json in Python, Jackson in Java, System.Text.Json in C#, encoding/json in Go, serde_json in Rust and json_decode and json_encode in PHP.',
    dateModified: '2026-12-11',
    content: `
      <h2>Native JSON Libraries across Modern Languages</h2>
      <p>Every major backend language provides native or standard libraries for serializing, parsing, and formatting JSON structures.</p>
      <h3>Language Snippets:</h3>
      <ul>
        <li><strong>Python:</strong> Use <code>json.dumps(data, indent=2)</code> for pretty-printing.</li>
        <li><strong>JavaScript / Node.js:</strong> Use <code>JSON.stringify(data, null, 2)</code> for formatted output.</li>
        <li><strong>Java:</strong> Use Jackson's <code>ObjectMapper().writerWithDefaultPrettyPrinter()</code>.</li>
        <li><strong>C# / .NET:</strong> Use <code>JsonSerializer.Serialize(obj, new JsonSerializerOptions { WriteIndented = true })</code>.</li>
      </ul>
<h2>Parse and Serialize, Side by Side</h2>
<table>
  <thead><tr><th>Language</th><th>Parse</th><th>Serialize</th><th>Library</th></tr></thead>
  <tbody>
    <tr><td>JavaScript</td><td><code>JSON.parse(text)</code></td><td><code>JSON.stringify(obj)</code></td><td>Built in</td></tr>
    <tr><td>Python</td><td><code>json.loads(text)</code></td><td><code>json.dumps(obj)</code></td><td>Standard library</td></tr>
    <tr><td>Java</td><td><code>mapper.readValue(text, T.class)</code></td><td><code>mapper.writeValueAsString(obj)</code></td><td>Jackson</td></tr>
    <tr><td>C#</td><td><code>JsonSerializer.Deserialize&lt;T&gt;(text)</code></td><td><code>JsonSerializer.Serialize(obj)</code></td><td>System.Text.Json</td></tr>
    <tr><td>Go</td><td><code>json.Unmarshal(b, &amp;v)</code></td><td><code>json.Marshal(v)</code></td><td>encoding/json</td></tr>
    <tr><td>Rust</td><td><code>serde_json::from_str(&amp;s)</code></td><td><code>serde_json::to_string(&amp;v)</code></td><td>serde_json</td></tr>
    <tr><td>PHP</td><td><code>json_decode($s, true)</code></td><td><code>json_encode($v)</code></td><td>Built in</td></tr>
  </tbody>
</table>

<h2>Differences That Cause Bugs Between Languages</h2>
<ul>
  <li><strong>Big integers.</strong> JavaScript numbers are 64-bit floats, exact only up to 9,007,199,254,740,991. A Java or Go <code>long</code> ID above that changes silently in the browser. Send such IDs as strings.</li>
  <li><strong>Decimals.</strong> <code>0.1 + 0.2</code> style rounding appears in every language that maps JSON numbers to floats. Python's <code>json.loads(text, parse_float=Decimal)</code> and Jackson's <code>USE_BIG_DECIMAL_FOR_FLOATS</code> keep exact decimals.</li>
  <li><strong>NaN and Infinity.</strong> Python writes them by default; most other parsers reject them.</li>
  <li><strong>Non-ASCII output.</strong> Python escapes non-ASCII as <code>\\u00fc</code> unless you pass <code>ensure_ascii=False</code>; PHP escapes unless you pass <code>JSON_UNESCAPED_UNICODE</code>.</li>
  <li><strong>Key case.</strong> C# and Go map JSON keys to capitalised fields with different rules; Java uses getter names. Configure naming policies explicitly instead of relying on defaults.</li>
  <li><strong>Unknown fields.</strong> Jackson fails on them by default, Go and System.Text.Json ignore them.</li>
</ul>

<h2>Language Guides</h2>
<ul>
  <li><a href="/kb/json-in-javascript">JSON in JavaScript</a>, <a href="/kb/json-in-nodejs">Node.js</a>, <a href="/kb/json-in-react">React</a> and <a href="/kb/json-in-nextjs">Next.js</a></li>
  <li><a href="/kb/json-in-python">JSON in Python</a></li>
  <li><a href="/kb/json-in-java">JSON in Java</a> and <a href="/kb/json-in-csharp">C#</a></li>
  <li><a href="/kb/json-in-go">JSON in Go</a> and <a href="/kb/json-in-rust">Rust</a></li>
  <li><a href="/kb/json-in-php">JSON in PHP</a></li>
</ul>

<h2>Generate Types Instead of Writing Them</h2>
<p>Hand-written models drift from real payloads. Paste a sample response into the <a href="/tools/json-to-code">JSON to code generator</a> for Go structs, Rust serde structs or Python Pydantic models, or the <a href="/tools/typescript-generator">TypeScript generator</a> for interfaces, and validate the payload first with the <a href="/tools/json-validator">JSON validator</a>.</p>
    `,
    codeExample: `# Python JSON Pretty Print Example
import json

payload = {"name": "Alice", "role": "developer"}
pretty_json = json.dumps(payload, indent=2)
print(pretty_json)`,
    faqs: [
      { q: 'How do I pretty print JSON in Python?', a: 'Pass indent=2 or indent=4 to the json.dumps() function.' },
      { q: 'How do I stringify JSON in Node.js with indentation?', a: 'Pass null and 2 as the second and third parameters to JSON.stringify().' },
      { q: 'Which languages have JSON support built in?', a: 'JavaScript, Python, PHP, Go, Ruby and C# (.NET Core 3.0+) ship JSON support in the language or standard library. Java and Rust rely on libraries such as Jackson and serde_json.' },
      { q: 'Why do large IDs change when JSON moves from Java to JavaScript?', a: 'JavaScript stores numbers as 64-bit floats and loses precision above 2^53 - 1. Send 64-bit IDs as JSON strings.' }
    ]
  },
  {
    slug: 'json-tools-comparison',
    title: 'JSON Formatter vs Validator vs Diff — Which Tool When',
    h1: 'Comparing Online JSON Developer Utilities',
    category: 'Comparison',
    metaDesc: 'Compare JSON formatters, validators, minifiers, diff checkers, and schema generators: what each one catches, when to use it, and why client-side is safer.',
    primaryTool: 'json-formatter',
    keywords: 'json formatter online free, json formatter and validator, best json formatter, json diff checker, client side json tool',
    answer: 'Use a formatter to read JSON, a validator to find syntax errors, a minifier to shrink it for transport, a diff tool to compare two documents, a tree viewer to explore large files, JSONPath to extract values, and generators to turn samples into types or schemas.',
    dateModified: '2026-12-11',
    content: `
      <h2>Selecting the Right JSON Developer Utility</h2>
      <p>Choosing the proper JSON utility speeds up debugging, data transformation, and backend API integration.</p>
      <h3>Tool Purpose Matrix:</h3>
      <ul>
        <li><strong>JSON Formatter & Prettifier:</strong> Transforms raw or ugly JSON into human-readable code with syntax highlighting.</li>
        <li><strong>JSON Validator:</strong> Identifies exact syntax errors, unescaped quotes, and trailing commas down to line and column coordinates.</li>
        <li><strong>JSON Minifier:</strong> Removes unneeded whitespace and newlines for maximum API bandwidth efficiency.</li>
        <li><strong>JSON Diff:</strong> Performs side-by-side visual comparison between two JSON documents.</li>
      </ul>
<h2>Which Tool for Which Task</h2>
<table>
  <thead><tr><th>You want to…</th><th>Use</th><th>Output</th></tr></thead>
  <tbody>
    <tr><td>Read a minified API response</td><td><a href="/tools/json-formatter">Formatter</a></td><td>Indented, highlighted JSON</td></tr>
    <tr><td>Find why JSON will not parse</td><td><a href="/tools/json-validator">Validator</a></td><td>Error with line and column</td></tr>
    <tr><td>Shrink a payload</td><td><a href="/tools/json-minifier">Minifier</a></td><td>Compact JSON and bytes saved</td></tr>
    <tr><td>See what changed between two responses</td><td><a href="/tools/json-diff">Diff</a></td><td>Added, removed and changed paths</td></tr>
    <tr><td>Explore a large or deep file</td><td><a href="/tools/json-tree-viewer">Tree viewer</a></td><td>Collapsible tree with paths</td></tr>
    <tr><td>Pull specific values out</td><td><a href="/tools/jsonpath">JSONPath tester</a></td><td>Matching nodes</td></tr>
    <tr><td>Open data in Excel</td><td><a href="/tools/json-to-csv">JSON to CSV</a></td><td>CSV with flattened columns</td></tr>
    <tr><td>Type an API response</td><td><a href="/tools/typescript-generator">TypeScript generator</a></td><td>Interfaces</td></tr>
    <tr><td>Validate at runtime</td><td><a href="/tools/json-to-zod">JSON to Zod</a> or <a href="/tools/json-schema-generator">Schema generator</a></td><td>Zod schema or Draft-07 JSON Schema</td></tr>
    <tr><td>Create test data</td><td><a href="/tools/json-mock-generator">Mock generator</a></td><td>Realistic synthetic records</td></tr>
  </tbody>
</table>

<h2>Formatter vs Validator</h2>
<p>Both parse the input, so both fail on invalid JSON. The difference is what they are built to show. A formatter's job is readable output; a validator's job is a precise diagnosis: the exact character where parsing stopped, what was expected there and, often, a likely cause such as a trailing comma. Use the validator first when something is broken and the formatter once it parses.</p>

<h2>Minifier vs Compression</h2>
<p>A minifier removes whitespace from the text itself. HTTP compression (gzip or Brotli) is applied by the server during transfer and saves much more. Use both: minify what you send, and enable compression on the server. See <a href="/kb/json-minification">JSON minification</a>.</p>

<h2>Diff vs Text Compare</h2>
<p>A generic text compare flags reordered keys and reformatting as changes. A JSON diff parses both sides and compares values, so only real differences show. See <a href="/kb/json-diff-checker">comparing JSON documents</a>.</p>

<h2>What to Check Before Pasting Data into Any Online Tool</h2>
<ul>
  <li><strong>Where processing happens.</strong> Many online formatters send your text to a server. API tokens, customer records and internal payloads should only go into tools that run locally in the browser.</li>
  <li><strong>Size limits.</strong> Tools that parse on the main thread freeze on multi-megabyte files; ones that use Web Workers stay responsive.</li>
  <li><strong>Strictness.</strong> A lenient tool that silently accepts comments or trailing commas can hide errors your production parser will reject.</li>
</ul>
<p>Every JSON2X tool runs entirely in your browser; nothing you paste is uploaded. For a fuller comparison see <a href="/kb/tools/best-json-tool-online">the best JSON tools online</a>.</p>
    `,
    codeExample: `// Raw Input:
{"status":"ok","code":200}

// Formatted Output:
{
  "status": "ok",
  "code": 200
}`,
    faqs: [
      { q: 'Why choose JSON2X over other online JSON formatters?', a: 'JSON2X executes 100% locally in your browser with zero network calls, Web Worker speed, and zero advertising tracking.' },
      { q: 'What is the difference between a JSON formatter and a JSON validator?', a: 'Both parse JSON. A formatter outputs readable, indented JSON; a validator focuses on reporting exactly where and why invalid JSON fails to parse.' },
      { q: 'Are online JSON tools safe for sensitive data?', a: 'Only if they process data locally in the browser. Tools that send input to a server expose whatever you paste to that server.' }
    ]
  },
  {
    slug: 'json-to-yaml-guide',
    title: 'JSON to YAML Guide — Kubernetes, Compose & CI Configs',
    h1: 'Converting JSON to Clean YAML Configurations',
    category: 'Converters',
    metaDesc: 'Convert JSON API payloads into clean YAML 1.2 manifests for Kubernetes, Docker Compose, and Ansible. Indentation and quoting rules with examples.',
    primaryTool: 'json-to-yaml',
    keywords: 'json to yaml, convert json to yaml online, kubernetes json to yaml, docker compose yaml converter, json2yaml',
    answer: 'Converting JSON to YAML replaces braces and brackets with indentation: objects become key: value lines, arrays become "- " items, and strings are quoted only when needed. The data is the same, because YAML 1.2 is a superset of JSON, but watch for strings like yes, no, on and 1.10 that some YAML parsers reinterpret.',
    dateModified: '2026-12-11',
    content: `
      <h2>Automating JSON to YAML Conversion</h2>
      <p>YAML is the industry standard for DevOps and cloud-native infrastructure tooling. Converting JSON to YAML allows developers to generate Kubernetes deployment manifests, GitHub Actions workflows, and Docker Compose files directly from API data structures.</p>
      <h3>YAML Formatting Features:</h3>
      <ul>
        <li><strong>Clean Indentation:</strong> Strips redundant braces and brackets in favor of clean 2-space or 4-space hierarchy.</li>
        <li><strong>Block Scalar Formatting:</strong> Multiline strings convert to readable literal block scalars (<code>|</code>) or folded blocks (<code>></code>).</li>
        <li><strong>Zero Data Telemetry:</strong> Converts files completely in browser memory without sending infrastructure configs across the web.</li>
      </ul>
<h2>Side-by-Side Example</h2>
<pre><code>{
  "apiVersion": "apps/v1",
  "kind": "Deployment",
  "metadata": { "name": "web", "labels": { "app": "web" } },
  "spec": {
    "replicas": 3,
    "template": { "spec": { "containers": [ { "name": "web", "image": "nginx:1.27", "ports": [ { "containerPort": 80 } ] } ] } }
  }
}</code></pre>
<pre><code>apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  labels:
    app: web
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - containerPort: 80</code></pre>

<h2>Strings That Need Quotes</h2>
<p>A good converter quotes values that YAML would otherwise read as another type. These are the usual traps:</p>
<table>
  <thead><tr><th>JSON string</th><th>Unquoted YAML risk</th></tr></thead>
  <tbody>
    <tr><td><code>"yes"</code>, <code>"no"</code>, <code>"on"</code>, <code>"off"</code></td><td>YAML 1.1 parsers (PyYAML, older Go yaml.v2) read them as booleans; the "Norway problem" turns country code <code>NO</code> into <code>false</code></td></tr>
    <tr><td><code>"1.10"</code></td><td>Read as the number 1.1</td></tr>
    <tr><td><code>"0755"</code></td><td>Read as an octal number in YAML 1.1</td></tr>
    <tr><td><code>"null"</code>, <code>"~"</code></td><td>Read as null</td></tr>
    <tr><td><code>"2026-12-11"</code></td><td>Read as a date by some parsers</td></tr>
    <tr><td>Strings starting with <code>*</code>, <code>&amp;</code>, <code>!</code>, <code>@</code>, <code>%</code> or containing <code>: </code></td><td>Syntax errors or aliases</td></tr>
  </tbody>
</table>

<h2>Multi-Line Strings</h2>
<p>A JSON string with <code>\\n</code> characters can become a YAML block scalar, which is much easier to read in config files:</p>
<pre><code>script: |
  npm ci
  npm run build
  npm test</code></pre>
<p><code>|</code> keeps line breaks; <code>&gt;</code> folds them into spaces.</p>

<h2>Going the Other Way</h2>
<p>YAML features with no JSON equivalent are lost when converting YAML to JSON: comments, anchors and aliases (<code>&amp;defaults</code> and <code>*defaults</code>, which are expanded) and multiple documents separated by <code>---</code>. Keep the YAML file as the source of truth when people edit it.</p>

<h2>Where This Is Used</h2>
<ul>
  <li>Kubernetes manifests and Helm values</li>
  <li>Docker Compose files</li>
  <li>GitHub Actions, GitLab CI and other pipeline definitions</li>
  <li>OpenAPI specifications, which are often authored in YAML and served as JSON</li>
</ul>
<p>Convert in your browser with the <a href="/tools/json-to-yaml">JSON to YAML converter</a>. The serialization rules are detailed in <a href="/docs/json-to-yaml-serialization-rules">JSON to YAML 1.2 serialization</a>, and the formats are compared in <a href="/kb/json-vs-yaml">JSON vs YAML</a>.</p>
    `,
    codeExample: `# Generated YAML Configuration:
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  labels:
    tier: backend
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: gateway
          image: api-gateway:v2.8.0
          ports:
            - containerPort: 8080`,
    faqs: [
      { q: 'Is JSON valid YAML?', a: 'Yes! JSON is a strict subset of YAML 1.2, so every valid JSON document is structurally valid YAML.' },
      { q: 'Can I download the converted YAML as a .yaml file?', a: 'Yes. Use our 1-click Download button to export clean .yaml files directly.' },
      { q: 'Why did my YAML value NO become false?', a: 'YAML 1.1 parsers treat yes, no, on and off as booleans. Quote such strings, or use a YAML 1.2 parser.' },
      { q: 'Are comments kept when converting YAML to JSON?', a: 'No. JSON has no comments, so they are dropped.' }
    ]
  },
  {
    slug: 'json-to-xml-guide',
    title: 'JSON to XML Guide — SOAP, RSS & Enterprise Markup',
    h1: 'Converting JSON to Structured XML Documents',
    category: 'Converters',
    metaDesc: 'Convert JSON payloads to XML for SOAP, RSS, and enterprise systems: custom root elements, item tags, attributes, and XML declaration headers.',
    primaryTool: 'json-to-xml',
    keywords: 'json to xml, convert json to xml online, json to xml tree, soap xml payload, json2xml converter',
    answer: 'JSON converts to XML by turning each key into an element, wrapping the document in a single root element, repeating an element for each array item, and escaping &, < and > in text. Because XML has attributes and JSON does not, converters use a convention such as an @ prefix to mark keys that should become attributes.',
    dateModified: '2026-12-11',
    content: `
      <h2>Bridging JSON and XML in Enterprise Workflows</h2>
      <p>While REST and GraphQL APIs rely on JSON, many enterprise architectures, banking payment gateways, SOAP web services, and RSS feeds require XML formatting. Converting JSON to XML requires building structured hierarchical XML trees with proper closing tags and attribute mappings.</p>
      <h3>XML Conversion Features:</h3>
      <ul>
        <li><strong>Customizable Root & Item Tags:</strong> Define custom wrapper elements (e.g. <code>&lt;records&gt;</code> and <code>&lt;user&gt;</code>).</li>
        <li><strong>Attribute Prefixing:</strong> Keys prefixed with <code>@</code> automatically serialize as element attributes.</li>
        <li><strong>XML Header Options:</strong> Generates standard <code>&lt;?xml version="1.0" encoding="UTF-8"?&gt;</code> declarations.</li>
      </ul>
<h2>Side-by-Side Example</h2>
<pre><code>{
  "order": {
    "@id": "A-42",
    "customer": "Ana",
    "items": [ { "sku": "KB-101", "qty": 1 }, { "sku": "MS-220", "qty": 2 } ]
  }
}</code></pre>
<p>becomes</p>
<pre><code>&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;order id="A-42"&gt;
  &lt;customer&gt;Ana&lt;/customer&gt;
  &lt;items&gt;
    &lt;item&gt;&lt;sku&gt;KB-101&lt;/sku&gt;&lt;qty&gt;1&lt;/qty&gt;&lt;/item&gt;
    &lt;item&gt;&lt;sku&gt;MS-220&lt;/sku&gt;&lt;qty&gt;2&lt;/qty&gt;&lt;/item&gt;
  &lt;/items&gt;
&lt;/order&gt;</code></pre>

<h2>Mapping Decisions You Have to Make</h2>
<table>
  <thead><tr><th>JSON feature</th><th>XML options</th></tr></thead>
  <tbody>
    <tr><td>Multiple top-level keys</td><td>XML needs exactly one root, so wrap them in <code>&lt;root&gt;</code> or a name you choose</td></tr>
    <tr><td>Array</td><td>A wrapper element containing repeated item elements, or repeated elements with the array's key name</td></tr>
    <tr><td>Key starting with <code>@</code></td><td>An attribute on the parent element</td></tr>
    <tr><td><code>#text</code> key</td><td>The element's text content next to attributes</td></tr>
    <tr><td><code>null</code></td><td>Empty element <code>&lt;x/&gt;</code>, or <code>xsi:nil="true"</code> for schema-aware consumers</td></tr>
    <tr><td>Key that is not a valid XML name</td><td>Rename it: names cannot start with a digit or contain spaces</td></tr>
  </tbody>
</table>

<h2>Types Are Lost</h2>
<p>XML text has no types: <code>42</code>, <code>"42"</code> and <code>true</code> all become plain text. Converting back to JSON therefore cannot know whether <code>&lt;qty&gt;1&lt;/qty&gt;</code> was a number or a string, unless an XSD schema says so. A one-element array is also ambiguous on the way back, because it looks exactly like a single child element.</p>

<h2>Escaping</h2>
<p>Text and attribute values must escape <code>&amp;</code> as <code>&amp;amp;</code> and <code>&lt;</code> as <code>&amp;lt;</code>; <code>&gt;</code> and quotes in attributes are usually escaped too. Control characters other than tab, line feed and carriage return are not allowed in XML 1.0 at all, even escaped, so strip them from JSON strings before converting.</p>

<h2>Where XML Is Still Required</h2>
<ul>
  <li>SOAP web services and many banking, insurance and government integrations</li>
  <li>RSS and Atom feeds, sitemaps and Office Open XML documents</li>
  <li>Android layouts, Maven <code>pom.xml</code> and .NET project files</li>
</ul>
<p>Convert with custom root and item names, attribute prefixes and an XML declaration in the <a href="/tools/json-to-xml">JSON to XML converter</a>. The conventions are explained in <a href="/docs/json-to-xml-mapping-and-attributes">JSON to XML mapping and attributes</a>, and the formats are compared in <a href="/kb/json-vs-xml">JSON vs XML</a>.</p>
    `,
    codeExample: `<!-- Generated XML Document -->
<?xml version="1.0" encoding="UTF-8"?>
<root>
  <user id="usr_4021">
    <name>Elena Rostova</name>
    <email>elena@enterprise.org</email>
    <roles>
      <role>Architect</role>
      <role>Admin</role>
    </roles>
  </user>
</root>`,
    faqs: [
      { q: 'How does JSON to XML handle arrays?', a: 'Arrays are mapped to repeated child elements under a parent tag or named item wrapper.' },
      { q: 'Are special XML characters escaped?', a: 'Yes. Ampersands (&), angle brackets (< >), and quotes are properly escaped to prevent XML parse errors.' },
      { q: 'How do JSON arrays become XML?', a: 'Each array item becomes a repeated element, usually inside a wrapper element named after the array\'s key.' },
      { q: 'Can I convert XML back to the same JSON?', a: 'Not always. XML has no types and a single child looks the same as a one-item array, so a round trip can change numbers to strings and arrays to objects.' }
    ]
  },
  {
    slug: 'json-to-toml-guide',
    title: 'JSON to TOML Guide — Cargo, pyproject & Hugo Configs',
    h1: 'Transforming JSON into Clean TOML Documents',
    category: 'Converters',
    metaDesc: 'Convert JSON documents into TOML v1.0.0 for Rust Cargo.toml, Python pyproject.toml, and Hugo configs. Tables, arrays of tables, and nesting explained.',
    primaryTool: 'json-to-toml',
    keywords: 'json to toml, convert json to toml online, cargo toml generator, pyproject toml, toml configuration converter',
    answer: 'JSON maps to TOML almost one-to-one: top-level scalars become key = value lines, nested objects become [table] sections, and arrays of objects become [[array.of.tables]]. The main limits are that TOML has no null and requires the root to be an object.',
    dateModified: '2026-12-11',
    content: `
      <h2>Why Convert JSON to TOML?</h2>
      <p>TOML (Tom's Obvious Minimal Language) is engineered for clear, unambiguous human configuration files. Rust projects (<code>Cargo.toml</code>), Python packaging (<code>pyproject.toml</code>), and static site generators (Hugo) use TOML as their primary configuration standard.</p>
      <h3>TOML Transformation Rules:</h3>
      <ul>
        <li><strong>Root Properties:</strong> Primitive keys map directly to root key-value definitions.</li>
        <li><strong>Nested Tables:</strong> Nested objects transform into bracketed <code>[table.name]</code> headers.</li>
        <li><strong>Array of Tables:</strong> Object collections transform into double-bracketed <code>[[array.of.tables]]</code> blocks.</li>
      </ul>
<h2>Side-by-Side Example</h2>
<pre><code>{
  "name": "my-crate",
  "version": "0.1.0",
  "dependencies": { "serde": "1.0", "tokio": { "version": "1", "features": ["full"] } },
  "bin": [ { "name": "cli", "path": "src/main.rs" } ]
}</code></pre>
<p>becomes</p>
<pre><code>name = "my-crate"
version = "0.1.0"

[dependencies]
serde = "1.0"

[dependencies.tokio]
version = "1"
features = ["full"]

[[bin]]
name = "cli"
path = "src/main.rs"</code></pre>

<h2>Mapping Rules</h2>
<table>
  <thead><tr><th>JSON</th><th>TOML</th></tr></thead>
  <tbody>
    <tr><td>String, number, boolean</td><td>Same value: <code>key = "text"</code>, <code>key = 42</code>, <code>key = true</code></td></tr>
    <tr><td>Nested object</td><td><code>[parent.child]</code> table, or an inline table <code>{ a = 1 }</code></td></tr>
    <tr><td>Array of scalars</td><td><code>key = [1, 2, 3]</code></td></tr>
    <tr><td>Array of objects</td><td>Repeated <code>[[key]]</code> blocks</td></tr>
    <tr><td>ISO 8601 date string</td><td>Optionally a native TOML datetime, <code>2026-12-11T09:30:00Z</code></td></tr>
    <tr><td><code>null</code></td><td><strong>No equivalent.</strong> Omit the key</td></tr>
  </tbody>
</table>

<h2>Things That Do Not Convert</h2>
<ul>
  <li><strong>null values:</strong> TOML has no null, so converters drop the key. If "absent" and "null" mean different things to your program, handle that before converting.</li>
  <li><strong>A top-level array:</strong> a TOML document is always a table, so <code>[1, 2, 3]</code> must be wrapped in a key first.</li>
  <li><strong>Mixed arrays:</strong> TOML 1.0 allows mixed types in an array, but some older parsers built for TOML 0.5 reject them.</li>
  <li><strong>Very large integers:</strong> TOML integers are 64-bit signed; anything bigger must be a string.</li>
</ul>

<h2>Where TOML Is Used</h2>
<ul>
  <li><code>Cargo.toml</code> for Rust crates</li>
  <li><code>pyproject.toml</code> for Python packaging (PEP 518 and PEP 621)</li>
  <li><code>hugo.toml</code> for the Hugo static site generator</li>
  <li><code>netlify.toml</code>, <code>wrangler.toml</code> for Cloudflare Workers, and many other deploy configs</li>
</ul>

<h2>Comments Survive Only in One Direction</h2>
<p>TOML supports <code># comments</code>; JSON does not. Converting TOML to JSON loses every comment, and converting back cannot restore them. Keep the TOML file as the source of truth if humans edit it.</p>

<p>Convert in your browser with the <a href="/tools/json-to-toml">JSON to TOML converter</a>. The full specification mapping is in the <a href="/docs/json-to-toml-specification-guide">JSON to TOML v1.0.0 guide</a>, and the formats are compared in <a href="/kb/json-vs-toml">JSON vs TOML</a>.</p>
    `,
    codeExample: `# Generated TOML Configuration:
[package]
name = "json2x-core"
version = "2.8.0"
authors = ["JSON2X Core Team"]

[dependencies]
serde = { version = "1.0", features = ["derive"] }
tokio = { version = "1.35", features = ["full"] }`,
    faqs: [
      { q: 'Which tools use TOML for configuration?', a: 'TOML is used for configuration in Rust Cargo, Python pyproject.toml, Hugo, and GitLab CI.' },
      { q: 'Does JSON to TOML run 100% client-side?', a: 'Yes! All parsing and serialization occurs in your browser without server transfers.' },
      { q: 'How is null converted from JSON to TOML?', a: 'It is not. TOML has no null type, so keys with null values are omitted from the output.' },
      { q: 'Can TOML represent nested JSON objects?', a: 'Yes, as [parent.child] tables or as inline tables such as point = { x = 1, y = 2 }.' }
    ]
  },
  {
    slug: 'json-multi-converter-guide',
    title: 'JSON Multi-Converter Guide — TypeScript, Zod, SQL & More',
    h1: '7-in-1 Multi-Format JSON Conversion Architecture',
    category: 'Generators',
    metaDesc: 'Generate TypeScript interfaces, Zod schemas, Mongoose models, SQL DDL, OpenAPI 3.0, and mock data from one JSON sample. Walkthrough with example output.',
    primaryTool: 'json-converter',
    keywords: 'json multi converter, 7 in 1 json converter, json to typescript zod mongoose sql openapi, all in one json tool',
    dateModified: '2026-12-11',
    answer: 'The JSON2X 7-in-1 Multi-Converter parses your JSON once and simultaneously generates TypeScript interfaces, Zod schemas, Mongoose models, SQL DDL, OpenAPI 3.0 specs, JSON Schema Draft-07, and synthetic mock data — all 100% client-side with no data upload.',
    content: `
      <h2>The All-in-One Developer Multi-Converter</h2>
      <p>Rather than jumping between individual tools, the 7-in-1 JSON Multi-Converter ingests raw JSON and synthesizes 7 distinct production-ready models and specifications simultaneously in browser memory.</p>
      <h3>7 Simultaneous Target Outputs:</h3>
      <ul>
        <li><strong>TypeScript:</strong> Strongly-typed <code>interface</code> and <code>type</code> definitions with optional property inference.</li>
        <li><strong>Zod Schemas:</strong> Runtime validation schemas ready for tRPC, React Hook Form, and Express middleware.</li>
        <li><strong>Mongoose Schemas:</strong> MongoDB document schema definitions with field types and defaults.</li>
        <li><strong>SQL DDL:</strong> <code>CREATE TABLE</code> schemas and <code>INSERT</code> statements for PostgreSQL, MySQL, and SQLite.</li>
        <li><strong>OpenAPI 3.0:</strong> REST API contract component schemas for Swagger specifications.</li>
        <li><strong>JSON Schema:</strong> Draft-07 compliant specification models.</li>
        <li><strong>Mock Datasets:</strong> Synthetic test payloads matching the inferred structural schema.</li>
      </ul>
<h2>How the Multi-Converter Works</h2>
<p>The converter parses your JSON once in the browser and builds a single inferred model of its structure: which keys exist, what type each value has, which keys are missing from some array items (and so optional), and which strings look like dates, emails or UUIDs. Each of the seven outputs is generated from that same model, so the TypeScript interface, Zod schema and SQL table always agree with each other.</p>

<h2>Example</h2>
<p>From this input:</p>
<pre><code>[
  { "id": 1, "email": "ana@example.com", "createdAt": "2026-01-05T10:00:00Z" },
  { "id": 2, "email": "li@example.com" }
]</code></pre>
<p>the TypeScript output marks <code>createdAt</code> as optional because it is missing from the second item:</p>
<pre><code>interface Root {
  id: number;
  email: string;
  createdAt?: string;
}</code></pre>
<p>The Zod, Mongoose, SQL, OpenAPI and JSON Schema outputs carry the same optional rule in their own syntax, for example a nullable column in SQL and a property left out of <code>required</code> in JSON Schema.</p>

<h2>When to Use It vs a Single Converter</h2>
<table>
  <thead><tr><th>Situation</th><th>Best choice</th></tr></thead>
  <tbody>
    <tr><td>Starting a new feature from an API sample</td><td>Multi-converter: types, validation and storage at once</td></tr>
    <tr><td>Only need TypeScript types</td><td><a href="/tools/typescript-generator">TypeScript generator</a></td></tr>
    <tr><td>Only need a database table</td><td><a href="/tools/json-to-sql">JSON to SQL</a>, <a href="/tools/json-to-prisma">Prisma</a> or <a href="/tools/json-to-drizzle">Drizzle</a></td></tr>
    <tr><td>Only need test fixtures</td><td><a href="/tools/json-mock-generator">Mock data generator</a></td></tr>
  </tbody>
</table>

<h2>Tips for Better Output</h2>
<ul>
  <li>Paste an array with several real records rather than one, so optional fields and mixed types are detected.</li>
  <li>Use realistic values: ISO 8601 date strings are inferred as dates, and numbers with decimals as floats.</li>
  <li>Review the generated names and constraints before committing them. Inference describes the sample, not your business rules.</li>
</ul>
<p>Open the <a href="/tools/json-converter">7-in-1 JSON converter</a> to try it, or read the <a href="/docs/json-multi-converter-architecture">multi-converter architecture docs</a> for the details of the inference engine.</p>
    `,
    codeExample: `// Sample TypeScript & Zod Output from Single JSON Input:
import { z } from 'zod';

export const UserSchema = z.object({
  id: z.number().int(),
  username: z.string(),
  isVerified: z.boolean()
});

export type User = z.infer<typeof UserSchema>;`,
    faqs: [
      { q: 'How does the 7-in-1 multi-converter work?', a: 'It parses raw JSON once into a shared type node graph, then projects it into all 7 target formats simultaneously.' },
      { q: 'Is there any rate limit or file size limit?', a: 'No! Because processing is 100% client-side, you can convert payloads without API quotas or signup.' },
      { q: 'Do all seven outputs stay consistent with each other?', a: 'Yes. The JSON is parsed once into one inferred model, and every output is generated from it, so optional fields and types match across TypeScript, Zod, SQL and the other formats.' },
      { q: 'How does the converter decide a field is optional?', a: 'When the input is an array of objects, a key that is missing from at least one item is marked optional in every output.' }
    ]
  },

  /* ═══════════════════════════════════════════════════════════
     NEW: LANGUAGE-SPECIFIC JSON GUIDES (pSEO)
  ═══════════════════════════════════════════════════════════ */
  {
    slug: 'json-in-python',
    title: 'JSON in Python — json.loads, json.dumps & Error Fixes',
    h1: 'Working with JSON in Python: Complete Developer Guide',
    category: 'Languages',
    metaDesc: 'Copy-paste Python JSON code: json.loads, json.dumps with indent=2, custom encoders, and validating payloads so JSONDecodeError never reaches production.',
    primaryTool: 'json-formatter',
    keywords: 'json python, json.loads python, json.dumps python, python parse json, python pretty print json, python json format, python json indent',
    dateModified: '2026-12-11',
    answer: 'In Python, use json.loads(text) to parse a JSON string into a dict and json.dumps(obj, indent=2) to serialize it back to a pretty-printed JSON string. The built-in json module requires no installation.',
    content: `
      <h2>The Python json Module</h2>
      <p>Python ships with a built-in <code>json</code> module. No third-party library is required to parse or generate JSON in Python 3.</p>
      <h3>Core Functions:</h3>
      <ul>
        <li><code>json.loads(string)</code> — Parse a JSON string into a Python dict or list.</li>
        <li><code>json.dumps(obj)</code> — Serialize a Python object to a JSON string.</li>
        <li><code>json.load(file)</code> — Parse JSON directly from an open file object.</li>
        <li><code>json.dump(obj, file)</code> — Write JSON directly to an open file object.</li>
      </ul>
      <h3>Pretty Printing JSON in Python</h3>
      <p>Pass <code>indent=2</code> or <code>indent=4</code> to <code>json.dumps()</code> for human-readable output. Add <code>sort_keys=True</code> for alphabetically ordered keys.</p>
      <h3>Validating JSON in Python</h3>
      <p>Wrap <code>json.loads()</code> in a try/except block to catch <code>json.JSONDecodeError</code> syntax errors:</p>
<h2>Reading and Writing JSON Files</h2>
<pre><code>import json

with open("config.json", encoding="utf-8") as f:
    config = json.load(f)

config["debug"] = True

with open("config.json", "w", encoding="utf-8") as f:
    json.dump(config, f, indent=2, ensure_ascii=False)</code></pre>
<p>Always pass <code>encoding="utf-8"</code>. Without it, Python uses the platform default encoding, which is not UTF-8 on some Windows setups. <code>ensure_ascii=False</code> keeps characters such as <code>é</code> readable instead of writing <code>\\u00e9</code>.</p>

<h2>Catching Decode Errors</h2>
<pre><code>try:
    data = json.loads(text)
except json.JSONDecodeError as err:
    print(f"Invalid JSON at line {err.lineno}, column {err.colno}: {err.msg}")</code></pre>

<h2>Type Mapping Between JSON and Python</h2>
<table>
  <thead><tr><th>JSON</th><th>Python</th></tr></thead>
  <tbody>
    <tr><td>object</td><td>dict</td></tr>
    <tr><td>array</td><td>list (tuples are also written as arrays)</td></tr>
    <tr><td>string</td><td>str</td></tr>
    <tr><td>number (integer)</td><td>int</td></tr>
    <tr><td>number (decimal)</td><td>float</td></tr>
    <tr><td>true / false</td><td>True / False</td></tr>
    <tr><td>null</td><td>None</td></tr>
  </tbody>
</table>
<p>Note that dict keys that are not strings are converted to strings when you serialise, so <code>{1: "a"}</code> becomes <code>{"1": "a"}</code>.</p>

<h2>Serialising Dates, Decimals and Custom Objects</h2>
<p><code>json.dumps()</code> raises <code>TypeError: Object of type datetime is not JSON serializable</code> for types it does not know. Pass a <code>default</code> function to convert them:</p>
<pre><code>from datetime import datetime
from decimal import Decimal

def to_json(value):
    if isinstance(value, datetime):
        return value.isoformat()
    if isinstance(value, Decimal):
        return str(value)
    raise TypeError(f"Cannot serialise {type(value).__name__}")

json.dumps({"at": datetime.now(), "price": Decimal("9.99")}, default=to_json)</code></pre>
<p>To keep money values exact when parsing, use <code>json.loads(text, parse_float=Decimal)</code>.</p>

<h2>Non-Standard Output to Watch For</h2>
<p>By default Python writes <code>NaN</code> and <code>Infinity</code> for float special values, which is not valid JSON and will fail in other parsers. Pass <code>allow_nan=False</code> to raise an error instead. For dataclasses, convert first with <code>dataclasses.asdict()</code>. To generate Python dataclass or Pydantic models from a sample payload, use the <a href="/tools/json-to-code">JSON to code generator</a>, and check output with the <a href="/tools/json-validator">JSON validator</a>.</p>
    `,
    codeExample: `import json

# Parse JSON string
payload = '{"name": "Alice", "score": 99, "active": true}'
data = json.loads(payload)
print(data["name"])  # Alice

# Pretty print JSON
pretty = json.dumps(data, indent=2, sort_keys=True)
print(pretty)

# Validate JSON safely
def is_valid_json(text: str) -> bool:
    try:
        json.loads(text)
        return True
    except json.JSONDecodeError:
        return False

# Read/Write JSON files
with open("data.json", "r") as f:
    obj = json.load(f)

with open("output.json", "w") as f:
    json.dump(obj, f, indent=2)`,
    faqs: [
      { q: 'Which json.dumps() argument pretty prints JSON?', a: 'Pass indent=2 or indent=4 to json.dumps(). Example: json.dumps(data, indent=2).' },
      { q: 'How do I parse a JSON string in Python?', a: 'Use json.loads(text) to convert a JSON string into a Python dict or list.' },
      { q: 'How do I handle JSON decode errors in Python?', a: 'Wrap json.loads() in a try/except json.JSONDecodeError block.' },
      { q: 'Does Python support trailing commas or comments in JSON?', a: 'No. Python\'s json module strictly follows RFC 8259, which forbids trailing commas and comments.' },
      { q: 'How do I fix "Object of type datetime is not JSON serializable"?', a: 'Pass a default function to json.dumps() that converts datetime values with .isoformat(), or convert the value to a string yourself before serialising.' },
      { q: 'How do I write non-ASCII characters to a JSON file in Python?', a: 'Open the file with encoding="utf-8" and call json.dump(data, f, ensure_ascii=False). The characters are then written as-is instead of as \\u escapes.' }
    ]
  },
  {
    slug: 'json-in-javascript',
    title: 'JSON in JavaScript — JSON.parse & stringify Examples',
    h1: 'Working with JSON in JavaScript and Node.js',
    category: 'Languages',
    metaDesc: 'Copy-paste JavaScript JSON code: JSON.parse with try/catch, JSON.stringify with indentation, safe parsing patterns, and handling large payloads in Node.js.',
    primaryTool: 'json-formatter',
    keywords: 'json javascript, json.parse javascript, json.stringify javascript, javascript parse json, json stringify pretty print, node.js json, javascript json format',
    dateModified: '2026-12-11',
    answer: 'In JavaScript, use JSON.parse(text) to convert a JSON string to an object and JSON.stringify(obj, null, 2) to serialize it back with 2-space indentation. Both methods are built into all modern JavaScript environments.',
    content: `
      <h2>Native JSON in JavaScript</h2>
      <p>JavaScript provides the global <code>JSON</code> object with two primary methods for handling JSON data, available in all browsers and Node.js environments without any import.</p>
      <h3>Core Methods:</h3>
      <ul>
        <li><code>JSON.parse(text)</code> — Converts a JSON string to a JavaScript value.</li>
        <li><code>JSON.stringify(value, replacer, space)</code> — Converts a JavaScript value to a JSON string.</li>
      </ul>
      <h3>Pretty Printing in JavaScript</h3>
      <p>Pass <code>null</code> as the replacer and <code>2</code> as the space parameter to produce indented output.</p>
      <h3>Safe Parsing Pattern</h3>
      <p>Always wrap <code>JSON.parse()</code> in a try/catch block to prevent unhandled SyntaxError exceptions from crashing your application.</p>
<h2>The Replacer and Reviver Arguments</h2>
<pre><code>// Keep only some keys
JSON.stringify(user, ['id', 'name']);

// Transform values while serialising
JSON.stringify(data, (key, value) =&gt;
  typeof value === 'bigint' ? value.toString() : value);

// Revive ISO date strings into Date objects while parsing
const obj = JSON.parse(text, (key, value) =&gt;
  typeof value === 'string' &amp;&amp; /^\\d{4}-\\d{2}-\\d{2}T/.test(value) ? new Date(value) : value);</code></pre>

<h2>What JSON.stringify Does with Special Values</h2>
<table>
  <thead><tr><th>Value</th><th>In an object</th><th>In an array</th><th>At top level</th></tr></thead>
  <tbody>
    <tr><td><code>undefined</code>, functions, symbols</td><td>Key omitted</td><td><code>null</code></td><td><code>undefined</code> (not a string)</td></tr>
    <tr><td><code>NaN</code>, <code>Infinity</code></td><td><code>null</code></td><td><code>null</code></td><td><code>"null"</code></td></tr>
    <tr><td><code>Date</code></td><td>ISO string via <code>toJSON()</code></td><td>ISO string</td><td>ISO string</td></tr>
    <tr><td><code>Map</code>, <code>Set</code></td><td><code>{}</code></td><td><code>{}</code></td><td><code>"{}"</code></td></tr>
    <tr><td><code>BigInt</code></td><td colspan="3">Throws <code>TypeError</code></td></tr>
  </tbody>
</table>
<p>Convert Maps first with <code>Object.fromEntries(map)</code> and Sets with <code>[...set]</code>.</p>

<h2>Fetching JSON</h2>
<pre><code>const res = await fetch('/api/items');
if (!res.ok) throw new Error('HTTP ' + res.status);
const items = await res.json();

await fetch('/api/items', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'Keyboard' })
});</code></pre>
<p>Forgetting the <code>Content-Type</code> header is a common reason a server ignores a JSON body.</p>

<h2>Large Numbers</h2>
<p><code>JSON.parse('{"id": 9007199254740993}').id</code> returns <code>9007199254740992</code>: JavaScript numbers are exact only up to <code>Number.MAX_SAFE_INTEGER</code>. Ask the API to send such IDs as strings. Newer engines (Chrome 114+, Node.js 21+) pass a <code>context.source</code> argument to the reviver so you can read the original digits, but string IDs remain the portable solution.</p>

<h2>Deep Copy and Comparison</h2>
<p><code>JSON.parse(JSON.stringify(obj))</code> was the classic deep copy but drops <code>undefined</code>, turns Dates into strings and fails on cycles. Use <code>structuredClone(obj)</code> instead. Comparing two objects with <code>JSON.stringify(a) === JSON.stringify(b)</code> fails when key order differs; use a deep-equality function or the <a href="/tools/json-diff">JSON diff tool</a>.</p>

<h2>Localstorage</h2>
<p><code>localStorage</code> stores only strings, so save objects with <code>localStorage.setItem('k', JSON.stringify(v))</code> and read them with <code>JSON.parse(localStorage.getItem('k') ?? 'null')</code>. The fallback avoids parsing <code>null</code> when the key does not exist.</p>
    `,
    codeExample: `// Parse JSON string to object
const json = '{"name":"Alice","score":99,"active":true}';
const obj = JSON.parse(json);
console.log(obj.name); // Alice

// Stringify with pretty formatting (2-space indent)
const pretty = JSON.stringify(obj, null, 2);
console.log(pretty);
// {
//   "name": "Alice",
//   "score": 99,
//   "active": true
// }

// Safe JSON parsing (prevents SyntaxError crashes)
function safeParseJSON(text) {
  try {
    return { data: JSON.parse(text), error: null };
  } catch (e) {
    return { data: null, error: e.message };
  }
}

// Fetch and parse API response in Node.js / Browser
async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json(); // automatically calls JSON.parse
}`,
    faqs: [
      { q: 'How do I pretty print JSON in JavaScript?', a: 'Use JSON.stringify(obj, null, 2) where 2 is the number of spaces. Replace 2 with 4 for 4-space indentation.' },
      { q: 'What is the difference between JSON.parse and JSON.stringify?', a: 'JSON.parse converts a JSON text string into a JavaScript object. JSON.stringify converts a JavaScript object into a JSON string.' },
      { q: 'How do I handle JSON parse errors in JavaScript?', a: 'Wrap JSON.parse() in a try/catch block. On failure, a SyntaxError is thrown with the error message.' },
      { q: 'Is there a file size limit for JSON.parse in the browser?', a: 'Browser memory limits apply. For files larger than 5MB, use Web Workers to parse off the main thread.' },
      { q: 'Why does JSON.stringify drop some of my properties?', a: 'Properties whose value is undefined, a function or a symbol are omitted from objects. Use null for empty values you want to keep.' },
      { q: 'How do I stringify a Map in JavaScript?', a: 'Convert it first: JSON.stringify(Object.fromEntries(map)). A Map serialises as {} otherwise.' }
    ]
  },
  {
    slug: 'json-in-java',
    title: 'JSON in Java — Jackson & Gson Parse/Serialize Examples',
    h1: 'Parsing & Generating JSON in Java with Jackson and Gson',
    category: 'Languages',
    metaDesc: 'Copy-paste Java JSON code: Jackson ObjectMapper and Gson parsing, @JsonProperty field mapping, and pretty printing with the default pretty printer.',
    primaryTool: 'json-formatter',
    keywords: 'json java, jackson json, gson json, objectmapper java, java parse json, java json pretty print, spring boot json',
    dateModified: '2026-12-11',
    answer: 'In Java, Jackson is the most widely used JSON library. Use ObjectMapper.readValue(json, Class.class) to parse JSON and objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(obj) to pretty print.',
    content: `
      <h2>JSON Libraries in Java</h2>
      <p>Java does not include a built-in JSON library, but two are dominant in production: <strong>Jackson</strong> (used by Spring Boot) and <strong>Gson</strong> (used in Android development).</p>
      <h3>Jackson (Most Common)</h3>
      <ul>
        <li>Dependency: <code>com.fasterxml.jackson.core:jackson-databind</code></li>
        <li>Parsing: <code>objectMapper.readValue(jsonString, MyClass.class)</code></li>
        <li>Serialization: <code>objectMapper.writeValueAsString(obj)</code></li>
        <li>Pretty print: <code>objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(obj)</code></li>
      </ul>
      <h3>Gson (Google)</h3>
      <ul>
        <li>Dependency: <code>com.google.code.gson:gson</code></li>
        <li>Parsing: <code>new Gson().fromJson(json, MyClass.class)</code></li>
        <li>Serialization: <code>new Gson().toJson(obj)</code></li>
      </ul>
<h2>Parse JSON into a Java Class</h2>
<pre><code>public record User(long id, String name, String email) {}

ObjectMapper mapper = new ObjectMapper()
    .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
    .registerModule(new JavaTimeModule());

User user = mapper.readValue(json, User.class);
List&lt;User&gt; users = mapper.readValue(json, new TypeReference&lt;List&lt;User&gt;&gt;() {});</code></pre>
<p>Jackson supports Java records since version 2.12. By default it fails on JSON properties the class does not declare; turning off <code>FAIL_ON_UNKNOWN_PROPERTIES</code> lets your client tolerate new fields an API adds later. For generic types such as <code>List&lt;User&gt;</code>, pass a <code>TypeReference</code> because Java erases generics at runtime.</p>

<h2>Reuse One ObjectMapper</h2>
<p><code>ObjectMapper</code> is thread-safe once configured and expensive to create. Create it once (or inject Spring Boot's auto-configured instance) instead of building one per request.</p>

<h2>Working Without a Class: JsonNode</h2>
<pre><code>JsonNode root = mapper.readTree(json);
String city = root.path("user").path("address").path("city").asText("unknown");
((ObjectNode) root).put("processed", true);</code></pre>
<p><code>path()</code> returns a "missing node" instead of null, so chains never throw <code>NullPointerException</code>.</p>

<h2>Dates and Times</h2>
<p>Register <code>JavaTimeModule</code> (from <code>jackson-datatype-jsr310</code>) for <code>Instant</code>, <code>LocalDate</code> and friends, and disable <code>SerializationFeature.WRITE_DATES_AS_TIMESTAMPS</code> to write ISO 8601 strings instead of epoch numbers. Spring Boot does both by default.</p>

<h2>Common Annotations</h2>
<table>
  <thead><tr><th>Annotation</th><th>Effect</th></tr></thead>
  <tbody>
    <tr><td><code>@JsonProperty("user_name")</code></td><td>Map a field to a different JSON key</td></tr>
    <tr><td><code>@JsonIgnore</code></td><td>Never read or write the field</td></tr>
    <tr><td><code>@JsonInclude(Include.NON_NULL)</code></td><td>Skip null fields when writing</td></tr>
    <tr><td><code>@JsonIgnoreProperties(ignoreUnknown = true)</code></td><td>Tolerate extra JSON fields on one class</td></tr>
  </tbody>
</table>

<h2>Errors</h2>
<p>Invalid input throws <code>JsonParseException</code> (bad syntax) or <code>MismatchedInputException</code> (valid JSON, wrong shape), both subclasses of <code>JsonProcessingException</code> with line and column numbers. To find a syntax error quickly, paste the payload into the <a href="/tools/json-validator">JSON validator</a>. To create POJOs or records from a sample response, use the <a href="/tools/json-to-code">JSON to code generator</a>.</p>
    `,
    codeExample: `// Jackson — Parse JSON to POJO
ObjectMapper mapper = new ObjectMapper();
User user = mapper.readValue(jsonString, User.class);

// Jackson — Serialize to JSON string
String json = mapper.writeValueAsString(user);

// Jackson — Pretty print
String pretty = mapper.writerWithDefaultPrettyPrinter()
                      .writeValueAsString(user);

// Jackson — Read from File
User fromFile = mapper.readValue(new File("user.json"), User.class);

// Gson — Parse and serialize
Gson gson = new Gson();
User parsed = gson.fromJson(jsonString, User.class);
String serialized = gson.toJson(parsed);`,
    faqs: [
      { q: 'Which is better: Jackson or Gson for Java?', a: 'Jackson is preferred for Spring Boot applications and offers more features. Gson is simpler for Android and basic use cases.' },
      { q: 'How do I pretty print JSON in Java with Jackson?', a: 'Use objectMapper.writerWithDefaultPrettyPrinter().writeValueAsString(obj).' },
      { q: 'How do I handle JSON parse exceptions in Java?', a: 'Jackson throws JsonProcessingException on parse failures. Always wrap readValue() in a try/catch.' },
      { q: 'How do I ignore unknown JSON fields in Jackson?', a: 'Set DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES to false on the ObjectMapper, or annotate the class with @JsonIgnoreProperties(ignoreUnknown = true).' },
      { q: 'Does Jackson support Java records?', a: 'Yes, since Jackson 2.12. Record components map to JSON properties automatically.' }
    ]
  },
  {
    slug: 'json-in-csharp',
    title: 'JSON in C# — System.Text.Json & Newtonsoft Code Examples',
    h1: 'Parsing & Serializing JSON in C# with System.Text.Json',
    category: 'Languages',
    metaDesc: 'Copy-paste C# JSON code: JsonSerializer.Deserialize, Serialize with WriteIndented, property naming, and Newtonsoft.Json equivalents for .NET 6, 7, and 8.',
    primaryTool: 'json-formatter',
    keywords: 'json c#, system.text.json, jsonserializer c#, newtonsoft json, c# parse json, c# json pretty print, .net json',
    dateModified: '2026-12-11',
    answer: 'In C#, use System.Text.Json.JsonSerializer.Deserialize<T>(json) to parse JSON and JsonSerializer.Serialize(obj, new JsonSerializerOptions { WriteIndented = true }) to produce pretty-printed JSON.',
    content: `
      <h2>JSON in Modern C# (.NET 6+)</h2>
      <p>Since .NET Core 3.0, Microsoft ships <code>System.Text.Json</code> as the built-in high-performance JSON library. Newtonsoft.Json (Json.NET) remains popular for legacy projects.</p>
      <h3>System.Text.Json (Built-in, Recommended)</h3>
      <ul>
        <li>Parse: <code>JsonSerializer.Deserialize&lt;T&gt;(jsonString)</code></li>
        <li>Serialize: <code>JsonSerializer.Serialize(obj)</code></li>
        <li>Pretty print: Set <code>JsonSerializerOptions { WriteIndented = true }</code></li>
        <li>Camel case: Set <code>PropertyNamingPolicy = JsonNamingPolicy.CamelCase</code></li>
      </ul>
<h2>Deserialize into a Typed Model</h2>
<pre><code>using System.Text.Json;

public record User(int Id, string Name, string Email, bool IsActive);

var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
User? user = JsonSerializer.Deserialize&lt;User&gt;(json, options);</code></pre>
<p>By default System.Text.Json matches property names case-sensitively, so <code>"name"</code> in JSON does not fill <code>Name</code> in C#. Either set <code>PropertyNameCaseInsensitive = true</code>, use <code>JsonSerializerDefaults.Web</code> (camelCase and case-insensitive, the ASP.NET Core default), or add <code>[JsonPropertyName("name")]</code> attributes.</p>

<h2>Serialize with Options</h2>
<pre><code>var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    WriteIndented = true,
    DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
};
string json = JsonSerializer.Serialize(user, options);</code></pre>
<p>Create one <code>JsonSerializerOptions</code> instance and reuse it. The serializer caches metadata per options instance, so creating new options on every call is a common performance bug.</p>

<h2>Dynamic JSON with JsonNode and JsonDocument</h2>
<pre><code>using System.Text.Json.Nodes;

JsonNode? root = JsonNode.Parse(json);
string? city = root?["user"]?["address"]?["city"]?.GetValue&lt;string&gt;();
root!["updated"] = DateTime.UtcNow;</code></pre>
<p>Use <code>JsonNode</code> when you need to read and modify JSON without a model. Use <code>JsonDocument</code> for fast read-only access to large documents, and dispose it when done because it rents pooled memory.</p>

<h2>Source Generation for Speed and AOT</h2>
<p>For trimmed or Native AOT apps, declare a <code>JsonSerializerContext</code> with <code>[JsonSerializable(typeof(User))]</code>. The serializer code is then generated at compile time instead of using reflection, which starts faster and works without runtime code generation.</p>

<h2>Handling Errors</h2>
<p>Malformed input throws <code>JsonException</code> with the line number and byte position, for example <code>'}' is invalid after a property name. LineNumber: 3 | BytePositionInLine: 12</code>. Catch it at the boundary and return a 400. To find the problem in a payload quickly, paste it into the <a href="/tools/json-validator">JSON validator</a>.</p>

<h2>System.Text.Json vs Newtonsoft.Json</h2>
<table>
  <thead><tr><th></th><th>System.Text.Json</th><th>Newtonsoft.Json</th></tr></thead>
  <tbody>
    <tr><td>Shipped with .NET</td><td>Yes</td><td>NuGet package</td></tr>
    <tr><td>Performance</td><td>Faster, lower allocations</td><td>Slower</td></tr>
    <tr><td>Lenient parsing (comments, trailing commas)</td><td>Opt-in via options</td><td>Allowed by default</td></tr>
    <tr><td>Dynamic API</td><td><code>JsonNode</code></td><td><code>JObject</code> / <code>dynamic</code></td></tr>
  </tbody>
</table>
<p>Generate C# classes from a sample payload with the <a href="/tools/json-to-code">JSON to code generator</a>.</p>
    `,
    codeExample: `using System.Text.Json;

// Parse JSON string to C# object
var user = JsonSerializer.Deserialize<User>(jsonString);

// Serialize C# object to JSON
var json = JsonSerializer.Serialize(user);

// Pretty print with options
var options = new JsonSerializerOptions {
    WriteIndented = true,
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase
};
var pretty = JsonSerializer.Serialize(user, options);

// Safe deserialization
try {
    var obj = JsonSerializer.Deserialize<MyType>(jsonText);
} catch (JsonException ex) {
    Console.WriteLine($"JSON error: {ex.Message}");
}`,
    faqs: [
      { q: 'Should I use System.Text.Json or Newtonsoft.Json in .NET 6+?', a: 'System.Text.Json is the recommended default — it is faster and built-in. Use Newtonsoft only if you need specific features like non-public member serialization or dynamic typing.' },
      { q: 'How do I pretty print JSON in C#?', a: 'Pass new JsonSerializerOptions { WriteIndented = true } as the second argument to JsonSerializer.Serialize().' },
      { q: 'Why are my C# properties null after JsonSerializer.Deserialize?', a: 'System.Text.Json is case-sensitive by default. Set PropertyNameCaseInsensitive = true, use JsonSerializerDefaults.Web, or add [JsonPropertyName] attributes.' },
      { q: 'Can System.Text.Json read JSON with comments?', a: 'Yes, if you set ReadCommentHandling = JsonCommentHandling.Skip and AllowTrailingCommas = true in JsonSerializerOptions.' }
    ]
  },
  {
    slug: 'json-in-go',
    title: 'JSON in Go — Marshal, Unmarshal & Struct Tag Examples',
    h1: 'Working with JSON in Go: encoding/json Guide',
    category: 'Languages',
    metaDesc: 'Copy-paste Go JSON code: json.Unmarshal, json.Marshal, struct field tags, omitempty, MarshalIndent for pretty printing, and handling optional fields.',
    primaryTool: 'json-formatter',
    keywords: 'json go, golang json, json.unmarshal go, json.marshal go, go struct json tags, go json pretty print, encoding json go',
    dateModified: '2026-12-11',
    answer: 'In Go, use json.Unmarshal([]byte(text), &obj) to parse JSON and json.MarshalIndent(obj, "", "  ") to produce pretty-printed JSON output using the standard library encoding/json package.',
    content: `
      <h2>JSON in Go with encoding/json</h2>
      <p>Go ships with the <code>encoding/json</code> package in the standard library. No external dependency is required.</p>
      <h3>Struct Field Tags</h3>
      <p>Use <code>json:"key_name"</code> struct tags to control JSON key names. Use <code>json:"field,omitempty"</code> to omit zero-value fields.</p>
      <h3>Working with Unknown JSON</h3>
      <p>Use <code>map[string]interface{}</code> or <code>json.RawMessage</code> for dynamic or partially-known JSON structures.</p>
<h2>Struct Tags in Practice</h2>
<pre><code>type User struct {
    ID        int64     \`json:"id"\`
    Name      string    \`json:"name"\`
    Email     string    \`json:"email,omitempty"\`
    Password  string    \`json:"-"\`
    CreatedAt time.Time \`json:"created_at"\`
    Balance   int64     \`json:"balance,string"\`
}</code></pre>
<ul>
  <li><code>json:"-"</code> never serialises the field.</li>
  <li><code>omitempty</code> skips zero values: <code>""</code>, <code>0</code>, <code>false</code>, nil pointers, and empty slices and maps.</li>
  <li><code>,string</code> encodes a number as a JSON string, which keeps 64-bit integers exact for JavaScript clients.</li>
  <li>Only exported (capitalised) fields are encoded. A lowercase field is silently ignored.</li>
  <li><code>time.Time</code> encodes as RFC 3339, such as <code>"2026-12-11T09:30:00Z"</code>.</li>
</ul>

<h2>Decoding</h2>
<pre><code>var u User
if err := json.Unmarshal(data, &amp;u); err != nil {
    var syn *json.SyntaxError
    if errors.As(err, &amp;syn) {
        log.Printf("invalid JSON at byte %d", syn.Offset)
    }
    return err
}</code></pre>
<p>Unknown JSON fields are ignored by default, and missing fields keep their zero value, so you cannot tell "absent" from <code>0</code>. Use a pointer field (<code>*int</code>) when that difference matters.</p>

<h2>Streaming HTTP Bodies</h2>
<pre><code>func createUser(w http.ResponseWriter, r *http.Request) {
    dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1&lt;&lt;20))
    dec.DisallowUnknownFields()
    var u User
    if err := dec.Decode(&amp;u); err != nil {
        http.Error(w, err.Error(), http.StatusBadRequest)
        return
    }
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(u)
}</code></pre>
<p><code>json.NewDecoder</code> reads from a stream instead of a byte slice, <code>MaxBytesReader</code> caps the body size, and <code>DisallowUnknownFields</code> rejects typos such as <code>"emial"</code>.</p>

<h2>Unknown or Mixed JSON</h2>
<p>Decoding into <code>map[string]any</code> turns every number into <code>float64</code>, which loses precision for large integers. Call <code>dec.UseNumber()</code> to get <code>json.Number</code> values instead. To delay decoding part of a document, for example a payload whose shape depends on a <code>type</code> field, declare that field as <code>json.RawMessage</code> and unmarshal it once you know the type.</p>

<h2>Generate Structs Instead of Writing Them</h2>
<p>Paste a sample response into the <a href="/tools/json-to-code">JSON to Go struct generator</a> to get structs with tags for every nested object, then adjust types where the sample was ambiguous. Go 1.25 also ships an experimental <code>encoding/json/v2</code> behind a build flag; the v1 package shown here remains the stable default.</p>
    `,
    codeExample: `package main

import (
    "encoding/json"
    "fmt"
)

type User struct {
    ID       int      \`json:"id"\`
    Name     string   \`json:"name"\`
    IsActive bool     \`json:"is_active"\`
    Roles    []string \`json:"roles,omitempty"\`
}

func main() {
    // Parse JSON string
    jsonStr := \`{"id":1,"name":"Alice","is_active":true,"roles":["admin"]}\`
    var user User
    if err := json.Unmarshal([]byte(jsonStr), &user); err != nil {
        panic(err)
    }
    fmt.Println(user.Name) // Alice

    // Serialize to JSON
    jsonBytes, _ := json.Marshal(user)

    // Pretty print
    pretty, _ := json.MarshalIndent(user, "", "  ")
    fmt.Println(string(pretty))
}`,
    faqs: [
      { q: 'How do I pretty print JSON in Go?', a: 'Use json.MarshalIndent(obj, "", "  ") where the second argument is the prefix and the third is the indent string.' },
      { q: 'How do I handle optional JSON fields in Go?', a: 'Use the omitempty struct tag option: json:"field,omitempty". This omits the field when it has a zero value.' },
      { q: 'Can I decode JSON into a map in Go?', a: 'Yes. Use var m map[string]interface{} and json.Unmarshal(data, &m).' },
      { q: 'Why is my Go struct field missing from the JSON output?', a: 'Only exported fields (starting with a capital letter) are encoded. Also check for a json:"-" tag or omitempty on a zero value.' },
      { q: 'How do I keep large integers exact when decoding JSON in Go?', a: 'Decode into typed int64 fields, or call Decoder.UseNumber() when decoding into interface{} so numbers become json.Number instead of float64.' }
    ]
  },
  {
    slug: 'json-in-rust',
    title: 'JSON in Rust — serde_json Serialize & Deserialize Code',
    h1: 'Working with JSON in Rust using serde_json',
    category: 'Languages',
    metaDesc: 'Copy-paste Rust JSON code: serde_json::from_str with derive(Deserialize), Serialize derive macros, and dynamic serde_json::Value access.',
    primaryTool: 'json-formatter',
    keywords: 'json rust, serde_json rust, rust parse json, serde deserialize json, rust json struct, rust json value, cargo serde',
    dateModified: '2026-12-11',
    answer: 'In Rust, use the serde_json crate. Derive #[derive(Serialize, Deserialize)] on your structs, then call serde_json::from_str(&text) to parse and serde_json::to_string_pretty(&obj) to produce formatted JSON.',
    content: `
      <h2>JSON in Rust with serde_json</h2>
      <p>Rust uses the <code>serde</code> ecosystem for serialization. Add these to your <code>Cargo.toml</code>:</p>
      <pre><code>[dependencies]
serde = { version = "1", features = ["derive"] }
serde_json = "1"</code></pre>
      <h3>Typed Deserialization</h3>
      <p>Derive <code>#[derive(Deserialize)]</code> on your struct, then call <code>serde_json::from_str(&text)?</code>.</p>
      <h3>Dynamic JSON with Value</h3>
      <p>Use <code>serde_json::Value</code> for parsing arbitrary/unknown JSON structures without defining a struct.</p>
<h2>Typed Parsing and Serialisation</h2>
<pre><code>use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct User {
    id: u64,
    user_name: String,
    #[serde(default)]
    is_active: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    email: Option&lt;String&gt;,
}

fn main() -&gt; Result&lt;(), serde_json::Error&gt; {
    let user: User = serde_json::from_str(r#"{"id":1,"userName":"ana"}"#)?;
    println!("{}", serde_json::to_string_pretty(&amp;user)?);
    Ok(())
}</code></pre>

<h2>Useful serde Attributes</h2>
<table>
  <thead><tr><th>Attribute</th><th>Effect</th></tr></thead>
  <tbody>
    <tr><td><code>#[serde(rename_all = "camelCase")]</code></td><td>Map Rust snake_case fields to camelCase keys</td></tr>
    <tr><td><code>#[serde(rename = "type")]</code></td><td>Use a key that is a Rust keyword</td></tr>
    <tr><td><code>#[serde(default)]</code></td><td>Use <code>Default</code> when the key is missing</td></tr>
    <tr><td><code>Option&lt;T&gt;</code></td><td>Accept a missing key or <code>null</code></td></tr>
    <tr><td><code>#[serde(skip_serializing_if = "Option::is_none")]</code></td><td>Omit <code>None</code> from output</td></tr>
    <tr><td><code>#[serde(deny_unknown_fields)]</code></td><td>Reject keys the struct does not declare</td></tr>
    <tr><td><code>#[serde(tag = "type")]</code></td><td>Internally tagged enums for polymorphic JSON</td></tr>
  </tbody>
</table>

<h2>Dynamic JSON with the json! Macro</h2>
<pre><code>use serde_json::{json, Value};

let v: Value = serde_json::from_str(text)?;
let city = v["user"]["address"]["city"].as_str().unwrap_or("unknown");

let body = json!({ "id": 7, "tags": ["a", "b"] });</code></pre>
<p>Indexing a <code>Value</code> with a missing key returns <code>Value::Null</code> instead of panicking, so lookups chain safely.</p>

<h2>Error Messages</h2>
<p><code>serde_json::Error</code> reports both what went wrong and where, for example <code>missing field \`userName\` at line 1 column 8</code> or <code>expected value at line 3 column 5</code>. Call <code>err.classify()</code> to tell syntax errors from data (type mismatch) errors and EOF.</p>

<h2>Large Files</h2>
<p>For big inputs, deserialize from a buffered reader with <code>serde_json::from_reader(BufReader::new(file))</code>, or iterate a stream of concatenated values with <code>Deserializer::from_reader(r).into_iter::&lt;Value&gt;()</code>, which suits NDJSON. Borrowing strings with <code>&amp;'a str</code> fields avoids copying when you parse from an in-memory buffer.</p>

<h2>Generate Structs from a Sample</h2>
<p>Paste a real payload into the <a href="/tools/json-to-code">JSON to Rust generator</a> to get derive-ready structs for every nested object, then refine optional fields with <code>Option</code>. The mapping rules are explained in <a href="/docs/json-to-code-models-go-rust-python">JSON to Go, Rust and Python models</a>.</p>
    `,
    codeExample: `use serde::{Deserialize, Serialize};
use serde_json;

#[derive(Debug, Serialize, Deserialize)]
struct User {
    id: u32,
    name: String,
    is_active: bool,
}

fn main() -> Result<(), serde_json::Error> {
    // Parse typed JSON
    let json = r#"{"id":1,"name":"Alice","is_active":true}"#;
    let user: User = serde_json::from_str(json)?;
    println!("{}", user.name); // Alice

    // Serialize to JSON string
    let serialized = serde_json::to_string(&user)?;

    // Pretty print
    let pretty = serde_json::to_string_pretty(&user)?;
    println!("{}", pretty);

    // Dynamic Value
    let value: serde_json::Value = serde_json::from_str(json)?;
    println!("{}", value["name"]); // "Alice"

    Ok(())
}`,
    faqs: [
      { q: 'How do I add serde_json to a Rust project?', a: 'Add serde = { version = "1", features = ["derive"] } and serde_json = "1" to your Cargo.toml dependencies.' },
      { q: 'How do I pretty print JSON in Rust?', a: 'Use serde_json::to_string_pretty(&obj).' },
      { q: 'What is serde_json::Value?', a: 'serde_json::Value is a Rust enum that can represent any valid JSON value without requiring a pre-defined struct.' },
      { q: 'How do I make a field optional in serde_json?', a: 'Declare it as Option<T>. A missing key or null becomes None. Add #[serde(default)] to use the type\'s default value instead.' },
      { q: 'How do I rename JSON keys in Rust?', a: 'Use #[serde(rename = "key")] on a field, or #[serde(rename_all = "camelCase")] on the struct.' }
    ]
  },
  {
    slug: 'json-in-php',
    title: 'JSON in PHP — json_encode, json_decode & Error Fixes',
    h1: 'Working with JSON in PHP: json_encode & json_decode',
    category: 'Languages',
    metaDesc: 'Copy-paste PHP JSON code: json_encode with JSON_PRETTY_PRINT, json_decode into associative arrays, JSON_THROW_ON_ERROR, and PHP 8 error handling.',
    primaryTool: 'json-formatter',
    keywords: 'json php, json_encode php, json_decode php, php parse json, php json pretty print, json_throw_on_error php, php8 json',
    dateModified: '2026-12-11',
    answer: 'In PHP, use json_decode($text, true) to parse a JSON string into an associative array and json_encode($array, JSON_PRETTY_PRINT) to produce formatted JSON output. Both functions are built into PHP 5.2+.',
    content: `
      <h2>Native JSON Support in PHP</h2>
      <p>PHP has built-in JSON functions since PHP 5.2, with important improvements in PHP 7.3+ (JSON_THROW_ON_ERROR) and PHP 8.</p>
      <h3>Core Functions:</h3>
      <ul>
        <li><code>json_decode($json, true)</code> — Parse JSON to associative array (<code>true</code>) or stdClass object (<code>false/null</code>).</li>
        <li><code>json_encode($value, JSON_PRETTY_PRINT)</code> — Serialize PHP value to JSON string.</li>
        <li><code>json_last_error()</code> — Returns last JSON error code (legacy error checking).</li>
      </ul>
<h2>Decode Safely with Exceptions</h2>
<pre><code>try {
    $data = json_decode($json, true, 512, JSON_THROW_ON_ERROR);
} catch (JsonException $e) {
    http_response_code(400);
    echo json_encode(['error' =&gt; 'Invalid JSON: ' . $e-&gt;getMessage()]);
    exit;
}</code></pre>
<p>Without <code>JSON_THROW_ON_ERROR</code> (PHP 7.3+), <code>json_decode</code> returns <code>null</code> on failure, which is indistinguishable from the valid JSON document <code>null</code> unless you also check <code>json_last_error()</code>. The third argument is the maximum nesting depth.</p>

<h2>Encode Flags Worth Knowing</h2>
<table>
  <thead><tr><th>Flag</th><th>Effect</th></tr></thead>
  <tbody>
    <tr><td><code>JSON_PRETTY_PRINT</code></td><td>Indent with 4 spaces</td></tr>
    <tr><td><code>JSON_UNESCAPED_SLASHES</code></td><td>Write <code>/</code> instead of <code>\\/</code> in URLs</td></tr>
    <tr><td><code>JSON_UNESCAPED_UNICODE</code></td><td>Write <code>é</code> instead of <code>\\u00e9</code></td></tr>
    <tr><td><code>JSON_THROW_ON_ERROR</code></td><td>Throw <code>JsonException</code> instead of returning <code>false</code></td></tr>
    <tr><td><code>JSON_PRESERVE_ZERO_FRACTION</code></td><td>Keep <code>10.0</code> instead of writing <code>10</code></td></tr>
    <tr><td><code>JSON_FORCE_OBJECT</code></td><td>Write <code>[]</code> as <code>{}</code></td></tr>
  </tbody>
</table>
<p>Combine flags with <code>|</code>: <code>json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)</code>.</p>

<h2>The Empty Array Problem</h2>
<p>PHP uses one array type for lists and maps. <code>json_encode([])</code> writes <code>[]</code>, so an empty associative array meant as an object comes out as a JSON array, and clients expecting <code>{}</code> break. Cast with <code>(object) []</code> or use <code>new stdClass()</code> where an object is required. Likewise, an array with non-sequential keys, such as after <code>unset($a[0])</code>, is encoded as an object; call <code>array_values()</code> to get a list back.</p>

<h2>Reading a JSON Request Body</h2>
<pre><code>$raw = file_get_contents('php://input');
$body = json_decode($raw, true, 512, JSON_THROW_ON_ERROR);

header('Content-Type: application/json; charset=utf-8');
echo json_encode(['received' =&gt; $body]);</code></pre>
<p><code>$_POST</code> is only filled for form-encoded bodies, so JSON requests must be read from <code>php://input</code>. Frameworks such as Laravel (<code>$request-&gt;json()</code>) and Symfony (<code>$request-&gt;toArray()</code>) do this for you.</p>

<h2>Serialising Objects</h2>
<p>Implement <code>JsonSerializable</code> to control how a class is encoded:</p>
<pre><code>class User implements JsonSerializable {
    public function __construct(private int $id, private string $email) {}
    public function jsonSerialize(): array {
        return ['id' =&gt; $this-&gt;id, 'email' =&gt; $this-&gt;email];
    }
}</code></pre>
<p>Validate payloads with the <a href="/tools/json-validator">JSON validator</a> when <code>json_decode</code> fails without a clear reason; it shows the exact line and column.</p>
    `,
    codeExample: `<?php

// Parse JSON to associative array
$json = '{"name":"Alice","score":99,"active":true}';
$data = json_decode($json, true); // true = assoc array
echo $data['name']; // Alice

// Serialize PHP array to JSON
$arr = ['name' => 'Bob', 'score' => 85];
echo json_encode($arr);
// {"name":"Bob","score":85}

// Pretty print JSON
echo json_encode($arr, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

// PHP 7.3+ — Throw exception on error
try {
    $data = json_decode($invalidJson, true, 512, JSON_THROW_ON_ERROR);
} catch (\JsonException $e) {
    echo "JSON error: " . $e->getMessage();
}`,
    faqs: [
      { q: 'How do I pretty print JSON in PHP?', a: 'Pass JSON_PRETTY_PRINT as the second argument to json_encode(): json_encode($data, JSON_PRETTY_PRINT).' },
      { q: 'Should json_decode return an array or an object in PHP?', a: 'Pass true as the second argument to get an associative array. Without it, PHP returns a stdClass object.' },
      { q: 'How do I handle JSON errors in PHP 7.3+?', a: 'Pass JSON_THROW_ON_ERROR as the flags argument and catch \\JsonException.' },
      { q: 'Why does json_encode return [] instead of {} in PHP?', a: 'An empty PHP array is encoded as a JSON array. Use (object) [], new stdClass() or JSON_FORCE_OBJECT when the client expects an object.' },
      { q: 'How do I read a JSON POST body in PHP?', a: 'Read file_get_contents("php://input") and pass it to json_decode. $_POST is only populated for form-encoded requests.' }
    ]
  },

  /* ═══════════════════════════════════════════════════════════
     FRAMEWORK GUIDES (pSEO)
  ═══════════════════════════════════════════════════════════ */
  {
    slug: 'json-in-react',
    title: 'JSON in React — Fetch, Parse & Render API Data with Code',
    h1: 'Working with JSON Data in React Applications',
    category: 'Frameworks',
    metaDesc: 'Copy-paste React JSON code: fetch API data in useEffect, store it with useState, handle loading and parse errors, and type responses with TypeScript.',
    primaryTool: 'typescript-generator',
    keywords: 'json react, fetch json react, react api data, usestate json, useeffect fetch json, react json display, react typescript json',
    dateModified: '2026-12-11',
    answer: 'In React, use the fetch() API inside useEffect() to load JSON data, then call response.json() to parse it. Store the result in useState() and render it in your component JSX.',
    content: `
      <h2>JSON Data Fetching in React</h2>
      <p>React components consume JSON API data through fetch calls in <code>useEffect</code> hooks. The pattern involves managing loading, success, and error states with <code>useState</code>.</p>
      <h3>TypeScript Interface Generation</h3>
      <p>Paste your API response JSON into our <a href="/tools/typescript-generator" style="color:var(--accent)">TypeScript Generator</a> to auto-generate accurate React prop interfaces and state types in seconds.</p>
<h2>The Basic Fetch Pattern</h2>
<pre><code>function Users() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/users', { signal: controller.signal })
      .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
      .then(setUsers)
      .catch(err => { if (err.name !== 'AbortError') setError(err); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  if (loading) return &lt;p&gt;Loading…&lt;/p&gt;;
  if (error) return &lt;p&gt;Could not load users.&lt;/p&gt;;
  return &lt;ul&gt;{users.map(u =&gt; &lt;li key={u.id}&gt;{u.name}&lt;/li&gt;)}&lt;/ul&gt;;
}</code></pre>
<p>The <code>AbortController</code> cancels the request if the component unmounts, which prevents state updates on an unmounted component and races between fast-changing requests.</p>

<h2>Prefer a Data Library for Real Apps</h2>
<p>Hand-written effects do not cache, deduplicate or retry. TanStack Query or SWR give you caching, background refresh and loading and error states in a few lines, and React Server Components (in Next.js and similar frameworks) can fetch JSON on the server before the page renders.</p>

<h2>Rendering JSON Data</h2>
<ul>
  <li><strong>Lists need stable keys:</strong> use an ID from the data, not the array index, so React can track items when the list changes.</li>
  <li><strong>Show raw JSON for debugging</strong> with <code>&lt;pre&gt;{JSON.stringify(data, null, 2)}&lt;/pre&gt;</code>.</li>
  <li><strong>Never inject JSON as HTML.</strong> JSX escapes text automatically; <code>dangerouslySetInnerHTML</code> with API data opens an XSS hole.</li>
  <li><strong>Dates arrive as strings.</strong> Convert ISO strings with <code>new Date(value)</code> when you render them.</li>
</ul>

<h2>Typing API Responses</h2>
<p><code>res.json()</code> returns <code>any</code> (or <code>Promise&lt;any&gt;</code>), so TypeScript cannot catch a misspelled field. Declare an interface and annotate the result, <code>const users: User[] = await res.json()</code>. Generate the interface from a real response with the <a href="/tools/typescript-generator">JSON to TypeScript generator</a>. A type annotation does not check the data at runtime; to reject malformed responses, validate with a Zod schema from the <a href="/tools/json-to-zod">JSON to Zod generator</a> and use <code>UserSchema.parse(json)</code>.</p>

<h2>Local JSON Files</h2>
<p>Bundlers such as Vite and webpack let you <code>import data from './data.json'</code>. The file is included in the JavaScript bundle, which is fine for small static data such as country lists but makes large files slow to load. Put big datasets in <code>public/</code> and fetch them when needed.</p>
    `,
    codeExample: `import { useState, useEffect } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
}

export function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/users')
      .then(res => {
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
        return res.json() as Promise<User[]>;
      })
      .then(data => { setUsers(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error)   return <p>Error: {error}</p>;

  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name} — {u.email}</li>)}
    </ul>
  );
}`,
    faqs: [
      { q: 'How do I fetch JSON in a React component?', a: 'Use fetch() inside useEffect() and call response.json() to parse the response. Store the result with useState().' },
      { q: 'How do I type JSON API responses in React TypeScript?', a: 'Define a TypeScript interface matching the JSON shape, or use our free JSON to TypeScript generator.' },
      { q: 'How do I display JSON data in React JSX?', a: 'Store the parsed JSON in state with useState, then map over arrays or access object properties in your JSX return.' },
      { q: 'Why does my React component fetch JSON twice in development?', a: 'React Strict Mode mounts components twice in development to expose missing effect cleanup. It does not happen in production builds.' },
      { q: 'How do I validate JSON API data in React at runtime?', a: 'TypeScript types are erased at runtime. Parse responses with a schema library such as Zod (Schema.parse(data)) to reject unexpected shapes.' }
    ]
  },
  {
    slug: 'json-in-nodejs',
    title: 'JSON in Node.js — Read, Write & Stream Files with Code',
    h1: 'Working with JSON in Node.js: File, Fetch & Streams',
    category: 'Frameworks',
    metaDesc: 'Copy-paste Node.js JSON code: read and write JSON files with fs, stream large JSON without exhausting memory, and validate parsed input with Zod.',
    primaryTool: 'json-formatter',
    keywords: 'json nodejs, node.js json file, fs.readfilesync json, node.js fetch json, node.js json parse, jsonstream node, node json api',
    dateModified: '2026-12-11',
    answer: 'In Node.js, use fs.readFileSync() with JSON.parse() to read JSON files, or require() to import JSON directly. For API responses, use fetch (Node 18+) and call response.json() to parse the result.',
    content: `
      <h2>JSON in Node.js</h2>
      <p>Node.js handles JSON natively through <code>JSON.parse()</code>/<code>JSON.stringify()</code> and the <code>fs</code> module for file operations.</p>
      <h3>Reading JSON Files</h3>
      <ul>
        <li><code>require('./data.json')</code> — Synchronous, cached, simple.</li>
        <li><code>JSON.parse(fs.readFileSync('data.json', 'utf8'))</code> — Synchronous, non-cached read.</li>
        <li><code>JSON.parse(await fs.promises.readFile('data.json', 'utf8'))</code> — Async/await pattern.</li>
      </ul>
<h2>Reading JSON Files</h2>
<pre><code>import { readFile } from 'node:fs/promises';

const config = JSON.parse(await readFile('./config.json', 'utf8'));</code></pre>
<p>In ES modules you can also import JSON directly with an import attribute: <code>import data from './data.json' with { type: 'json' };</code>. Like <code>require()</code>, an import is cached: the file is read once per process, so later edits on disk are not picked up until restart. Use <code>readFile</code> when the file can change while the process runs.</p>

<h2>Writing JSON Files</h2>
<pre><code>import { writeFile } from 'node:fs/promises';

await writeFile('./out.json', JSON.stringify(data, null, 2) + '\\n', 'utf8');</code></pre>
<p>For files other processes read, write to a temporary file and rename it over the original. A rename is atomic on the same file system, so readers never see a half-written document.</p>

<h2>Fetching JSON from an API</h2>
<pre><code>const res = await fetch('https://api.example.com/users');
if (!res.ok) throw new Error('HTTP ' + res.status);
const users = await res.json();</code></pre>
<p><code>fetch</code> is built into Node.js 18 and later. Check <code>res.ok</code> before calling <code>res.json()</code>: an error page is usually HTML, which produces <a href="/kb/json-unexpected-token">Unexpected token '&lt;'</a>.</p>

<h2>Request Bodies in Express</h2>
<pre><code>import express from 'express';
const app = express();
app.use(express.json({ limit: '1mb' }));

app.post('/users', (req, res) => {
  // req.body is already parsed
  res.status(201).json({ id: 1, ...req.body });
});</code></pre>
<p>Set a <code>limit</code> so a client cannot send a huge body, and validate <code>req.body</code> against a schema before using it. Express returns a 400 automatically when the body is not valid JSON.</p>

<h2>Large Files and Streams</h2>
<p><code>readFile</code> plus <code>JSON.parse</code> loads the whole document into memory and blocks the event loop while parsing. For files of hundreds of megabytes, or logs that grow forever, store data as NDJSON (one JSON value per line) and read it line by line with <code>readline</code>, or use a streaming JSON parser. See <a href="/kb/json-parsing">JSON parsing performance</a> for the trade-offs.</p>

<h2>Common Node.js JSON Pitfalls</h2>
<ul>
  <li><strong>BigInt:</strong> <code>JSON.stringify</code> throws on BigInt values. Convert them to strings first.</li>
  <li><strong>Dates:</strong> <code>Date</code> objects serialise to ISO strings but parse back as strings, not dates.</li>
  <li><strong>Circular references</strong> throw "Converting circular structure to JSON"; see <a href="/kb/json-circular-reference">the four fixes</a>.</li>
  <li><strong>Byte order mark:</strong> files saved by some Windows editors start with U+FEFF, which makes <code>JSON.parse</code> fail. Strip it with <code>text.replace(/^\\uFEFF/, '')</code>.</li>
</ul>
    `,
    codeExample: `import fs from 'node:fs';
import { readFile } from 'node:fs/promises';

// Read JSON synchronously
const data = JSON.parse(fs.readFileSync('./data.json', 'utf8'));

// Read JSON asynchronously
const jsonText = await readFile('./data.json', 'utf8');
const parsed = JSON.parse(jsonText);

// Write JSON to file
fs.writeFileSync('./output.json', JSON.stringify(data, null, 2));

// Fetch JSON from API (Node 18+ native fetch)
const res = await fetch('https://api.example.com/users');
const users = await res.json();

// Express.js — Parse JSON request bodies
import express from 'express';
const app = express();
app.use(express.json()); // Built-in JSON body parser

app.post('/api/data', (req, res) => {
  const body = req.body; // Already parsed JSON
  res.json({ received: true, keys: Object.keys(body) });
});`,
    faqs: [
      { q: 'How do I read a JSON file in Node.js?', a: 'Use JSON.parse(fs.readFileSync("file.json", "utf8")) or the async equivalent with fs.promises.readFile().' },
      { q: 'How do I write JSON to a file in Node.js?', a: 'Use fs.writeFileSync("output.json", JSON.stringify(data, null, 2)) for sync or the async fs.promises.writeFile() version.' },
      { q: 'How do I parse JSON request bodies in Express?', a: 'Add app.use(express.json()) middleware to your Express app to automatically parse JSON request bodies.' },
      { q: 'Why does require() return stale JSON in Node.js?', a: 'require() and import cache the module after the first load. Read the file with fs.readFile and JSON.parse when it can change at runtime.' },
      { q: 'How do I serialize BigInt to JSON in Node.js?', a: 'JSON.stringify throws on BigInt. Pass a replacer that converts it, for example (k, v) => typeof v === "bigint" ? v.toString() : v.' }
    ]
  },
  {
    slug: 'json-in-nextjs',
    title: 'JSON in Next.js — API Routes, fetch & SSR Code Examples',
    h1: 'Working with JSON in Next.js: Server & Client Patterns',
    category: 'Frameworks',
    metaDesc: 'Copy-paste Next.js JSON code: API routes that return JSON, fetching in getServerSideProps and getStaticProps, Server Components, and SWR on the client.',
    primaryTool: 'typescript-generator',
    keywords: 'json nextjs, next.js api route json, getServerSideProps json, fetch json nextjs, next.js server component json, swr json nextjs',
    dateModified: '2026-12-11',
    answer: 'In Next.js, create JSON API routes by exporting a handler function from app/api/ that calls res.json(). Fetch data server-side in Server Components with async fetch() or client-side with SWR.',
    content: `
      <h2>JSON Patterns in Next.js (App Router)</h2>
      <p>Next.js provides multiple JSON data fetching strategies depending on rendering requirements: Server Components (RSC), API Route Handlers, and Client Components.</p>
      <h3>API Route Handlers (App Router)</h3>
      <p>Create files in <code>app/api/*/route.ts</code> that export named HTTP method functions returning <code>Response.json()</code>.</p>
<h2>A JSON Route Handler (App Router)</h2>
<pre><code>// app/api/users/route.ts
export async function GET() {
  const users = await db.user.findMany();
  return Response.json(users);
}

export async function POST(request: Request) {
  const body = await request.json();
  // validate body before using it
  return Response.json({ id: 1, ...body }, { status: 201 });
}</code></pre>
<p>In the App Router, a <code>route.ts</code> file exports functions named after HTTP methods and returns a standard <code>Response</code>. <code>Response.json()</code> sets <code>Content-Type: application/json</code> for you. The older Pages Router equivalent is a handler in <code>pages/api/</code> that calls <code>res.status(200).json(data)</code>.</p>

<h2>Fetching JSON in a Server Component</h2>
<pre><code>// app/users/page.tsx
export default async function UsersPage() {
  const res = await fetch('https://api.example.com/users', { next: { revalidate: 60 } });
  if (!res.ok) throw new Error('Failed to load users');
  const users: User[] = await res.json();
  return &lt;ul&gt;{users.map(u =&gt; &lt;li key={u.id}&gt;{u.name}&lt;/li&gt;)}&lt;/ul&gt;;
}</code></pre>
<p>Server Components run on the server, so the JSON never ships to the browser as a separate request and secrets in the fetch stay private. <code>next.revalidate</code> controls how long the result is cached. If your Server Component reads your own database, query it directly rather than calling your own API route over HTTP.</p>

<h2>Fetching JSON on the Client</h2>
<p>For data that depends on user interaction, fetch in a Client Component (<code>'use client'</code>) with a library such as SWR or TanStack Query, which handle caching, revalidation and loading states. Plain <code>useEffect</code> plus <code>fetch</code> also works; see <a href="/kb/json-in-react">JSON in React</a>.</p>

<h2>Importing Static JSON</h2>
<p>A JSON file in your project can be imported directly, <code>import products from '@/data/products.json'</code>, and TypeScript infers its type when <code>resolveJsonModule</code> is enabled. Anything imported into a Client Component is bundled into the JavaScript sent to the browser, so keep large or private JSON in server-only code.</p>

<h2>Passing Data from Server to Client Components</h2>
<p>Props passed from a Server Component to a Client Component must be serialisable. Plain objects, arrays, strings, numbers, booleans and <code>null</code> work; functions and class instances do not. <code>Date</code> objects are supported by React's serialisation, but converting them to ISO strings keeps the data portable.</p>

<h2>Type Your Responses</h2>
<p>Paste a real API response into the <a href="/tools/typescript-generator">TypeScript generator</a> to get interfaces for <code>res.json()</code> results, or into the <a href="/tools/json-to-zod">JSON to Zod generator</a> to validate them at runtime as well.</p>
    `,
    codeExample: `// app/api/users/route.ts — JSON API Route Handler
import { NextResponse } from 'next/server';

export async function GET() {
  const users = await db.users.findMany();
  return NextResponse.json(users);
}

export async function POST(request: Request) {
  const body = await request.json(); // Parse JSON body
  const created = await db.users.create({ data: body });
  return NextResponse.json(created, { status: 201 });
}

// app/users/page.tsx — Server Component fetch
async function UsersPage() {
  const res = await fetch('/api/users', { cache: 'no-store' });
  const users = await res.json();
  return <ul>{users.map((u: User) => <li key={u.id}>{u.name}</li>)}</ul>;
}

// Client Component with SWR
'use client';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());

function ClientUsers() {
  const { data, error } = useSWR('/api/users', fetcher);
  if (error) return <p>Error loading users</p>;
  if (!data) return <p>Loading...</p>;
  return <ul>{data.map((u: User) => <li key={u.id}>{u.name}</li>)}</ul>;
}`,
    faqs: [
      { q: 'How do I create a JSON API route in Next.js App Router?', a: 'Export a named GET or POST function from app/api/[route]/route.ts and return NextResponse.json(data).' },
      { q: 'How do I fetch JSON in a Next.js Server Component?', a: 'Use the native fetch() API directly in your async Server Component function with await.' },
      { q: 'How do I parse a JSON request body in a Next.js route handler?', a: 'Call await request.json() inside your route handler function to parse the incoming JSON body.' },
      { q: 'What is the difference between Response.json() and res.json() in Next.js?', a: 'Response.json() is the Web standard used in App Router route handlers. res.json() is the Node-style helper in Pages Router API routes (pages/api).' },
      { q: 'Should a Server Component call my own Next.js API route?', a: 'Usually not. Server Components already run on the server, so they can query the database or service directly without an extra HTTP round trip.' }
    ]
  },

  /* ═══════════════════════════════════════════════════════════
     DATABASE JSON GUIDES (pSEO)
  ═══════════════════════════════════════════════════════════ */
  {
    slug: 'json-to-mongodb',
    title: 'JSON to MongoDB — Insert, $elemMatch Queries & Schemas',
    h1: 'Working with JSON Documents in MongoDB',
    category: 'Databases',
    metaDesc: 'Insert JSON into MongoDB, query nested documents with $elemMatch and $regex, design Mongoose schemas, and validate payloads before insert. With code.',
    primaryTool: 'json-schema-generator',
    keywords: 'json mongodb, mongodb json insert, mongodb json query, mongoose json schema, json to mongodb, mongodb document json',
    dateModified: '2026-12-11',
    answer: 'MongoDB stores documents in BSON format (binary JSON). Use insertOne({...}) or insertMany([...]) to insert JSON objects directly. MongoDB collections are schemaless by default — use Mongoose or JSON Schema for validation.',
    content: `
      <h2>MongoDB as a JSON Document Store</h2>
      <p>MongoDB stores data as BSON (Binary JSON) documents — a superset of JSON that adds types like ObjectId, Date, and BinData. You can insert standard JSON objects directly using the MongoDB driver.</p>
      <h3>Schema Design Approaches</h3>
      <ul>
        <li><strong>Embedded Documents:</strong> Store related data inside a single document for read performance (e.g. user with address embedded).</li>
        <li><strong>References:</strong> Store ObjectId references for many-to-many or frequently-updated related data.</li>
        <li><strong>Mongoose ODM:</strong> Define schemas with validation rules using our <a href="/tools/json-to-code" style="color:var(--accent)">JSON to Code generator</a>.</li>
      </ul>
<h2>Inserting JSON with the Node.js Driver</h2>
<pre><code>import { MongoClient } from 'mongodb';
import { readFile } from 'node:fs/promises';

const client = new MongoClient(process.env.MONGODB_URI);
const users = client.db('app').collection('users');

const docs = JSON.parse(await readFile('users.json', 'utf8'));
const result = await users.insertMany(docs, { ordered: false });
console.log(result.insertedCount);</code></pre>
<p>Each object becomes a document and gets an <code>_id</code> ObjectId unless it already has one. <code>ordered: false</code> keeps inserting after a duplicate-key error instead of stopping at the first failure.</p>

<h2>Importing a JSON File from the Command Line</h2>
<pre><code>mongoimport --uri "$MONGODB_URI" --db app --collection users --file users.json --jsonArray</code></pre>
<p>Use <code>--jsonArray</code> when the file is one JSON array; leave it off for NDJSON (one document per line), which is the format <code>mongoexport</code> produces by default.</p>

<h2>Types JSON Cannot Express: Extended JSON</h2>
<p>Plain JSON has no ObjectId, Date or Decimal128, so dates inserted from JSON arrive as strings. MongoDB Extended JSON encodes BSON types in JSON:</p>
<pre><code>{
  "_id": { "$oid": "64f1c2a9e4b0a1b2c3d4e5f6" },
  "createdAt": { "$date": "2026-12-11T09:30:00Z" },
  "price": { "$numberDecimal": "19.99" }
}</code></pre>
<p><code>mongoimport</code> understands Extended JSON. In application code, convert strings to <code>new Date(value)</code> before inserting so date range queries and indexes work.</p>

<h2>Querying Nested Fields and Arrays</h2>
<pre><code>// dot notation reaches into embedded documents
users.find({ 'address.city': 'Lisbon' });

// match one array element on several conditions
orders.find({ items: { $elemMatch: { sku: 'KB-101', qty: { $gte: 2 } } } });</code></pre>
<p>Without <code>$elemMatch</code>, conditions on an array can each be satisfied by different elements, which is a common source of wrong results.</p>

<h2>Validating Documents with $jsonSchema</h2>
<pre><code>db.createCollection('users', {
  validator: { $jsonSchema: {
    bsonType: 'object',
    required: ['email', 'createdAt'],
    properties: {
      email: { bsonType: 'string', pattern: '^.+@.+$' },
      createdAt: { bsonType: 'date' }
    }
  } }
});</code></pre>
<p>MongoDB's validator uses a JSON Schema draft 4 subset with <code>bsonType</code> added. Generate a starting point from a sample document with the <a href="/tools/json-schema-generator">JSON Schema generator</a>, then translate <code>type</code> to <code>bsonType</code> where you need BSON-specific types. For Mongoose models, the <a href="/tools/json-converter">JSON multi-converter</a> generates a schema from the same sample.</p>

<h2>Document Size Limit</h2>
<p>A single BSON document can be at most 16 MB. Large or unbounded arrays, such as every event a user has ever triggered, belong in their own collection with a reference back to the parent.</p>
    `,
    codeExample: `// MongoDB Node.js Driver — Insert JSON documents
const { MongoClient } = require('mongodb');
const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db('myapp');

// Insert a single JSON document
const result = await db.collection('users').insertOne({
  name: 'Alice',
  email: 'alice@example.com',
  roles: ['admin', 'editor'],
  createdAt: new Date()
});

// Insert multiple JSON documents
await db.collection('users').insertMany([
  { name: 'Bob', email: 'bob@example.com', roles: ['viewer'] },
  { name: 'Carol', email: 'carol@example.com', roles: ['editor'] }
]);

// Query JSON documents
const admins = await db.collection('users')
  .find({ roles: { $in: ['admin'] } })
  .toArray();`,
    faqs: [
      { q: 'Does MongoDB store data as JSON?', a: 'MongoDB stores data as BSON (Binary JSON), which is a superset of JSON. Standard JSON objects can be inserted directly.' },
      { q: 'How do I validate JSON before inserting into MongoDB?', a: 'Use Mongoose schema validation, MongoDB JSON Schema validators, or paste your JSON into our JSON Schema Generator to create a draft-07 schema.' },
      { q: 'What is the difference between MongoDB and SQL for JSON storage?', a: 'MongoDB is schema-flexible and stores nested JSON natively. SQL databases use structured tables, though PostgreSQL supports JSONB columns.' },
      { q: 'How do I import a JSON file into MongoDB?', a: 'Use mongoimport with --file and --jsonArray for a JSON array, or without --jsonArray for one document per line. In code, use insertMany with the parsed array.' },
      { q: 'Why are my dates stored as strings in MongoDB?', a: 'JSON has no date type. Convert ISO strings to Date objects before inserting, or use Extended JSON ({"$date": "..."}) with mongoimport.' }
    ]
  },
  {
    slug: 'json-to-postgresql',
    title: 'JSON in PostgreSQL — JSONB Columns, Indexes & Queries',
    h1: 'Storing & Querying JSON in PostgreSQL with JSONB',
    category: 'Databases',
    metaDesc: 'Store JSON in PostgreSQL the right way: JSONB columns, -> and ->> operators, GIN indexes, and converting JSON into typed SQL columns. Copy-paste SQL.',
    primaryTool: 'json-to-sql',
    keywords: 'json postgresql, postgresql jsonb, jsonb query, jsonb index, postgres json column, postgresql json operator, json to postgres',
    dateModified: '2026-12-11',
    answer: 'PostgreSQL supports native JSON storage via the JSONB column type. Use the -> operator to extract objects and ->> to extract text values. GIN indexes make JSONB queries as fast as regular column queries.',
    content: `
      <h2>PostgreSQL JSONB: Native JSON in a Relational Database</h2>
      <p>PostgreSQL's <code>JSONB</code> type stores JSON in a decomposed binary format that supports indexing, querying with operators, and full SQL JOIN capabilities.</p>
      <h3>JSONB vs JSON Type</h3>
      <ul>
        <li><strong>JSONB</strong> (recommended): Binary storage, supports indexing, slightly slower writes.</li>
        <li><strong>JSON</strong>: Text storage, preserves whitespace and key order, no indexing.</li>
      </ul>
      <h3>Key Operators</h3>
      <ul>
        <li><code>->  'key'</code> — Extract JSON object field (returns JSON).</li>
        <li><code>->> 'key'</code> — Extract JSON field as text (returns TEXT).</li>
        <li><code>#>  '{a,b}'</code> — Extract nested path (returns JSON).</li>
        <li><code>@>  '{}'</code> — Contains operator (supports GIN index).</li>
      </ul>
<h2>Create, Insert and Query</h2>
<pre><code>CREATE TABLE events (
  id         bigserial PRIMARY KEY,
  payload    jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO events (payload)
VALUES ('{"type": "signup", "user": {"id": 7, "plan": "pro"}, "tags": ["web"]}');

SELECT payload-&gt;&gt;'type'            AS type,
       (payload#&gt;&gt;'{user,id}')::int AS user_id
FROM events
WHERE payload @&gt; '{"user": {"plan": "pro"}}';</code></pre>
<p><code>-&gt;&gt;</code> returns text, so cast it (<code>::int</code>, <code>::numeric</code>, <code>::timestamptz</code>) before comparing numbers or dates.</p>

<h2>Indexing JSONB</h2>
<table>
  <thead><tr><th>Index</th><th>Speeds up</th></tr></thead>
  <tbody>
    <tr><td><code>CREATE INDEX ON events USING gin (payload);</code></td><td><code>@&gt;</code>, <code>?</code>, <code>?|</code>, <code>?&amp;</code> on any key</td></tr>
    <tr><td><code>USING gin (payload jsonb_path_ops)</code></td><td><code>@&gt;</code> only, but smaller and faster</td></tr>
    <tr><td><code>CREATE INDEX ON events ((payload-&gt;&gt;'type'));</code></td><td>Equality and sorting on one known field</td></tr>
  </tbody>
</table>
<p>A GIN index does not help <code>payload-&gt;&gt;'type' = 'signup'</code>; rewrite it as <code>payload @&gt; '{"type": "signup"}'</code> or add an expression index.</p>

<h2>Updating JSONB</h2>
<pre><code>-- set or replace a nested value
UPDATE events SET payload = jsonb_set(payload, '{user,plan}', '"team"') WHERE id = 1;

-- merge keys (right side wins)
UPDATE events SET payload = payload || '{"reviewed": true}' WHERE id = 1;

-- remove a key
UPDATE events SET payload = payload - 'tags' WHERE id = 1;</code></pre>

<h2>SQL/JSON Path Queries</h2>
<p>PostgreSQL 12+ supports SQL/JSON path expressions, similar to JSONPath:</p>
<pre><code>SELECT * FROM events WHERE payload @? '$.tags[*] ? (@ == "web")';
SELECT jsonb_path_query(payload, '$.user.id') FROM events;</code></pre>
<p>PostgreSQL 17 adds <code>JSON_TABLE</code>, which turns a JSON array into rows and columns directly in SQL.</p>

<h2>Turning JSON Rows into Columns</h2>
<pre><code>SELECT * FROM jsonb_to_recordset('[{"id":1,"name":"Ana"},{"id":2,"name":"Ben"}]')
  AS t(id int, name text);</code></pre>
<p>Use this to bulk-load a JSON array into a regular table. For a one-off conversion, the <a href="/tools/json-to-sql">JSON to SQL generator</a> writes <code>CREATE TABLE</code> and <code>INSERT</code> statements from a sample.</p>

<h2>JSONB Column or Real Columns?</h2>
<p>Keep fields you filter, join or constrain on as normal typed columns with foreign keys and <code>NOT NULL</code>. Use JSONB for genuinely variable data: event payloads, third-party webhook bodies, user preferences. A table where every query digs into JSONB is a sign the schema should be normalised. See <a href="/kb/json-to-sql-guide">the JSON to SQL guide</a>.</p>
    `,
    codeExample: `-- Create table with JSONB column
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert JSON data
INSERT INTO orders (customer_id, payload)
VALUES (101, '{"product":"Widget A","qty":5,"price":49.99,"tags":["sale"]}');

-- Query: extract specific field as text
SELECT payload->>'product' AS product_name FROM orders;

-- Query: filter by nested JSON value
SELECT * FROM orders WHERE payload->>'product' = 'Widget A';

-- Query: contains operator (use GIN index for performance)
SELECT * FROM orders WHERE payload @> '{"tags":["sale"]}';

-- Create GIN index for fast JSONB queries
CREATE INDEX idx_orders_payload ON orders USING GIN (payload);`,
    faqs: [
      { q: 'What is the difference between JSONB and JSON in PostgreSQL?', a: 'JSONB stores JSON in decomposed binary form with support for indexing and operators. JSON stores raw text with exact whitespace preserved but no index support.' },
      { q: 'How do I index a JSONB column in PostgreSQL?', a: 'Use CREATE INDEX idx_name ON table USING GIN (jsonb_column) for full-document querying or a partial index for specific key queries.' },
      { q: 'How do I convert a JSON API response to a PostgreSQL INSERT?', a: 'Use our free JSON to SQL generator to automatically create CREATE TABLE and INSERT statements from your JSON data.' },
      { q: 'Why is my JSONB query not using the GIN index?', a: 'GIN indexes support containment and key-existence operators (@>, ?). Rewrite ->> equality checks as @> containment, or add an expression index on that key.' },
      { q: 'How do I update one field inside a JSONB column?', a: 'Use jsonb_set(column, \'{path,to,key}\', \'"new value"\'), or merge with the || operator.' }
    ]
  },

  /* ═══════════════════════════════════════════════════════════
     COMPARISON PAGES — JSON vs Other Formats (pSEO)
  ═══════════════════════════════════════════════════════════ */
  {
    slug: 'json-vs-xml',
    title: 'JSON vs XML — Syntax, Payload Size & Speed Compared',
    h1: 'JSON vs XML: Which Format Should You Use?',
    category: 'Comparison',
    metaDesc: 'JSON vs XML: syntax, payload size, parse speed, and browser support compared. When JSON fits REST APIs and when XML wins for SOAP, RSS, and documents.',
    primaryTool: 'json-to-xml',
    keywords: 'json vs xml, json or xml, json xml difference, xml to json, rest json vs soap xml, json xml comparison',
    dateModified: '2026-12-11',
    answer: 'JSON is more compact, faster to parse, and natively supported by JavaScript. XML supports attributes, namespaces, comments, and rich schemas (XSD/DTD). Use JSON for REST APIs; use XML for SOAP services, RSS feeds, and document formats like Office XML.',
    content: `
      <h2>JSON vs XML: Structural Comparison</h2>
      <p>Both JSON and XML are text-based data interchange formats, but they have fundamentally different design goals and strengths.</p>
      <h3>Key Differences:</h3>
      <ul>
        <li><strong>Verbosity:</strong> JSON is significantly more compact. The same data in XML can be 2–4x larger due to closing tags.</li>
        <li><strong>Parsing speed:</strong> JSON parses faster in browsers and JavaScript runtimes because it maps directly to native objects.</li>
        <li><strong>Comments:</strong> XML supports &lt;!-- comments --&gt;. JSON does not.</li>
        <li><strong>Attributes:</strong> XML elements can have attributes. JSON has only key-value pairs.</li>
        <li><strong>Namespaces:</strong> XML supports namespaces for preventing key conflicts. JSON has no namespace mechanism.</li>
        <li><strong>Schema validation:</strong> XML has XSD and DTD. JSON uses JSON Schema Draft-07.</li>
        <li><strong>Arrays:</strong> JSON has native array syntax []. XML represents lists with repeated elements.</li>
      </ul>
      <h3>When to Choose JSON</h3>
      <ul>
        <li>REST API data exchange</li>
        <li>Mobile app data payloads</li>
        <li>JavaScript/Node.js applications</li>
        <li>Configuration files (package.json, tsconfig.json)</li>
      </ul>
      <h3>When to Choose XML</h3>
      <ul>
        <li>SOAP web services and enterprise integration</li>
        <li>RSS and Atom feed formats</li>
        <li>Office documents (OOXML, OpenDocument)</li>
        <li>SVG and MathML document formats</li>
        <li>Systems requiring rich schema validation with XSD</li>
      </ul>
<h2>The Same Record in Both Formats</h2>
<pre><code>{
  "book": {
    "id": "b1",
    "title": "Data Formats",
    "authors": ["Ana", "Li"],
    "price": 29.9
  }
}</code></pre>
<pre><code>&lt;book id="b1"&gt;
  &lt;title&gt;Data Formats&lt;/title&gt;
  &lt;authors&gt;
    &lt;author&gt;Ana&lt;/author&gt;
    &lt;author&gt;Li&lt;/author&gt;
  &lt;/authors&gt;
  &lt;price&gt;29.9&lt;/price&gt;
&lt;/book&gt;</code></pre>
<p>Note how XML needs a wrapper element for the list, and that <code>29.9</code> is just text in XML unless a schema says it is a decimal. JSON carries the number type in the data itself.</p>

<h2>Mapping Problems When Converting</h2>
<ul>
  <li><strong>Attributes vs elements:</strong> XML can store <code>id</code> as an attribute or a child element. JSON has only keys, so converters use a convention such as an <code>@id</code> or <code>_id</code> key for attributes.</li>
  <li><strong>Single-item lists:</strong> one <code>&lt;author&gt;</code> element looks the same as a single value, so XML to JSON converters may produce a string where you expected an array.</li>
  <li><strong>Mixed content:</strong> text with inline tags, such as HTML-like documents, has no natural JSON form.</li>
  <li><strong>Types:</strong> everything in XML is text, so numbers and booleans need a schema or conversion rules.</li>
</ul>

<h2>Security Differences</h2>
<p>XML parsers can be vulnerable to XML External Entity (XXE) attacks and "billion laughs" entity expansion if DTD processing is enabled. Disable external entities and DTDs in your parser settings. JSON has no entities or includes, so standard JSON parsing does not have this class of problem, though you should still limit input size.</p>

<h2>Which to Choose</h2>
<table>
  <thead><tr><th>Use case</th><th>Format</th></tr></thead>
  <tbody>
    <tr><td>REST and GraphQL APIs, web and mobile apps</td><td>JSON</td></tr>
    <tr><td>SOAP services, many banking and government integrations</td><td>XML</td></tr>
    <tr><td>RSS and Atom feeds, sitemaps, SVG</td><td>XML</td></tr>
    <tr><td>Documents with mixed text and markup</td><td>XML</td></tr>
    <tr><td>Config files read by JavaScript tools</td><td>JSON</td></tr>
  </tbody>
</table>
<p>Convert with the <a href="/tools/json-to-xml">JSON to XML converter</a>, and see the <a href="/kb/json-to-xml-guide">JSON to XML guide</a> for attribute and array handling.</p>
    `,
    codeExample: `// Same data in JSON vs XML

// JSON (67 bytes):
{"user":{"id":1,"name":"Alice","role":"admin"}}

// XML (103 bytes):
<?xml version="1.0" encoding="UTF-8"?>
<user>
  <id>1</id>
  <name>Alice</name>
  <role>admin</role>
</user>`,
    faqs: [
      { q: 'Is JSON replacing XML?', a: 'JSON has replaced XML in most REST API contexts. XML remains dominant in SOAP services, document formats (Office, SVG), and enterprise integration patterns.' },
      { q: 'Can I convert XML to JSON automatically?', a: 'Yes. JSON2X provides a JSON to XML converter. For XML to JSON, most libraries handle this conversion.' },
      { q: 'Which is faster to parse: JSON or XML?', a: 'JSON is significantly faster to parse in JavaScript environments. XML requires a DOM parser or SAX event stream, both slower than JSON.parse().' },
      { q: 'How are XML attributes represented in JSON?', a: 'JSON has no attributes, so converters use a naming convention, commonly an @ or _ prefix on the key (for example "@id"), to keep attributes separate from child elements.' },
      { q: 'Is JSON more secure than XML?', a: 'JSON avoids XML-specific attacks such as XXE and entity expansion because it has no entities or DTDs. You still need to validate input and limit its size.' }
    ]
  },
  {
    slug: 'json-vs-yaml',
    title: 'JSON vs YAML — Syntax Differences & When to Use Each',
    h1: 'JSON vs YAML: Syntax, Features & Use Cases Compared',
    category: 'Comparison',
    metaDesc: 'JSON vs YAML: YAML is a JSON superset, but indentation and implicit typing differ. When to pick JSON for APIs and YAML for Kubernetes, CI/CD, and Compose.',
    primaryTool: 'json-to-yaml',
    keywords: 'json vs yaml, yaml vs json, json yaml difference, json to yaml, yaml json comparison, kubernetes json yaml, which is better json or yaml',
    dateModified: '2026-12-11',
    answer: 'JSON is a strict subset of YAML 1.2, meaning every valid JSON document is valid YAML. YAML adds comments (#), multiline strings, custom data types, and more readable syntax — ideal for config files. JSON is preferred for APIs and data interchange.',
    content: `
      <h2>JSON vs YAML: The Superset Relationship</h2>
      <p>JSON is a strict subset of YAML 1.2. This means every valid JSON document is automatically valid YAML, but not every YAML document is valid JSON.</p>
      <h3>What YAML Adds Over JSON</h3>
      <ul>
        <li><strong>Comments:</strong> YAML supports <code>#</code> comment lines. JSON forbids comments entirely.</li>
        <li><strong>Multiline strings:</strong> YAML block scalars (<code>|</code> literal, <code>&gt;</code> folded) for readable long strings.</li>
        <li><strong>Anchors &amp; aliases:</strong> YAML can reference repeated nodes with <code>&amp;anchor</code> and <code>*alias</code>.</li>
        <li><strong>Cleaner syntax:</strong> YAML eliminates braces, brackets, and most quotes for better human readability.</li>
      </ul>
      <h3>When to Use JSON vs YAML</h3>
      <ul>
        <li><strong>Use JSON:</strong> REST APIs, web app config, data exchange, package manifests (npm, Composer).</li>
        <li><strong>Use YAML:</strong> Kubernetes manifests, Docker Compose, GitHub Actions, Ansible playbooks, CI/CD pipelines.</li>
      </ul>
<h2>The Same Data in Both Formats</h2>
<pre><code>{
  "name": "api",
  "replicas": 3,
  "ports": [80, 443],
  "env": { "LOG_LEVEL": "info" }
}</code></pre>
<pre><code># YAML
name: api
replicas: 3
ports:
  - 80
  - 443
env:
  LOG_LEVEL: info</code></pre>

<h2>Side-by-Side Comparison</h2>
<table>
  <thead><tr><th>Feature</th><th>JSON</th><th>YAML</th></tr></thead>
  <tbody>
    <tr><td>Comments</td><td>No</td><td>Yes, with #</td></tr>
    <tr><td>Structure</td><td>Braces and brackets</td><td>Indentation (spaces only, no tabs)</td></tr>
    <tr><td>Quotes on strings</td><td>Always required</td><td>Usually optional</td></tr>
    <tr><td>Multiline strings</td><td>Only with \\n escapes</td><td>Block scalars | and &gt;</td></tr>
    <tr><td>Reuse of repeated blocks</td><td>No</td><td>Anchors and aliases</td></tr>
    <tr><td>Parsing speed and safety</td><td>Fast, small grammar</td><td>Slower, larger grammar</td></tr>
    <tr><td>Built into browsers</td><td>Yes (JSON.parse)</td><td>No, needs a library</td></tr>
  </tbody>
</table>

<h2>YAML Pitfalls to Know</h2>
<ul>
  <li><strong>Implicit types:</strong> in YAML 1.1 parsers, unquoted <code>no</code>, <code>yes</code>, <code>on</code> and <code>off</code> become booleans, so a country code <code>NO</code> can turn into <code>false</code>. Quote such strings.</li>
  <li><strong>Version-like numbers:</strong> <code>version: 1.10</code> is read as the number 1.1. Quote it as <code>"1.10"</code>.</li>
  <li><strong>Indentation:</strong> one misplaced space changes the structure without causing an error.</li>
  <li><strong>Unsafe loaders:</strong> some libraries can create arbitrary objects from tags. In Python use <code>yaml.safe_load()</code>, not <code>yaml.load()</code> without a safe loader.</li>
</ul>
<p>JSON avoids all of these because it has no implicit types and no indentation rules, which is why it remains the default for APIs.</p>

<h2>Converting Between Them</h2>
<p>Because JSON is valid YAML, going from JSON to YAML never loses data. Going from YAML to JSON drops comments and expands anchors into repeated copies. Use the <a href="/tools/json-to-yaml">JSON to YAML converter</a>, and see the <a href="/kb/json-to-yaml-guide">JSON to YAML guide</a> for Kubernetes and CI examples.</p>
    `,
    codeExample: `# Same data in JSON and YAML

# JSON:
{
  "name": "api-service",
  "version": "2.0",
  "enabled": true,
  "ports": [8080, 8443]
}

# YAML (more readable, supports comments):
# Main service configuration
name: api-service
version: "2.0"
enabled: true
ports:
  - 8080
  - 8443`,
    faqs: [
      { q: 'Can a YAML parser read a JSON file?', a: 'Yes. JSON is a strict subset of YAML 1.2, so every valid JSON document is structurally valid YAML.' },
      { q: 'Can I convert JSON to YAML automatically?', a: 'Yes. Use our free JSON to YAML converter at json2x.com/tools/json-to-yaml.' },
      { q: 'Why do Kubernetes and Docker use YAML instead of JSON?', a: 'YAML is more human-readable for multi-line configuration files and supports comments, making it easier to annotate infrastructure manifests.' },
      { q: 'Why does YAML turn NO into false?', a: 'YAML 1.1 parsers treat unquoted yes, no, on and off as booleans. Quote the value ("NO") or use a YAML 1.2 parser, where only true and false are booleans.' },
      { q: 'Is YAML slower to parse than JSON?', a: 'Usually yes. YAML has a much larger grammar with indentation, anchors and implicit types, so parsers do more work than JSON parsers, which have a small, strict grammar.' }
    ]
  },
  {
    slug: 'json-vs-csv',
    title: 'JSON vs CSV — Nested API Data vs Flat Tables, Compared',
    h1: 'JSON vs CSV: Choosing the Right Data Format',
    category: 'Comparison',
    metaDesc: 'JSON vs CSV: when nested, typed JSON fits APIs and when flat CSV fits Excel and Pandas. Size, types, and tooling compared, plus how to convert.',
    primaryTool: 'json-to-csv',
    keywords: 'json vs csv, csv vs json, json or csv, json csv difference, when to use json vs csv, json to csv, csv to json',
    dateModified: '2026-12-11',
    answer: 'Use JSON for hierarchical, nested, or API data with mixed types. Use CSV for flat, tabular data that needs to be opened in Excel, Google Sheets, or Pandas. JSON2X can convert between both formats instantly.',
    content: `
      <h2>JSON vs CSV: Structure & Use Cases</h2>
      <p>JSON and CSV serve different data representation needs. The right choice depends on your data structure, tooling, and consumer.</p>
      <h3>When to Use JSON</h3>
      <ul>
        <li>API responses with nested objects or arrays</li>
        <li>Mixed data types (strings, numbers, booleans, nulls)</li>
        <li>Hierarchical structures (user with nested address)</li>
        <li>JavaScript/Node.js application data</li>
        <li>MongoDB or NoSQL database storage</li>
      </ul>
      <h3>When to Use CSV</h3>
      <ul>
        <li>Flat, tabular data for analytics and reporting</li>
        <li>Importing data into Excel or Google Sheets</li>
        <li>Pandas DataFrames for data science pipelines</li>
        <li>Bulk database imports (COPY, LOAD DATA INFILE)</li>
        <li>Business intelligence and BI dashboard sources</li>
      </ul>
<h2>The Same Data in Both Formats</h2>
<pre><code>[
  { "id": 1, "name": "Ana", "active": true,  "tags": ["admin"] },
  { "id": 2, "name": "Ben", "active": false, "tags": [] }
]</code></pre>
<pre><code>id,name,active,tags
1,Ana,true,admin
2,Ben,false,</code></pre>
<p>The CSV is shorter, but it has lost information: <code>1</code> and <code>true</code> are now text, and an empty tag list looks the same as a missing one.</p>

<h2>Head-to-Head</h2>
<table>
  <thead><tr><th></th><th>JSON</th><th>CSV</th></tr></thead>
  <tbody>
    <tr><td>Structure</td><td>Nested objects and arrays</td><td>Flat rows and columns</td></tr>
    <tr><td>Types</td><td>String, number, boolean, null</td><td>Everything is text</td></tr>
    <tr><td>Schema</td><td>Self-describing keys per record</td><td>One header row</td></tr>
    <tr><td>Size for large tables</td><td>Larger (keys repeat on every row)</td><td>Smaller</td></tr>
    <tr><td>Streaming</td><td>Needs NDJSON or a streaming parser</td><td>Line by line, naturally</td></tr>
    <tr><td>Standard</td><td>RFC 8259, strict</td><td>RFC 4180, loosely followed</td></tr>
    <tr><td>Opens in Excel</td><td>Via Power Query</td><td>Double-click</td></tr>
  </tbody>
</table>

<h2>CSV's Hidden Ambiguities</h2>
<ul>
  <li><strong>Delimiters</strong> vary by locale: commas, semicolons or tabs.</li>
  <li><strong>Encoding</strong> is not declared, so Excel may need a UTF-8 BOM to show accented characters correctly.</li>
  <li><strong>Empty cells</strong> can mean an empty string, null or zero.</li>
  <li><strong>Leading zeros</strong> in ZIP codes and phone numbers disappear when a spreadsheet guesses "number".</li>
</ul>
<p>JSON avoids all four because its syntax and types are fixed.</p>

<h2>A Middle Ground: NDJSON</h2>
<p>Newline-delimited JSON stores one JSON object per line. It streams like CSV, appends easily and keeps JSON's types and nesting, which is why it is common for logs, data exports and bulk APIs.</p>

<h2>Converting Between Them</h2>
<p>JSON to CSV means flattening nested objects into dot-notation columns and choosing how to store arrays; CSV to JSON means inferring types and optionally rebuilding nesting. Both directions are covered in the <a href="/kb/json-to-csv-guide">JSON to CSV guide</a> and <a href="/kb/csv-to-json-guide">CSV to JSON guide</a>, and the <a href="/tools/csv-to-json">CSV to JSON converter</a> handles the reverse trip.</p>
    `,
    codeExample: `// Same data: JSON (nested) vs CSV (flat)

// JSON — Preserves nesting & types:
[
  { "id": 1, "name": "Alice", "address": { "city": "London" }, "score": 92 },
  { "id": 2, "name": "Bob",   "address": { "city": "Berlin" }, "score": 87 }
]

// CSV — Flat table (dot-notation flattening):
id,name,address.city,score
1,Alice,London,92
2,Bob,Berlin,87`,
    faqs: [
      { q: 'Can I convert JSON to CSV automatically?', a: 'Yes. Use our free JSON to CSV converter which handles nested objects using dot-notation column headers.' },
      { q: 'Which is better for storing data: JSON or CSV?', a: 'For databases, JSON is better for document stores and CSV for flat relational tables. For file archives, CSV is more universal for spreadsheet tools.' },
      { q: 'Does CSV support nested data?', a: 'No. CSV is inherently flat. Nested JSON objects must be flattened (serialized to a string or expanded to multiple columns) when converting to CSV.' },
      { q: 'Is CSV smaller than JSON?', a: 'Usually, for large flat tables, because JSON repeats every key on every record. With gzip the gap shrinks considerably.' }
    ]
  },
  {
    slug: 'json-vs-toml',
    title: 'JSON vs TOML — Comments, Dates & Config Use Cases',
    h1: 'JSON vs TOML: Choosing the Right Config Format',
    category: 'Comparison',
    metaDesc: 'JSON vs TOML compared: comments, native dates, and types. When to choose TOML (Cargo.toml, pyproject.toml, Hugo) over JSON (package.json, tsconfig.json).',
    primaryTool: 'json-to-toml',
    keywords: 'json vs toml, toml vs json, toml json difference, cargo toml json, pyproject toml json, toml configuration, json to toml',
    dateModified: '2026-12-11',
    answer: 'TOML is designed for human-readable configuration with native support for comments, dates, and times. JSON is better for machine-generated config and API exchange. Rust uses TOML for Cargo.toml; Node.js uses JSON for package.json.',
    content: `
      <h2>JSON vs TOML: Configuration Format Showdown</h2>
      <p>Both JSON and TOML are used as configuration file formats, but TOML was explicitly designed to fix JSON's limitations as a config language.</p>
      <h3>What TOML Adds Over JSON</h3>
      <ul>
        <li><strong>Comments:</strong> TOML supports <code>#</code> comments. JSON does not.</li>
        <li><strong>Dates &amp; Times:</strong> TOML has native datetime types. JSON treats dates as strings.</li>
        <li><strong>Tables:</strong> TOML uses <code>[section]</code> headers for structured grouping.</li>
        <li><strong>Array of Tables:</strong> <code>[[array.of.tables]]</code> for repeated configuration blocks.</li>
      </ul>
      <h3>Ecosystem Adoption</h3>
      <ul>
        <li><strong>TOML:</strong> Rust (Cargo.toml), Python packaging (pyproject.toml), Hugo static site generator, GitLab CI.</li>
        <li><strong>JSON:</strong> Node.js (package.json), TypeScript (tsconfig.json), VS Code (settings.json), Composer (composer.json).</li>
      </ul>
<h2>The Same Config in Both Formats</h2>
<pre><code>{
  "title": "My Site",
  "server": { "host": "0.0.0.0", "port": 8080 },
  "owner": { "name": "Ana", "since": "2024-05-01T00:00:00Z" }
}</code></pre>
<pre><code># Site configuration
title = "My Site"

[server]
host = "0.0.0.0"
port = 8080

[owner]
name = "Ana"
since = 2024-05-01T00:00:00Z   # a native TOML datetime</code></pre>

<h2>Head-to-Head</h2>
<table>
  <thead><tr><th></th><th>JSON</th><th>TOML</th></tr></thead>
  <tbody>
    <tr><td>Comments</td><td>No</td><td>Yes, <code>#</code></td></tr>
    <tr><td>Dates and times</td><td>Strings</td><td>Native types (offset, local, date-only, time-only)</td></tr>
    <tr><td>Null</td><td>Yes</td><td>No</td></tr>
    <tr><td>Integer vs float</td><td>One number type</td><td>Separate integer (64-bit) and float types</td></tr>
    <tr><td>Deep nesting</td><td>Natural</td><td>Gets verbose: long dotted table headers</td></tr>
    <tr><td>Root value</td><td>Any value</td><td>Always a table</td></tr>
    <tr><td>Trailing commas</td><td>Invalid</td><td>Allowed in arrays</td></tr>
    <tr><td>Built-in parsers</td><td>Every language</td><td>Python 3.11+ (<code>tomllib</code>, read-only); libraries elsewhere</td></tr>
  </tbody>
</table>

<h2>How to Choose</h2>
<ul>
  <li><strong>Hand-edited configuration with a shallow structure:</strong> TOML. Comments and dates make it friendlier to maintain.</li>
  <li><strong>Machine-generated config, data exchange or anything sent over HTTP:</strong> JSON. It is universal and strictly specified.</li>
  <li><strong>Deeply nested data:</strong> JSON, or YAML if humans must edit it. TOML's table headers become hard to follow past two or three levels.</li>
  <li><strong>An ecosystem with a convention:</strong> follow it. Rust uses <code>Cargo.toml</code>, Python packaging uses <code>pyproject.toml</code>, Node.js uses <code>package.json</code>.</li>
</ul>

<h2>Converting</h2>
<p>JSON to TOML loses null values; TOML to JSON loses comments and turns datetimes into strings. Details and examples are in the <a href="/kb/json-to-toml-guide">JSON to TOML guide</a>.</p>
    `,
    codeExample: `# Same config in JSON vs TOML

# JSON (no comments, verbose):
{
  "package": {
    "name": "my-app",
    "version": "1.0.0",
    "authors": ["Alice <alice@example.com>"]
  },
  "dependencies": {
    "serde": "1.0"
  }
}

# TOML (human-friendly with comments):
# Application metadata
[package]
name = "my-app"
version = "1.0.0"
authors = ["Alice <alice@example.com>"]

# Runtime dependencies
[dependencies]
serde = "1.0"`,
    faqs: [
      { q: 'Why does Rust use TOML instead of JSON for Cargo.toml?', a: 'TOML was chosen for Cargo because it supports comments (important for annotating dependencies), has cleaner human syntax, and handles dates natively.' },
      { q: 'Can I convert JSON to TOML?', a: 'Yes. Use our free JSON to TOML converter at json2x.com/tools/json-to-toml.' },
      { q: 'Is TOML valid JSON?', a: 'No. TOML and JSON are separate formats with incompatible syntax. TOML uses key = value and [section] headers; JSON uses { "key": value } braces.' },
      { q: 'Does Python have a built-in TOML parser?', a: 'Yes. Python 3.11 added tomllib to the standard library for reading TOML. Writing TOML still needs a package such as tomli-w.' }
    ]
  },

  /* ═══════════════════════════════════════════════════════════
     ERROR PATTERN PAGES (AEO / pSEO)
  ═══════════════════════════════════════════════════════════ */
  {
    slug: 'json-unexpected-token',
    title: 'Fix "Unexpected Token in JSON at Position 0" — Causes',
    h1: 'How to Fix JSON SyntaxError: Unexpected Token',
    category: 'Troubleshooting',
    metaDesc: 'Fix "SyntaxError: Unexpected token in JSON at position 0": HTML error pages, single quotes, unquoted keys, and trailing commas, each with a copy-paste fix.',
    primaryTool: 'json-validator',
    keywords: 'unexpected token json, json syntaxerror unexpected token, json parse unexpected token, fix json error unexpected token, json unexpected token in position',
    answer: '"SyntaxError: Unexpected token" in JSON is caused by invalid syntax such as single quotes instead of double quotes, unquoted object keys, trailing commas, JavaScript comments, or an HTML error page being parsed as JSON. Paste the text into our JSON Validator to pinpoint the exact line.',
    content: `
      <h2>What Causes "Unexpected Token" in JSON?</h2>
      <p>The <code>SyntaxError: Unexpected token</code> error occurs when <code>JSON.parse()</code> or any JSON parser encounters a character that violates RFC 8259 syntax. It is the most common JSON error developers face.</p>
      <h3>Top Causes (in order of frequency)</h3>
      <ol>
        <li><strong>Single quotes instead of double quotes:</strong> <code>{'name': 'Alice'}</code> → invalid. Use <code>{"name": "Alice"}</code>.</li>
        <li><strong>Unquoted object keys:</strong> <code>{name: "Alice"}</code> → invalid. Keys must be double-quoted strings.</li>
        <li><strong>Trailing comma:</strong> <code>{"a": 1, "b": 2,}</code> → invalid. Remove the comma after the last item.</li>
        <li><strong>JavaScript comments:</strong> <code>// comment</code> or <code>/* */</code> → invalid. JSON forbids comments.</li>
        <li><strong>HTML in the response:</strong> An API returning an HTML error page (404/500) that your code tries to JSON.parse.</li>
        <li><strong>Undefined or NaN values:</strong> <code>{"value": undefined}</code> or <code>{"num": NaN}</code> → invalid JSON primitives.</li>
        <li><strong>BOM character:</strong> A Byte Order Mark (﻿) at the start of a UTF-8 file can cause an unexpected token at position 0.</li>
      </ol>
      <h3>Read the Character and the Position</h3>
      <p>The message tells you two things: which character the parser rejected and where. Recent Chrome and Node.js versions print <code>Unexpected token 'X', "...snippet..." is not valid JSON</code>; older ones print <code>Unexpected token X in JSON at position N</code>. Firefox reports a line and column, and Safari says <code>Unrecognized token</code>. The character narrows the cause at once:</p>
      <table>
        <thead><tr><th>Rejected character</th><th>Position</th><th>Almost always means</th></tr></thead>
        <tbody>
          <tr><td><code>&lt;</code></td><td>0</td><td>An HTML page: a 404, a 500, a proxy error, or a login redirect</td></tr>
          <tr><td><code>'</code></td><td>any</td><td>Single-quoted strings or keys</td></tr>
          <tr><td>a letter, such as <code>n</code> in <code>name</code></td><td>after <code>{</code> or <code>,</code></td><td>An unquoted key</td></tr>
          <tr><td><code>}</code> or <code>]</code></td><td>any</td><td>A trailing comma just before it</td></tr>
          <tr><td><code>/</code></td><td>any</td><td>A <code>//</code> or <code>/* */</code> comment</td></tr>
          <tr><td><code>u</code>, <code>N</code> or <code>I</code></td><td>after <code>:</code></td><td><code>undefined</code>, <code>NaN</code> or <code>Infinity</code></td></tr>
          <tr><td><code>o</code> in <code>object</code></td><td>1</td><td>The string <code>"[object Object]"</code>: an object was coerced to a string before parsing</td></tr>
          <tr><td>an invisible character</td><td>0</td><td>A UTF-8 byte order mark at the start of a file</td></tr>
        </tbody>
      </table>

      <h3>Fixing "Unexpected token &lt;" in fetch()</h3>
      <p>The most common case is calling <code>response.json()</code> on a response that is not JSON. Check the status and content type first, and read the body as text so you can log what actually arrived:</p>
      <pre><code>const res = await fetch('/api/users');
const type = res.headers.get('content-type') || '';
if (!res.ok || !type.includes('application/json')) {
  const body = await res.text();
  throw new Error('Expected JSON, got ' + res.status + ': ' + body.slice(0, 200));
}
const users = await res.json();</code></pre>
      <p>In development this error often means the request hit the dev server instead of the API, because a proxy rule or base URL is wrong, so the server answered with the app's own <code>index.html</code>.</p>

      <h3>Fixing "[object Object]" Errors</h3>
      <p><code>JSON.parse</code> expects a string. Passing it an object that is already parsed makes JavaScript convert the object to the text <code>[object Object]</code>, which fails at position 1. Remove the extra parse: <code>response.json()</code>, Axios and most HTTP clients already return parsed data.</p>

      <h3>Diagnosing the Error</h3>
      <p>Paste your JSON into our <a href="/tools/json-validator" style="color:var(--accent)">JSON Validator</a> to get the exact line number and character position of the unexpected token. For a full list of parse errors across runtimes, see the <a href="/kb/json-errors">JSON syntax error reference</a>.</p>
    `,
    codeExample: `// Invalid JSON — All will throw "Unexpected token"
{
  'name': 'Alice',       // ❌ Single quotes
  age: 30,               // ❌ Unquoted key
  "active": true,        // ❌ Trailing comma
  // This is a comment   // ❌ JavaScript comment
  "value": undefined     // ❌ undefined is not JSON
}

// Valid JSON — RFC 8259 compliant
{
  "name": "Alice",
  "age": 30,
  "active": true,
  "value": null
}`,
    faqs: [
      { q: 'What does "Unexpected token < in JSON at position 0" mean?', a: 'This means your code received an HTML page (starting with <) instead of JSON. Check that your API returns Content-Type: application/json and handle HTTP errors before calling JSON.parse.' },
      { q: 'How do I find which line has the unexpected token?', a: 'Use our JSON Validator tool which reports the exact line number and character position of every syntax error.' },
      { q: 'Can I use single quotes in JSON?', a: 'No. RFC 8259 requires all strings (both keys and values) to be wrapped in double quotes only.' },
      { q: 'Are comments allowed in JSON?', a: 'No. Comments are not part of the JSON standard. If you need a JSON variant with comments, consider JSONC or JSON5, but standard parsers reject them.' },
      { q: 'Why does JSON.parse fail with "Unexpected token o"?', a: 'You passed an object instead of a string, so JavaScript turned it into the text [object Object] before parsing. The data is already parsed; remove the extra JSON.parse call.' }
    ]
  },
  {
    slug: 'json-unexpected-end-of-input',
    title: 'Fix "Unexpected End of JSON Input" — Causes & Code',
    h1: 'How to Fix JSON SyntaxError: Unexpected End of Input',
    category: 'Troubleshooting',
    metaDesc: 'Fix "SyntaxError: Unexpected end of JSON input": empty responses, truncated payloads, unclosed brackets, and empty strings passed to JSON.parse.',
    primaryTool: 'json-validator',
    keywords: 'unexpected end of json input, json parse unexpected end, json unclosed bracket, truncated json, json incomplete payload, json end of input error',
    answer: '"SyntaxError: Unexpected end of JSON input" means the JSON parser reached the end of the text before the structure was complete. The most common causes are unclosed { or [ brackets, a truncated API response, or passing an empty string to JSON.parse().',
    content: `
      <h2>What Causes "Unexpected End of JSON Input"?</h2>
      <p>This error occurs when JSON.parse() or another JSON parser reaches the end of the input text before the document structure is complete. The JSON is incomplete or truncated.</p>
      <h3>Common Causes:</h3>
      <ol>
        <li><strong>Unclosed bracket:</strong> <code>{"name": "Alice"</code> is missing the closing <code>}</code>.</li>
        <li><strong>Truncated HTTP response:</strong> A network timeout cut the API response before it finished transmitting.</li>
        <li><strong>Empty string input:</strong> Calling <code>JSON.parse("")</code> or <code>JSON.parse(null)</code> throws this error.</li>
        <li><strong>Partial file read:</strong> Only part of a JSON file was read before parsing began.</li>
        <li><strong>Premature stream close:</strong> A server-sent event or WebSocket stream closed mid-JSON.</li>
      </ol>

      <h3>The Same Error in Other Runtimes</h3>
      <table>
        <thead><tr><th>Runtime</th><th>Message</th></tr></thead>
        <tbody>
          <tr><td>Chrome, Edge, Node.js</td><td><code>SyntaxError: Unexpected end of JSON input</code></td></tr>
          <tr><td>Firefox</td><td><code>JSON.parse: unexpected end of data at line 1 column 1 of the JSON data</code></td></tr>
          <tr><td>Safari</td><td><code>JSON Parse error: Unexpected EOF</code></td></tr>
          <tr><td>Python</td><td><code>JSONDecodeError: Expecting value: line 1 column 1 (char 0)</code> for empty input</td></tr>
          <tr><td>Go</td><td><code>unexpected end of JSON input</code></td></tr>
        </tbody>
      </table>

      <h3>Empty Body or Broken Document?</h3>
      <p>Log the length of the text you are parsing. A length of 0 means the problem is upstream: the request returned no body. A length greater than 0 means the document itself is incomplete, and the last characters show where it stops.</p>
      <ul>
        <li><strong>Length 0 from fetch:</strong> the endpoint returned <code>204 No Content</code>, a <code>HEAD</code> response, or an error with no body. Only call <code>response.json()</code> when the status is not 204 and the body is non-empty.</li>
        <li><strong>Length 0 from a file:</strong> the file is empty or was read before a writer finished. Write to a temporary file and rename it when complete, so readers never see a half-written file.</li>
        <li><strong>Ends mid-value:</strong> the response was truncated by a timeout, a proxy size limit, or a crashed server process. Compare the <code>Content-Length</code> header with the bytes received.</li>
        <li><strong>Ends after a complete-looking value:</strong> a bracket is missing. Paste the text into the <a href="/tools/json-validator">JSON Validator</a>, which marks the position where the parser expected <code>}</code> or <code>]</code>, or use the <a href="/tools/json-formatter">JSON Formatter</a> to see which nested block never closes.</li>
      </ul>

      <h3>Handling Empty Responses in fetch()</h3>
      <pre><code>async function getJson(url) {
  const res = await fetch(url);
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text.trim()) return null;
  return JSON.parse(text);
}</code></pre>
      <p>Reading the body as text first costs nothing and turns an opaque parse error into a clear check you control. In Python the equivalent guard is <code>if not resp.content: return None</code> before <code>resp.json()</code>.</p>

      <h3>Streaming and Chunked Data</h3>
      <p>When data arrives in chunks, from a WebSocket, server-sent events or a file stream, never parse each chunk on its own: a single JSON document can span several chunks. Buffer until a complete message is available, or switch to newline-delimited JSON (one document per line) so each line can be parsed independently. More causes and messages are listed in the <a href="/kb/json-errors">JSON syntax error reference</a>.</p>
    `,
    codeExample: `// Causes of "Unexpected End of JSON Input"

JSON.parse("")           // ❌ Empty string
JSON.parse('{"name"')   // ❌ Truncated — missing value and closing }
JSON.parse('[1, 2, 3')  // ❌ Missing closing ]

// Safe approach: always validate length and content
function safeParse(text) {
  if (!text || text.trim() === '') return null;
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error('JSON parse error:', e.message);
    return null;
  }
}

// Check response before parsing in fetch()
const res = await fetch('/api/data');
const text = await res.text();
if (text.length === 0) throw new Error('Empty response from API');
const data = JSON.parse(text);`,
    faqs: [
      { q: 'What does "unexpected end of JSON input" mean?', a: 'It means the JSON parser reached the end of the input string before the JSON structure was complete — usually caused by a missing closing bracket, brace, or quote.' },
      { q: 'How do I fix a truncated JSON response?', a: 'Check your server logs for timeout errors. Add response length validation before calling JSON.parse. Use our JSON Validator to identify exactly where the structure is incomplete.' },
      { q: 'Can JSON.parse() throw on an empty string?', a: 'Yes. JSON.parse("") throws SyntaxError: Unexpected end of JSON input. Always check that the string is non-empty before parsing.' },
      { q: 'Why does response.json() fail on a 204 No Content response?', a: 'A 204 response has no body, so response.json() parses an empty string and throws. Check for status 204 or an empty body before parsing.' }
    ]
  },
  {
    slug: 'json-circular-reference',
    title: 'Fix "Converting Circular Structure to JSON" — 4 Fixes',
    h1: 'Handling Circular References in JSON.stringify()',
    category: 'Troubleshooting',
    metaDesc: 'Fix "TypeError: Converting circular structure to JSON" from JSON.stringify(). Detect cycles, use a WeakSet replacer, or the flatted library. Code inside.',
    primaryTool: 'json-formatter',
    keywords: 'json circular reference, circular structure json, json stringify circular, json serialize circular, converting circular structure to json, json cycle error',
    dateModified: '2026-12-11',
    answer: '"TypeError: Converting circular structure to JSON" occurs when you call JSON.stringify() on an object that contains a reference back to itself or to a parent object. Use a custom replacer function or a library like flatted to handle circular references.',
    content: `
      <h2>Circular References in JavaScript Objects</h2>
      <p>A circular reference occurs when an object directly or indirectly references itself. <code>JSON.stringify()</code> cannot serialize circular structures because JSON is a tree format with no concept of object identity or reference reuse.</p>
      <h3>Solutions</h3>
      <ol>
        <li><strong>Custom replacer function:</strong> Track seen objects with a WeakSet and return <code>undefined</code> for circular refs.</li>
        <li><strong>json-stringify-safe:</strong> Drop-in replacement for JSON.stringify that replaces circular references with <code>"[Circular]"</code>.</li>
        <li><strong>flatted:</strong> Library that serializes circular structures using a special encoding.</li>
        <li><strong>Restructure data:</strong> Remove the circular reference from the data model before serializing.</li>
      </ol>
<h2>Reproducing the Error</h2>
<pre><code>const user = { name: 'Ana' };
user.self = user;
JSON.stringify(user);
// TypeError: Converting circular structure to JSON
//     --> starting at object with constructor 'Object'
//     --- property 'self' closes the circle</code></pre>
<p>Recent V8 versions (Chrome, Node.js) print the path that closes the circle, which tells you exactly which property to fix. Firefox reports <code>TypeError: cyclic object value</code>.</p>

<h2>Fix 1: A Replacer That Drops Repeats</h2>
<pre><code>function safeStringify(value, space) {
  const seen = new WeakSet();
  return JSON.stringify(value, (key, val) => {
    if (typeof val === 'object' &amp;&amp; val !== null) {
      if (seen.has(val)) return '[Circular]';
      seen.add(val);
    }
    return val;
  }, space);
}</code></pre>
<p>This also replaces objects that appear twice without forming a cycle (shared references), which is usually acceptable for logging.</p>

<h2>Fix 2: Serialise Only What You Need</h2>
<p>The most robust fix is to stop serialising the whole object graph. Build a plain object with the fields you want, or give your class a <code>toJSON()</code> method, which <code>JSON.stringify</code> calls automatically:</p>
<pre><code>class TreeNode {
  constructor(name, parent) { this.name = name; this.parent = parent; this.children = []; }
  toJSON() { return { name: this.name, children: this.children }; } // omit parent
}</code></pre>

<h2>Fix 3: structuredClone for Copies</h2>
<p>If you were using <code>JSON.parse(JSON.stringify(obj))</code> only to deep-copy an object, use <code>structuredClone(obj)</code> instead. It is built into modern browsers and Node.js 17+, handles cycles, and keeps <code>Date</code>, <code>Map</code> and <code>Set</code> intact.</p>

<h2>Fix 4: A Library That Preserves Cycles</h2>
<p><code>flatted</code> encodes cycles so they can be restored exactly with its own <code>parse</code>. The output is valid JSON text but not a normal object shape, so the receiving side must also use flatted.</p>

<h2>Common Sources of Cycles</h2>
<table>
  <thead><tr><th>Object</th><th>Why it is circular</th><th>What to log instead</th></tr></thead>
  <tbody>
    <tr><td>Express <code>req</code> / <code>res</code></td><td>Socket and app references</td><td><code>req.body</code>, <code>req.params</code>, <code>req.headers</code></td></tr>
    <tr><td>Axios error</td><td><code>error.request</code> holds the socket</td><td><code>error.response?.data</code>, <code>error.message</code></td></tr>
    <tr><td>DOM nodes, React elements</td><td>Parent and owner links</td><td>The data you rendered from</td></tr>
    <tr><td>ORM entities (Sequelize, TypeORM, Mongoose)</td><td>Bidirectional relations</td><td><code>entity.toJSON()</code> or a DTO</td></tr>
  </tbody>
</table>
<p>To inspect the resulting JSON, paste it into the <a href="/tools/json-formatter">JSON formatter</a>. For other serialisation failures, see the <a href="/kb/json-errors">JSON error reference</a>.</p>
    `,
    codeExample: `// Creating a circular reference
const obj = { name: 'Alice' };
obj.self = obj; // Circular reference!
JSON.stringify(obj); // ❌ TypeError: Converting circular structure to JSON

// Solution 1: Custom replacer with WeakSet
function safeStringify(obj) {
  const seen = new WeakSet();
  return JSON.stringify(obj, (key, value) => {
    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) return '[Circular]';
      seen.add(value);
    }
    return value;
  }, 2);
}

// Solution 2: flatted library
import { stringify, parse } from 'flatted';
const json = stringify(circularObj);    // Handles circular refs
const restored = parse(json);          // Restores structure`,
    faqs: [
      { q: 'What causes "Converting circular structure to JSON"?', a: 'This error occurs when JSON.stringify() encounters an object that references itself (directly or via a chain of references), creating an infinite loop.' },
      { q: 'How do I detect a circular reference in JavaScript?', a: 'Use a WeakSet to track all seen objects during traversal. If you encounter an object already in the set, it is circular.' },
      { q: 'Can I use JSON.stringify on circular data?', a: 'Not directly. Use a custom replacer function or a library like flatted or json-stringify-safe to handle circular references.' },
      { q: 'How do I deep clone an object with circular references?', a: 'Use structuredClone(obj). Unlike JSON.parse(JSON.stringify(obj)), it supports cycles and keeps Dates, Maps and Sets.' }
    ]
  },

  /* ═══════════════════════════════════════════════════════════
     DEFINITIONAL / WHAT IS PAGES (AEO)
  ═══════════════════════════════════════════════════════════ */
  {
    slug: 'what-is-json',
    title: 'What Is JSON? Syntax Rules, 6 Data Types & Examples',
    h1: 'What is JSON? The Complete Definition & Guide',
    category: 'Reference',
    metaDesc: 'What JSON (JavaScript Object Notation) is: RFC 8259 syntax rules, its six data types, valid vs invalid examples, and how APIs and config files use it.',
    primaryTool: 'json-validator',
    keywords: 'what is json, json definition, json meaning, json explained, json stands for, json syntax, json format, json data type',
    dateModified: '2026-12-11',
    answer: 'JSON (JavaScript Object Notation) is a lightweight, text-based data interchange format defined by RFC 8259 and ECMA-404. It represents data as key-value pairs, arrays, and six primitive types: strings, numbers, booleans, null, objects, and arrays.',
    content: `
      <h2>JSON Definition</h2>
      <p><strong>JSON</strong> stands for <strong>JavaScript Object Notation</strong>. It is a lightweight, text-based, language-independent data interchange format defined by <a href="https://datatracker.ietf.org/doc/html/rfc8259" style="color:var(--accent)">IETF RFC 8259</a> and ECMA-404.</p>
      <p>Despite its name, JSON is not limited to JavaScript — it is supported natively in every major programming language: Python, Java, C#, Go, Rust, PHP, Ruby, Swift, and more.</p>
      <h3>The 6 JSON Value Types</h3>
      <ul>
        <li><strong>Object</strong> (<code>{ }</code>): Unordered collection of key-value pairs. Keys must be strings.</li>
        <li><strong>Array</strong> (<code>[ ]</code>): Ordered list of any JSON values.</li>
        <li><strong>String</strong>: Double-quoted Unicode text.</li>
        <li><strong>Number</strong>: Integer or floating-point. No NaN or Infinity.</li>
        <li><strong>Boolean</strong>: Strictly lowercase <code>true</code> or <code>false</code>.</li>
        <li><strong>Null</strong>: The absence of a value, written as lowercase <code>null</code>.</li>
      </ul>
      <h3>Brief History</h3>
      <p>JSON was created by Douglas Crockford in the early 2000s and first specified in 2006 (RFC 4627). The current standard is RFC 8259 (December 2017).</p>
      <h3>Common Use Cases</h3>
      <ul>
        <li>REST API request and response payloads</li>
        <li>Configuration files (package.json, tsconfig.json, appsettings.json)</li>
        <li>NoSQL document storage (MongoDB, Firestore, DynamoDB)</li>
        <li>Web browser localStorage and sessionStorage</li>
        <li>Data exchange between microservices</li>
      </ul>
<h2>A Simple JSON Example</h2>
<pre><code>{
  "id": 1024,
  "name": "Ana Silva",
  "verified": true,
  "manager": null,
  "skills": ["SQL", "Python"],
  "address": { "city": "Lisbon", "country": "PT" }
}</code></pre>
<p>This one object uses all six value types: a number, strings, a boolean, null, an array and a nested object.</p>

<h2>Syntax Rules at a Glance</h2>
<ul>
  <li>Keys and strings use double quotes. Single quotes are invalid.</li>
  <li>No trailing comma after the last item in an object or array.</li>
  <li>No comments.</li>
  <li><code>true</code>, <code>false</code> and <code>null</code> are lowercase.</li>
  <li>Numbers have no leading zeros, no leading plus sign, and no <code>NaN</code> or <code>Infinity</code>.</li>
  <li>Files should be UTF-8 and use the <code>.json</code> extension. The media type is <code>application/json</code>.</li>
</ul>
<p>When one of these rules is broken, parsers fail with errors like <a href="/kb/json-unexpected-token">Unexpected token</a> or <a href="/kb/json-unexpected-end-of-input">Unexpected end of JSON input</a>.</p>

<h2>Parsing JSON in Practice</h2>
<pre><code>const text = '{"name":"Ana","skills":["SQL"]}';
const user = JSON.parse(text);   // text to object
user.skills.push('Python');
const out = JSON.stringify(user, null, 2);   // object to text</code></pre>
<p>Every major language has the same two operations. See the guides for <a href="/kb/json-in-python">Python</a>, <a href="/kb/json-in-java">Java</a> and <a href="/kb/json-in-go">Go</a>.</p>

<h2>JSON Compared with Other Formats</h2>
<table>
  <thead><tr><th>Format</th><th>Strength</th><th>Compared with JSON</th></tr></thead>
  <tbody>
    <tr><td><a href="/kb/json-vs-xml">XML</a></td><td>Attributes, namespaces, documents</td><td>More verbose, slower to parse</td></tr>
    <tr><td><a href="/kb/json-vs-yaml">YAML</a></td><td>Comments, readable config</td><td>A superset of JSON, easier to break</td></tr>
    <tr><td><a href="/kb/json-vs-csv">CSV</a></td><td>Flat tables, spreadsheets</td><td>No nesting or types</td></tr>
    <tr><td><a href="/kb/json-vs-toml">TOML</a></td><td>Hand-written config files</td><td>Less suited to deep nesting</td></tr>
  </tbody>
</table>

<h2>Next Steps</h2>
<p>Check any JSON with the <a href="/tools/json-validator">JSON validator</a>, make it readable with the <a href="/tools/json-formatter">JSON formatter</a>, and follow the <a href="/kb/json-tutorials">JSON learning path</a> for parsing, validation and conversion.</p>
    `,
    codeExample: `// A valid JSON document demonstrating all 6 types:
{
  "name": "JSON2X",          // string
  "version": 2.8,            // number
  "isActive": true,          // boolean
  "deletedAt": null,         // null
  "tags": ["json", "tools"], // array
  "meta": {                  // object
    "author": "JSON2X Team",
    "license": "MIT"
  }
}`,
    faqs: [
      { q: 'What does JSON stand for?', a: 'JSON stands for JavaScript Object Notation.' },
      { q: 'What is JSON used for?', a: 'JSON is used primarily for data interchange between web clients and servers via REST APIs, for application configuration files, and for storing documents in NoSQL databases.' },
      { q: 'Is JSON the same as JavaScript?', a: 'No. JSON is a data format inspired by JavaScript object literal syntax, but it is a separate standard. JSON does not support functions, comments, undefined, NaN, or Infinity.' },
      { q: 'Which RFC defines JSON?', a: 'JSON is defined by IETF RFC 8259 (the current standard) and ISO/IEC 21778. The original specification was RFC 4627.' },
      { q: 'What is the file extension and MIME type for JSON?', a: 'JSON files use the .json extension, and the registered media type is application/json.' },
      { q: 'Can JSON contain comments?', a: 'No. Standard JSON (RFC 8259) has no comment syntax. Formats such as JSONC, JSON5 or YAML are used when comments are needed.' }
    ]
  },
  {
    slug: 'what-is-json-schema',
    title: 'What Is JSON Schema? Draft-07 Keywords & Examples',
    h1: 'What is JSON Schema? The Complete Guide',
    category: 'Reference',
    metaDesc: 'JSON Schema defined: Draft-07 keywords (type, required, properties, format), how validation works, and how to generate a schema automatically.',
    primaryTool: 'json-schema-generator',
    keywords: 'what is json schema, json schema definition, json schema draft 07, json schema validation, json schema guide, json schema generator, json schema properties',
    dateModified: '2026-12-11',
    answer: 'JSON Schema is a vocabulary for annotating and validating JSON documents, defined by the json-schema.org specification. Draft-07 is the most widely supported version, used by OpenAPI, Swagger, Ajv, and Postman to validate API payloads against expected data types and formats.',
    content: `
      <h2>JSON Schema Definition</h2>
      <p>JSON Schema is a declarative specification language for describing the structure and validation constraints of JSON documents. A JSON Schema is itself a valid JSON document that uses reserved keywords like <code>type</code>, <code>properties</code>, <code>required</code>, and <code>format</code>.</p>
      <h3>Key JSON Schema Keywords (Draft-07)</h3>
      <ul>
        <li><code>type</code> — Value type: string, number, integer, boolean, array, object, null.</li>
        <li><code>properties</code> — Defines the expected keys and their schemas for an object.</li>
        <li><code>required</code> — Array of property names that must be present.</li>
        <li><code>format</code> — Semantic format: "date-time", "email", "uuid", "uri".</li>
        <li><code>enum</code> — Restricts the value to a specific set of allowed values.</li>
        <li><code>minimum</code> / <code>maximum</code> — Numeric range constraints.</li>
        <li><code>minLength</code> / <code>maxLength</code> — String length constraints.</li>
        <li><code>pattern</code> — Regular expression constraint for strings.</li>
        <li><code>items</code> — Schema for array elements.</li>
        <li><code>$ref</code> — Reference to another schema definition.</li>
      </ul>
      <h3>Common Validators Supporting JSON Schema</h3>
      <p>Ajv (JavaScript), jsonschema (Python), Jackson (Java), Newtonsoft (C#), OpenAPI/Swagger (all languages).</p>
<h2>A Complete Example</h2>
<pre><code>{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "id": { "type": "integer", "minimum": 1 },
    "email": { "type": "string", "format": "email" },
    "role": { "enum": ["admin", "editor", "viewer"] },
    "tags": { "type": "array", "items": { "type": "string" }, "uniqueItems": true }
  },
  "required": ["id", "email"],
  "additionalProperties": false
}</code></pre>
<p>This accepts <code>{"id": 7, "email": "ana@example.com"}</code> and rejects <code>{"id": 0, "email": "ana@example.com", "admin": true}</code> for two reasons: <code>id</code> is below the minimum, and <code>admin</code> is not a declared property.</p>

<h2>Validating in Code</h2>
<pre><code>import Ajv from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);

if (!validate(data)) {
  console.log(validate.errors);
}</code></pre>
<p>Note that in Ajv, <code>format</code> keywords such as <code>email</code> are only checked after you add the <code>ajv-formats</code> plugin. Python projects typically use the <code>jsonschema</code> package.</p>

<h2>Combining and Reusing Schemas</h2>
<ul>
  <li><code>allOf</code>, <code>anyOf</code>, <code>oneOf</code> and <code>not</code> combine schemas.</li>
  <li><code>definitions</code> (Draft-07) or <code>$defs</code> (2019-09 and later) hold reusable parts, referenced with <code>$ref</code>.</li>
  <li><code>if</code>, <code>then</code> and <code>else</code> (since Draft-07) apply rules conditionally.</li>
</ul>

<h2>Where JSON Schema Is Used</h2>
<p>OpenAPI 3.0 uses an extended subset of JSON Schema for request and response bodies, and OpenAPI 3.1 is fully aligned with Draft 2020-12. Editors such as VS Code use schemas for autocompletion in config files, and many form libraries render forms from a schema. Generate a starting schema from a sample with the <a href="/tools/json-schema-generator">JSON Schema generator</a>, then read <a href="/kb/json-schema">the JSON Schema guide</a> and <a href="/kb/json-validation">syntax vs schema validation</a>.</p>
    `,
    codeExample: `{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "title": "User",
  "required": ["id", "email", "name"],
  "properties": {
    "id": {
      "type": "integer",
      "minimum": 1
    },
    "email": {
      "type": "string",
      "format": "email"
    },
    "name": {
      "type": "string",
      "minLength": 2,
      "maxLength": 100
    },
    "role": {
      "type": "string",
      "enum": ["admin", "editor", "viewer"]
    },
    "createdAt": {
      "type": "string",
      "format": "date-time"
    }
  }
}`,
    faqs: [
      { q: 'What is JSON Schema used for?', a: 'JSON Schema is used to validate API request and response payloads, generate documentation, auto-generate TypeScript types, and define OpenAPI component schemas.' },
      { q: 'What is the difference between JSON Schema Draft-07 and Draft 2020-12?', a: 'Draft 2020-12 is newer and adds features like unevaluatedProperties and dynamic references. Draft-07 remains the most widely supported version in tooling.' },
      { q: 'How do I generate a JSON Schema automatically?', a: 'Use our free JSON Schema Generator at json2x.com/tools/json-schema-generator — paste any JSON payload and get a Draft-07 schema instantly.' },
      { q: 'Why does my format: email rule not reject invalid emails?', a: 'Many validators treat format as an annotation by default. In Ajv you must add the ajv-formats plugin for format keywords to be checked.' },
      { q: 'What does additionalProperties: false do?', a: 'It rejects any key that is not listed in properties (or matched by patternProperties), which catches typos and unexpected fields.' }
    ]
  },
  {
    slug: 'what-is-jsonpath',
    title: 'What Is JSONPath? RFC 9535 Query Syntax Explained',
    h1: 'What is JSONPath? The Complete RFC 9535 Guide',
    category: 'Reference',
    metaDesc: 'JSONPath defined: the RFC 9535 standard for querying JSON with root $, recursive descent, and filter expressions. Syntax table and a live tester.',
    primaryTool: 'jsonpath',
    keywords: 'what is jsonpath, jsonpath definition, jsonpath rfc 9535, jsonpath syntax, jsonpath query, jsonpath examples, jsonpath tester',
    dateModified: '2026-12-11',
    answer: 'JSONPath is a query language for extracting data from JSON documents, standardized by IETF RFC 9535. The root of a JSON document is represented by $ and paths use dot notation ($.user.name) or bracket notation ($["user"]["name"]) to navigate nested structures.',
    content: `
      <h2>JSONPath Definition</h2>
      <p>JSONPath is a declarative query language for JSON, standardized by <a href="https://datatracker.ietf.org/doc/html/rfc9535" style="color:var(--accent)">IETF RFC 9535</a> (2024). It enables XPath-like navigation of JSON trees without writing imperative traversal code.</p>
      <h3>Core JSONPath Syntax</h3>
      <ul>
        <li><code>$</code> — Root of the document.</li>
        <li><code>.key</code> or <code>["key"]</code> — Access object property.</li>
        <li><code>[n]</code> — Access array element at index n (0-based).</li>
        <li><code>[*]</code> — Wildcard — all elements or properties.</li>
        <li><code>..</code> — Recursive descent — search all levels.</li>
        <li><code>[-1]</code> — Last element in an array.</li>
        <li><code>[0,2]</code> — Union — specific indices.</li>
        <li><code>[0:3]</code> — Slice — elements from index 0 to 2.</li>
        <li><code>[?(@.price &lt; 10)]</code> — Filter expression — elements matching condition.</li>
      </ul>
<h2>JSONPath Examples on a Real Document</h2>
<p>Given this order document:</p>
<pre><code>{
  "store": "north",
  "orders": [
    { "id": 1, "total": 12.5, "items": [{ "sku": "A1" }] },
    { "id": 2, "total": 7.0,  "items": [{ "sku": "B2" }, { "sku": "C3" }] }
  ]
}</code></pre>
<table>
  <thead><tr><th>Expression</th><th>Result</th></tr></thead>
  <tbody>
    <tr><td><code>$.store</code></td><td><code>"north"</code></td></tr>
    <tr><td><code>$.orders[0].id</code></td><td><code>1</code></td></tr>
    <tr><td><code>$.orders[*].total</code></td><td><code>12.5, 7.0</code></td></tr>
    <tr><td><code>$..sku</code></td><td><code>"A1", "B2", "C3"</code></td></tr>
    <tr><td><code>$.orders[?@.total &gt; 10].id</code></td><td><code>1</code></td></tr>
    <tr><td><code>$.orders[-1].items[0].sku</code></td><td><code>"B2"</code></td></tr>
  </tbody>
</table>
<p>A JSONPath query always returns a list of matches (a "nodelist"), even when only one value matches or none do.</p>

<h2>Filter Syntax in RFC 9535</h2>
<p>RFC 9535 writes filters as <code>[?expression]</code>, where <code>@</code> is the current element. The older, pre-standard form <code>[?(@.price &lt; 10)]</code> with parentheses is still accepted, because parentheses are allowed around any expression. The standard adds comparison operators (<code>==</code>, <code>!=</code>, <code>&lt;</code>, <code>&lt;=</code>, <code>&gt;</code>, <code>&gt;=</code>), logical <code>&amp;&amp;</code>, <code>||</code> and <code>!</code>, and functions such as <code>length()</code>, <code>count()</code>, <code>match()</code>, <code>search()</code> and <code>value()</code>.</p>

<h2>JSONPath vs JSON Pointer vs jq</h2>
<ul>
  <li><strong>JSON Pointer</strong> (RFC 6901) addresses exactly one value with a path like <code>/orders/0/id</code>. It has no wildcards or filters and is used by JSON Patch and JSON Schema <code>$ref</code>.</li>
  <li><strong>JSONPath</strong> selects zero or more values with wildcards, recursion and filters. It is read-only.</li>
  <li><strong>jq</strong> is a full transformation language for the command line. It can reshape output, which JSONPath cannot.</li>
</ul>

<h2>Implementation Differences</h2>
<p>Libraries written before 2024 disagree on edge cases such as filter syntax, negative indexes and how results are ordered. If a query works in one tool but not another, check whether the library follows RFC 9535. You can test expressions against your own data in the <a href="/tools/jsonpath">JSONPath tester</a>, and the <a href="/kb/jsonpath">JSONPath guide</a> covers common query patterns.</p>
    `,
    codeExample: `// Sample JSON:
{
  "store": {
    "books": [
      { "title": "Moby Dick", "price": 8.99, "category": "classic" },
      { "title": "Dune",      "price": 12.99, "category": "scifi" },
      { "title": "Hamlet",    "price": 6.99, "category": "classic" }
    ]
  }
}

// JSONPath Queries:
$.store.books[*].title       // All book titles
$.store.books[0].price       // Price of first book: 8.99
$.store.books[-1]            // Last book (Hamlet)
$..price                     // All prices anywhere: [8.99, 12.99, 6.99]
$.store.books[?(@.price < 10)] // Books under $10
$.store.books[?(@.category == "classic")].title // Classic book titles`,
    faqs: [
      { q: 'What does $ mean in JSONPath?', a: 'The dollar sign ($) represents the root of the JSON document. All JSONPath expressions must start with $.' },
      { q: 'What is the difference between .. and . in JSONPath?', a: 'Single dot (.) accesses a direct child. Double dot (..) is recursive descent — it searches all nested levels for the specified key.' },
      { q: 'Is JSONPath standardized?', a: 'Yes. JSONPath was officially standardized by IETF as RFC 9535 in 2024.' },
      { q: 'How do I test JSONPath expressions online?', a: 'Use our free JSONPath Tester at json2x.com/tools/jsonpath to evaluate expressions against real JSON interactively.' },
      { q: 'What is the difference between JSONPath and JSON Pointer?', a: 'JSON Pointer (RFC 6901) points to exactly one value with a path such as /orders/0/id. JSONPath (RFC 9535) can return many values using wildcards, recursive descent and filters.' },
      { q: 'Why does my JSONPath query return an array?', a: 'A JSONPath query returns a nodelist, the list of every value that matched. Even a path that matches one value returns a list with one entry, and a path that matches nothing returns an empty list.' }
    ]
  },
  {
    slug: 'what-is-json-rfc8259',
    title: 'What Is RFC 8259? The Official JSON Standard Explained',
    h1: 'RFC 8259: The Official JSON Specification Guide',
    category: 'Reference',
    metaDesc: 'RFC 8259 is the IETF JSON standard: grammar, the six data types, string escaping, number encoding, and the UTF-8 rules strict parsers enforce.',
    primaryTool: 'json-validator',
    keywords: 'rfc 8259, json rfc 8259, what is rfc 8259, json standard, json specification, json ietf standard, json ecma 404',
    dateModified: '2026-12-11',
    answer: 'RFC 8259 is the official IETF Internet Standard defining the JSON data interchange format. Published in December 2017, it supersedes RFC 7159 and RFC 4627. It mandates UTF-8 encoding, strict double quotes, no comments, no trailing commas, and no leading zeros in numbers.',
    content: `
      <h2>RFC 8259: The JSON Standard</h2>
      <p><strong>RFC 8259</strong> (published December 2017) is the authoritative IETF Internet Standard for the JSON data interchange format. It is co-published with ISO/IEC 21778:2017 and technically equivalent to ECMA-404.</p>
      <h3>Key Requirements of RFC 8259</h3>
      <ol>
        <li><strong>Encoding:</strong> JSON text MUST be UTF-8 encoded.</li>
        <li><strong>Double quotes only:</strong> String values and object keys must use double quotes (<code>"</code>).</li>
        <li><strong>No comments:</strong> JSON does not define any comment syntax.</li>
        <li><strong>No trailing commas:</strong> A comma after the last element in an object or array is illegal.</li>
        <li><strong>No leading zeros:</strong> Numbers like <code>0123</code> are invalid.</li>
        <li><strong>No NaN or Infinity:</strong> These IEEE 754 values have no JSON representation.</li>
        <li><strong>Lowercase literals:</strong> <code>true</code>, <code>false</code>, and <code>null</code> must be lowercase.</li>
      </ol>
      <h3>RFC 8259 History</h3>
      <ul>
        <li>RFC 4627 (2006) — Original JSON specification by Douglas Crockford.</li>
        <li>RFC 7159 (2014) — First revision, clarified interoperability.</li>
        <li>RFC 8259 (2017) — Current standard, mandates UTF-8.</li>
      </ul>
<h2>What RFC 8259 Says About Numbers</h2>
<p>The grammar allows an optional minus sign, an integer part, an optional fraction and an optional exponent, so <code>-0.5</code>, <code>10</code> and <code>1.2e3</code> are valid, while <code>+1</code>, <code>.5</code>, <code>5.</code> and <code>0x1F</code> are not. The specification does not set a size limit, but warns that values outside the range of IEEE 754 double precision may not be handled the same way by every implementation. In practice, integers larger than 2<sup>53</sup> − 1 (9007199254740991) can lose precision in JavaScript, which is why many APIs send large IDs as strings.</p>

<h2>Duplicate Keys</h2>
<p>RFC 8259 says names within an object SHOULD be unique. It does not forbid duplicates, but it warns that behaviour is then unpredictable: most parsers keep the last value, some keep the first, and some raise an error. Never rely on duplicate keys.</p>

<h2>Strings and Escapes</h2>
<p>Strings must escape the double quote, the backslash and control characters U+0000 to U+001F. The allowed escapes are <code>\\"</code>, <code>\\\\</code>, <code>\\/</code>, <code>\\b</code>, <code>\\f</code>, <code>\\n</code>, <code>\\r</code>, <code>\\t</code> and <code>\\uXXXX</code>. Characters outside the Basic Multilingual Plane, such as most emoji, are written as a surrogate pair of two <code>\\u</code> escapes when escaped. See <a href="/kb/json-escaping">JSON escaping</a> for examples.</p>

<h2>Top-Level Values and Media Type</h2>
<p>Since RFC 7159, a JSON text can be any value, not only an object or array, so <code>"hello"</code> and <code>42</code> are complete JSON documents. The registered media type is <code>application/json</code>, and it has no charset parameter because the encoding is always UTF-8. Implementations must not add a byte order mark when sending JSON, but parsers may ignore one if present.</p>

<h2>Checking Compliance</h2>
<p>The <a href="/tools/json-validator">JSON validator</a> parses input with a strict RFC 8259 parser and reports the exact line and column of any violation. For a deeper walk through the grammar, read the <a href="/docs/rfc8259-json-specification">RFC 8259 specification docs</a>.</p>
    `,
    codeExample: `// RFC 8259 Compliance Examples

// ✅ Valid RFC 8259 JSON:
{
  "name": "Alice",
  "age": 30,
  "active": true,
  "data": null,
  "roles": ["admin", "editor"]
}

// ❌ Invalid under RFC 8259:
{
  'name': 'Alice',     // ❌ Single quotes
  age: 30,             // ❌ Unquoted key
  "items": [1, 2,],   // ❌ Trailing comma
  "val": 0123,         // ❌ Leading zero
  // comment           // ❌ Comment
  "nan": NaN           // ❌ NaN is not JSON
}`,
    faqs: [
      { q: 'What does RFC 8259 stand for?', a: 'RFC 8259 is a "Request for Comments" document published by the IETF (Internet Engineering Task Force) that defines the official JSON data interchange format standard.' },
      { q: 'How is RFC 8259 different from ECMA-404?', a: 'RFC 8259 and ECMA-404 are technically equivalent standards. RFC 8259 additionally mandates UTF-8 encoding for interoperability.' },
      { q: 'Does RFC 8259 allow JavaScript object literal syntax?', a: 'No. RFC 8259 JSON is stricter than JavaScript object literals. It forbids single quotes, unquoted keys, trailing commas, comments, undefined, and NaN.' },
      { q: 'Does RFC 8259 allow duplicate keys?', a: 'It says keys SHOULD be unique but does not forbid duplicates. Parser behaviour with duplicates varies, so avoid them.' },
      { q: 'Can a JSON document be just a string or a number?', a: 'Yes. Since RFC 7159, and in RFC 8259, any JSON value can be the top-level value, including a string, number, boolean or null.' }
    ]
  }
];


import type { BlogArticle } from './blog';
import { BT, code, table } from './blog-code';

/** Blog posts 13–17. Bodies are trusted HTML; code samples go through code(), which escapes them. */
export const BLOG_POSTS_3: BlogArticle[] = [
  {
    slug: 'synthesizing-idiomatic-backend-models-go-rust-python',
    title: 'Synthesizing Idiomatic Backend Models: Go Structs, Rust Serde & Python Pydantic',
    metaTitle: 'Idiomatic Go Structs, Rust Serde & Pydantic from JSON',
    metaDesc: 'How to generate strongly-typed Go structs with json tags, Rust Serde models with derive macros, and Python Pydantic v2 classes from sample JSON.',
    h1: 'Synthesizing Strongly-Typed Models in Go, Rust & Python',
    category: 'Backend',
    readTime: '9 min read',
    date: '2026-08-03',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-to-code',
    tags: ['Go', 'Rust', 'Python', 'Pydantic', 'Serde'],
    intro: `Consuming a webhook or third-party API in a typed backend language starts with model definitions: one struct or class per nested object, with the right field names and types. Writing them by hand is slow and error-prone. This article shows the real output of generating Go, Rust and Python models from one payload, then the changes that make each one idiomatic and safe.`,
    sections: [
      {
        heading: 'The sample payload',
        body: `<p>A payment webhook with nesting, an array of objects and a null field:</p>
${code('json', String.raw`
{
  "event_id": "evt_9",
  "created_at": 1767225600,
  "livemode": false,
  "data": {
    "object_id": "pi_3",
    "amount_cents": 4200,
    "currency": "eur",
    "metadata": { "order_ref": "A-1" }
  },
  "refunds": [{ "amount_cents": 500 }],
  "coupon": null
}
`)}`
      },
      {
        heading: 'Go: structs with json tags',
        body: `<p>Output of the <a href="/tools/json-to-code">JSON to Go, Rust and Python generator</a>, trimmed to the top-level struct:</p>
${code('go', String.raw`
type WebhookEvent struct {
	EventId   string      ${BT}json:"event_id"${BT}
	CreatedAt int         ${BT}json:"created_at"${BT}
	Livemode  bool        ${BT}json:"livemode"${BT}
	Data      Data        ${BT}json:"data"${BT}
	Refunds   []Refunds   ${BT}json:"refunds"${BT}
	Coupon    interface{} ${BT}json:"coupon"${BT}
}
`)}
<p>Field names are converted to exported PascalCase, and the tag keeps the original JSON key. Before committing it:</p>
<ul>
  <li>Rename <code>EventId</code> and <code>ObjectId</code> to <code>EventID</code> and <code>ObjectID</code>; Go style keeps initialisms in capitals, and linters flag the difference.</li>
  <li>Use <code>int64</code> for Unix timestamps and amounts so the size does not depend on the platform.</li>
  <li>Replace <code>interface{}</code> with a real type. For a nullable field, use a pointer such as <code>*Coupon</code>; it is <code>nil</code> when the JSON value is null or missing.</li>
  <li>Add <code>,omitempty</code> to tags of optional fields if you also encode these structs.</li>
</ul>
${code('go', String.raw`
var ev WebhookEvent
dec := json.NewDecoder(r.Body)
dec.DisallowUnknownFields() // optional: fail on fields you did not model
if err := dec.Decode(&ev); err != nil {
	http.Error(w, err.Error(), http.StatusBadRequest)
	return
}
`)}`
      },
      {
        heading: 'Rust: Serde derive structs',
        body: `${code('rust', String.raw`
use serde::{Serialize, Deserialize};

#[derive(Default, Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WebhookEvent {
    pub event_id: String,
    pub created_at: i64,
    pub livemode: bool,
    pub data: Data,
    pub refunds: Vec<Refunds>,
    pub coupon: Option<serde_json::Value>,
}
`)}
<p>Fields use snake_case. When a JSON key is camelCase, the generator adds <code>#[serde(rename = "userId")]</code> to each field; for a whole struct of camelCase keys, one <code>#[serde(rename_all = "camelCase")]</code> on the struct is tidier. Other changes worth making:</p>
<ul>
  <li>Replace <code>Option&lt;serde_json::Value&gt;</code> with <code>Option&lt;Coupon&gt;</code> once you know the shape.</li>
  <li>Add <code>#[serde(default)]</code> to fields that may be missing, so deserialisation does not fail.</li>
  <li>Rename <code>Refunds</code> to <code>Refund</code>: the struct describes one item.</li>
</ul>
${code('rust', String.raw`
let event: WebhookEvent = serde_json::from_str(&body)?;
println!("{} cents", event.data.amount_cents);
`)}`
      },
      {
        heading: 'Python: Pydantic v2 models',
        body: `${code('python', String.raw`
from typing import List, Optional, Any
from pydantic import BaseModel

class Metadata(BaseModel):
    order_ref: str

class Data(BaseModel):
    object_id: str
    amount_cents: int
    currency: str
    metadata: Metadata

class Refunds(BaseModel):
    amount_cents: int

class WebhookEvent(BaseModel):
    event_id: str
    created_at: int
    livemode: bool
    data: Data
    refunds: List[Refunds]
    coupon: Optional[Any] = None
`)}
<p>Nested models are defined before the models that use them, so the module imports without forward-reference errors. Validate raw bytes directly, which is faster than <code>json.loads</code> followed by the constructor:</p>
${code('python', String.raw`
event = WebhookEvent.model_validate_json(request_body)

# camelCase keys: keep snake_case attributes and accept the JSON names
from pydantic import ConfigDict
from pydantic.alias_generators import to_camel

class Order(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)
    order_ref: str          # reads "orderRef"
`)}
<p>Swap <code>created_at: int</code> for <code>datetime</code> if you want Pydantic to convert the Unix timestamp; it accepts both numbers and ISO strings.</p>`
      },
      {
        heading: 'One sample is not a contract',
        body: `<p>All three generators type each field from the value they see. A field missing from the sample is missing from the model, a null field has no useful type, and an empty array gives no item type. Generate from the richest example you have, then compare the model with the provider's API reference, which usually lists optional fields and enum values the sample cannot show.</p>`
      }
    ],
    faqs: [
      { q: 'Is Pydantic v2 supported for Python models?', a: 'Yes. The output uses BaseModel with standard type hints, which Pydantic v2 validates directly, and nested classes are emitted before the classes that use them.' },
      { q: 'How does the generator handle camelCase JSON keys?', a: 'Go keeps the original key in the json tag. Rust converts field names to snake_case and adds a serde rename attribute. Python keeps the key as the attribute name; add an alias generator for snake_case attributes.' },
      { q: 'What type does a null value get?', a: 'interface{} in Go, Option<serde_json::Value> in Rust and Optional[Any] in Python. Replace it with the real type once you know it.' }
    ]
  },
  {
    slug: 'automating-api-contracts-with-draft-07-json-schema',
    title: 'Automating API Contracts with Draft-07 JSON Schema Inference',
    metaTitle: 'Automate API Contracts with Draft-07 JSON Schema Inference',
    metaDesc: 'Infer a Draft-07 JSON Schema from a sample payload, then add required fields, formats and enums by hand and validate requests with Ajv or Python.',
    h1: 'Automating API Contracts with Draft-07 JSON Schema',
    category: 'API Design',
    readTime: '9 min read',
    date: '2026-08-02',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-schema-generator',
    tags: ['JSON Schema', 'Draft-07', 'API Contracts', 'Validation'],
    intro: `JSON Schema describes what a valid document looks like: which fields exist, their types, which are required and what values are allowed. It powers contract tests, request validation and OpenAPI. Writing one from scratch is tedious, so this guide starts from an inferred schema and shows exactly what to add by hand to turn it into a contract that catches real bugs.`,
    sections: [
      {
        heading: 'What inference gives you',
        body: `<p>Paste a payload into the <a href="/tools/json-schema-generator">JSON Schema generator</a> and it produces a Draft-07 schema with a <code>type</code> for every value, <code>properties</code> for every object and an <code>items</code> schema for every array, inferred from its first element. Two options add more: marking every key present in the sample as <code>required</code>, and copying sample values into <code>examples</code>.</p>
${code('json', String.raw`
{ "id": "6f1c2c1e-8a8e-4d3b-9b7e-3f2a1c9d0e11", "email": "ada@example.com", "status": "active", "age": 36, "tags": ["beta"] }
`)}
${code('json', String.raw`
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "id": { "type": "string" },
    "email": { "type": "string" },
    "status": { "type": "string" },
    "age": { "type": "number" },
    "tags": { "type": "array", "items": { "type": "string" } }
  },
  "required": ["id", "email", "status", "age", "tags"]
}
`)}
<p>That already rejects a missing field or a number sent as a string. Everything else a sample cannot show, you add.</p>`
      },
      {
        heading: 'Tightening the schema by hand',
        body: `${code('json', String.raw`
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "email": { "type": "string", "format": "email" },
    "status": { "type": "string", "enum": ["active", "suspended", "deleted"] },
    "age": { "type": "integer", "minimum": 0, "maximum": 150 },
    "tags": { "type": "array", "items": { "type": "string" }, "uniqueItems": true, "maxItems": 20 },
    "nickname": { "type": ["string", "null"] }
  },
  "required": ["id", "email", "status"],
  "additionalProperties": false
}
`)}
<ul>
  <li><strong>format</strong> marks strings that are dates (<code>date-time</code>), emails, UUIDs or URIs. Validators only enforce formats when told to, as shown below.</li>
  <li><strong>enum</strong> lists the allowed values; inference only sees one.</li>
  <li><strong>integer</strong> instead of <code>number</code> rejects <code>36.5</code>.</li>
  <li><strong>required</strong> should list what the API guarantees, not everything the sample happened to contain.</li>
  <li><strong>additionalProperties: false</strong> rejects unknown fields, which catches typos such as <code>emial</code>. Leave it off for responses from APIs that add fields over time.</li>
</ul>`
      },
      {
        heading: 'Validating in Node.js with Ajv',
        body: `${code('javascript', String.raw`
// npm install ajv ajv-formats
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import schema from './user.schema.json' with { type: 'json' };

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);                 // without this, "format" is not checked
const validate = ajv.compile(schema);

if (!validate(body)) {
  // e.g. [{ instancePath: '/age', message: 'must be integer' }]
  return res.status(400).json({ errors: validate.errors });
}
`)}
<p>Compile once at startup and reuse the function; compiling per request is the most common Ajv performance mistake. The default <code>Ajv</code> class targets Draft-07; for 2020-12 schemas import <code>Ajv2020</code> from <code>ajv/dist/2020</code>.</p>`
      },
      {
        heading: 'Validating in Python',
        body: `${code('python', String.raw`
# pip install jsonschema
from jsonschema import Draft7Validator, FormatChecker

validator = Draft7Validator(schema, format_checker=FormatChecker())
for error in validator.iter_errors(payload):
    print(list(error.path), error.message)
`)}
<p>Some formats need extra packages to be checked; <code>pip install "jsonschema[format]"</code> installs them.</p>`
      },
      {
        heading: 'Draft-07 or 2020-12?',
        body: `<p>Draft-07 is still the most widely supported version across validators and tools. The newer 2020-12 draft is what OpenAPI 3.1 uses. The differences you are most likely to meet:</p>
${table(['Feature', 'Draft-07', '2020-12'], [
  ['Reusable definitions', '<code>definitions</code>', '<code>$defs</code>'],
  ['Tuple items', '<code>items</code> as an array', '<code>prefixItems</code>'],
  ['Extra tuple items', '<code>additionalItems</code>', '<code>items</code>'],
  ['Unknown properties through combined schemas', 'Not possible', '<code>unevaluatedProperties</code>']
])}
<p>A generated Draft-07 schema for ordinary objects and arrays is valid 2020-12 once you change <code>$schema</code>, because it uses none of the changed keywords.</p>`
      }
    ],
    faqs: [
      { q: 'Which JSON Schema draft does the generator produce?', a: 'Draft-07, which Ajv, Postman, Python jsonschema and most other validators support.' },
      { q: 'Does the generator detect formats such as email or date-time?', a: 'No. Every string is typed as string. Add format, enum and range keywords by hand after generating, because one sample cannot show them reliably.' },
      { q: 'Why does Ajv ignore my format keywords?', a: 'Ajv only checks formats when the ajv-formats plugin is added with addFormats(ajv). Without it, format is treated as an annotation.' }
    ]
  },
  {
    slug: 'zero-pii-api-testing-with-synthetic-json-mock-data',
    title: 'Zero-PII API Testing with Synthetic JSON Mock Data Generation',
    metaTitle: 'Zero-PII API Testing with Synthetic JSON Mock Data',
    metaDesc: 'How to generate realistic synthetic JSON datasets for users, products, and server logs for API testing without GDPR/CCPA PII compliance risks.',
    h1: 'Zero-PII Testing with Synthetic JSON Mock Datasets',
    category: 'Security',
    readTime: '8 min read',
    date: '2026-08-01',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-mock-generator',
    tags: ['Mock Data', 'Synthetic Data', 'PII Compliance', 'Testing'],
    intro: `Copying production data into a test environment is the fastest way to get realistic fixtures and one of the most common ways personal data leaks. Under GDPR, a staging database with real customer records is still processing personal data, with all the obligations that brings. Synthetic data avoids the problem. This guide shows how to generate it, serve it to a frontend, and make it cover the cases that break code.`,
    sections: [
      {
        heading: 'Why production copies are a risk',
        body: `<p>Test environments have weaker controls than production: more people have access, logs are verbose, backups are forgotten and screenshots end up in tickets. Every copy of a real email address or order history is another place a breach can start, and data protection laws such as GDPR and CCPA apply to it wherever it sits. Masking helps but is easy to get wrong; a free-text "notes" field can hold anything.</p>
<p>Synthetic records contain no real people, so a leaked fixture file exposes nothing.</p>`
      },
      {
        heading: 'Generating a dataset',
        body: `<p>The <a href="/tools/json-mock-generator">mock JSON generator</a> has four templates: users, products, transactions and logs. Choose a template and a record count, optionally wrap the array in a root key such as <code>"data"</code>, and choose minified, two-space or four-space output. A users record looks like this:</p>
${code('json', String.raw`
{
  "id": 1001,
  "name": "Frank Wilson",
  "email": "frank.wilson@acme.org",
  "role": "analyst",
  "is_active": true,
  "score": 1.92,
  "created_at": "2026-09-04T18:47:13.706Z"
}
`)}
<p>Transactions carry an id, user id, amount, currency, status and timestamp; logs carry a timestamp, level, service, message, duration and HTTP status. Generation runs in the page, and the values are random on every run.</p>`
      },
      {
        heading: 'Serving mock data to a frontend',
        body: `<p>Two common ways to put the generated file behind an API during development:</p>
${code('bash', String.raw`
# A whole fake REST API from one file: GET /users, GET /users/1001, ...
# db.json: { "users": [ ...generated records... ] }
npx json-server db.json
`)}
${code('javascript', String.raw`
// Mock Service Worker: intercept requests in the browser or in tests
import { http, HttpResponse } from 'msw';
import users from './fixtures/users.json';

export const handlers = [
  http.get('/api/users', () => HttpResponse.json(users)),
  http.get('/api/users/:id', ({ params }) => {
    const user = users.find((u) => String(u.id) === params.id);
    return user ? HttpResponse.json(user) : new HttpResponse(null, { status: 404 });
  }),
];
`)}`
      },
      {
        heading: 'Repeatable data for automated tests',
        body: `<p>Random data is fine for demos but bad for tests: a failure you cannot reproduce is a failure you cannot fix. Commit generated fixtures to the repository, or generate them in code with a fixed seed:</p>
${code('typescript', String.raw`
import { faker } from '@faker-js/faker';

faker.seed(42); // same seed, same data on every run

export const users = Array.from({ length: 50 }, (_, i) => ({
  id: 1000 + i,
  name: faker.person.fullName(),
  email: faker.internet.email(),
  createdAt: faker.date.past({ years: 2 }).toISOString(),
}));
`)}
${code('python', String.raw`
from faker import Faker

Faker.seed(42)
fake = Faker()
users = [{"id": 1000 + i, "name": fake.name(), "email": fake.email()} for i in range(50)]
`)}`
      },
      {
        heading: 'Add the records that break code',
        body: `<p>Realistic data is mostly well-behaved, so bugs hide in what generators rarely produce. Add a few hand-written records to every fixture set:</p>
<ul>
  <li>Names with accents, apostrophes and non-Latin scripts: <code>"Zoë O'Brien"</code>, <code>"山田 太郎"</code>.</li>
  <li>Empty strings, empty arrays and <code>null</code> in every nullable field.</li>
  <li>Very long values that test truncation and layout.</li>
  <li>Numbers at the edges: 0, negatives, the largest values your columns allow.</li>
  <li>Text that looks like markup, such as <code>&lt;script&gt;</code>, to test escaping.</li>
</ul>`
      }
    ],
    faqs: [
      { q: 'Is generated mock data sent to a server?', a: 'No. The generator runs in your browser, and the records are created in the page.' },
      { q: 'Which datasets can the mock generator create?', a: 'Users, products, transactions and logs, with a record count you choose, an optional root key and minified, two-space or four-space output.' },
      { q: 'How do I get the same mock data on every test run?', a: 'Commit the generated file to your repository, or generate data in code with a seeded library such as Faker with faker.seed(42).' }
    ]
  },
  {
    slug: 'mastering-jsonpath-filtering-complex-payloads-in-real-time',
    title: 'Mastering JSONPath: Querying & Filtering Complex JSON Payloads Live',
    metaTitle: 'Mastering JSONPath — Query & Filter Complex JSON Live',
    metaDesc: 'Comprehensive guide to JSONPath query syntax (RFC 9535): root operators, recursive descent, slice notation, and filter expressions.',
    h1: 'Mastering JSONPath Querying & Filtering',
    category: 'Querying',
    readTime: '9 min read',
    date: '2026-07-31',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'jsonpath',
    tags: ['JSONPath', 'Query', 'Filter', 'RFC 9535'],
    intro: `JSONPath is a query language for picking values out of a JSON document, the way XPath does for XML. It was an informal convention for years, and implementations disagreed on details until RFC 9535 standardised it in 2024. This guide covers the syntax with a running example, the differences between the RFC and older implementations, and how to use JSONPath from code.`,
    sections: [
      {
        heading: 'The example document',
        body: `${code('json', String.raw`
{
  "store": {
    "book": [
      { "category": "reference", "author": "Nigel Rees", "title": "Sayings of the Century", "price": 8.95 },
      { "category": "fiction", "author": "Evelyn Waugh", "title": "Sword of Honour", "price": 12.99 },
      { "category": "fiction", "author": "Herman Melville", "title": "Moby Dick", "isbn": "0-553-21311-3", "price": 8.99 },
      { "category": "fiction", "author": "J. R. R. Tolkien", "title": "The Lord of the Rings", "price": 22.99 }
    ],
    "bicycle": { "color": "red", "price": 399 }
  }
}
`)}
<p>This is the bookstore example from Stefan Goessner's original JSONPath article, and the <a href="/tools/jsonpath">JSONPath tester</a> loads it as its sample.</p>`
      },
      {
        heading: 'Syntax by example',
        body: `${table(['Expression', 'Selects', 'Result'], [
  ['<code>$.store.bicycle.color</code>', 'A child by name', '<code>"red"</code>'],
  ['<code>$.store.book[0].title</code>', 'An array element by index', '<code>"Sayings of the Century"</code>'],
  ['<code>$.store.book[-1].title</code>', 'Counting from the end', '<code>"The Lord of the Rings"</code>'],
  ['<code>$.store.book[0:2]</code>', 'A slice: start included, end excluded', 'The first two books'],
  ['<code>$.store.book[*].author</code>', 'Every element', 'All four authors'],
  ['<code>$..price</code>', 'Recursive descent: every <code>price</code> at any depth', 'Four book prices and 399'],
  ['<code>$.store.book[?(@.price &lt; 10)]</code>', 'A filter; <code>@</code> is the current element', 'The two books under 10'],
  ['<code>$.store.book[?(@.category == \'fiction\')].title</code>', 'Filter, then select', 'Three titles'],
  ['<code>$[\'store\'][\'bicycle\']</code>', 'Bracket notation for names', 'The bicycle object']
])}
<p>Use bracket notation when a key contains a dot, a space or starts with a digit, for example <code>$['content-type']</code>.</p>`
      },
      {
        heading: 'Filters in detail',
        body: `<p>A filter keeps the elements for which the expression is true. The tester supports comparisons with <code>==</code>, <code>!=</code>, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code> and <code>&gt;=</code> against a number, a quoted string, <code>true</code>, <code>false</code> or <code>null</code>. Elements that lack the field are skipped rather than causing an error.</p>
<p>RFC 9535 goes further. It allows filters without the outer parentheses, combining conditions with <code>&amp;&amp;</code> and <code>||</code>, existence tests and a small set of functions:</p>
${code('text', String.raw`
$.store.book[?@.price < 10]                          RFC form, no parentheses needed
$.store.book[?@.isbn]                                books that have an isbn
$.store.book[?@.price < 10 && @.category == 'fiction']
$.store.book[?length(@.title) > 15]                  functions: length, count, match, search, value
$.store.book[?match(@.author, 'J.*')]                regular expression on the whole string
`)}
<p>Older libraries often accept JavaScript inside filters, such as <code>@.title.length</code>. That is not portable, and evaluating arbitrary expressions from user input is a security risk. Prefer the RFC functions where your library supports them.</p>`
      },
      {
        heading: 'JSONPath in code',
        body: `${code('javascript', String.raw`
// npm install jsonpath-plus
import { JSONPath } from 'jsonpath-plus';

const cheap = JSONPath({ path: '$.store.book[?(@.price < 10)].title', json: doc });
// ["Sayings of the Century", "Moby Dick"]
`)}
${code('python', String.raw`
# pip install jsonpath-ng
from jsonpath_ng.ext import parse   # the ext module adds filter support

titles = [m.value for m in parse("$.store.book[?price < 10].title").find(doc)]
`)}
<p>Note the slightly different filter syntax in jsonpath-ng. Each library still has its own dialect; test expressions against the library you will actually run.</p>`
      },
      {
        heading: 'JSONPath, jq or SQL/JSON?',
        body: `<ul>
  <li><strong>JSONPath</strong> selects values. It is the right choice inside configuration, such as Kubernetes <code>kubectl get pods -o jsonpath='{.items[*].metadata.name}'</code>, API gateways and test assertions.</li>
  <li><strong>jq</strong> selects and transforms: it can rename keys, compute values and build new documents. Use it in shell scripts. The jq equivalent of the filter above is <code>.store.book[] | select(.price &lt; 10) | .title</code>.</li>
  <li><strong>SQL/JSON path</strong> in PostgreSQL looks like JSONPath but is a separate standard: <code>jsonb_path_query(doc, '$.store.book[*] ? (@.price &lt; 10).title')</code>.</li>
</ul>`
      }
    ],
    faqs: [
      { q: 'Is there an official JSONPath specification?', a: 'Yes. RFC 9535, published by the IETF in February 2024, standardises JSONPath syntax and behaviour.' },
      { q: 'What does $.. mean in JSONPath?', a: 'It is recursive descent: $..price selects every price field at any depth of the document.' },
      { q: 'Which filter syntax does the JSON2X JSONPath tester support?', a: 'Filters of the form [?(@.field op value)] with ==, !=, <, >, <= and >= against numbers, quoted strings, true, false and null, plus indexes, negative indexes, slices, wildcards and recursive descent.' }
    ]
  },
  {
    slug: 'navigating-multi-megabyte-payloads-with-virtualized-tree-viewers',
    title: 'Navigating Multi-Megabyte Payloads with Virtualized JSON Tree Viewers',
    metaTitle: 'Navigate Multi-MB JSON with Virtualized Tree Viewers',
    metaDesc: 'How collapsible JSON tree viewers make large API responses readable, why big trees get slow in the browser, and how virtualization and querying fix it.',
    h1: 'Visualizing Complex Payloads with JSON Tree Viewers',
    category: 'Visualization',
    readTime: '8 min read',
    date: '2026-07-30',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-tree-viewer',
    tags: ['Tree Viewer', 'Visualization', 'DOM Virtualization'],
    intro: `Indented text stops being readable once a document is a few hundred lines deep. A tree viewer shows the same data as collapsible nodes, with types and child counts, so you can see the shape before the details. This article explains what a tree view gives you, why very large trees make the browser slow, how virtualization solves that, and how to work with payloads too big for any viewer.`,
    sections: [
      {
        heading: 'What a tree view shows that text does not',
        body: `<p>The <a href="/tools/json-tree-viewer">JSON tree viewer</a> renders each object and array as a node you can collapse, labelled with its size, such as <code>Array[250]</code> or <code>Object{12}</code>. Values are coloured by type, so a number sent as a string stands out. The header shows the total number of keys and the maximum depth.</p>
<p>The useful habit is to start collapsed. Use Collapse all, then open one level at a time. You see that <code>data</code> holds 250 orders, each with 14 fields, before you read any of them, and you notice the one order whose <code>items</code> is an object instead of an array.</p>`
      },
      {
        heading: 'Why big trees get slow',
        body: `<p>Parsing is not the problem: a 3 MB document parses in a few milliseconds. The cost is the DOM. A viewer that creates elements for every node creates several elements per value, so a document with 100,000 values means hundreds of thousands of elements. The browser must lay all of them out, and every expand or collapse can trigger another layout.</p>
<p>The JSON2X viewer renders the full tree and hides collapsed nodes, which keeps search-in-page and copy working and is fast for typical API responses. For documents with tens of thousands of values, extract the part you need first, as described below.</p>`
      },
      {
        heading: 'How virtualization works',
        body: `<p>A virtualized viewer renders only the rows currently on screen. It flattens the visible part of the tree into a list of rows, keeps that list in memory, and creates DOM elements for perhaps 50 rows at a time, positioned inside a tall scroll container:</p>
${code('javascript', String.raw`
// Flatten only expanded nodes into rows
function flatten(node, depth, expanded, rows = []) {
  rows.push({ node, depth });
  if (node.children && expanded.has(node.id)) {
    for (const child of node.children) flatten(child, depth + 1, expanded, rows);
  }
  return rows;
}

// Render only the rows inside the viewport
const ROW_HEIGHT = 22;
function render(rows, scrollTop, viewportHeight) {
  const first = Math.floor(scrollTop / ROW_HEIGHT);
  const count = Math.ceil(viewportHeight / ROW_HEIGHT) + 10; // small overscan
  spacer.style.height = rows.length * ROW_HEIGHT + 'px';
  list.style.transform = 'translateY(' + first * ROW_HEIGHT + 'px)';
  list.replaceChildren(...rows.slice(first, first + count).map(renderRow));
}
`)}
<p>The trade-offs: rows need a fixed or measured height, the browser's find-in-page cannot see rows that are not rendered, so the viewer needs its own search, and expanding a node means rebuilding the flat list. Libraries such as TanStack Virtual handle the scrolling part.</p>`
      },
      {
        heading: 'Working with payloads too large to view',
        body: `<p>For very large documents, query first and view second:</p>
<ol>
  <li>Use a <a href="/tools/jsonpath">JSONPath query</a> such as <code>$.data[0]</code> or <code>$.data[?(@.status == 'failed')]</code> to pull out the part you care about.</li>
  <li>Paste that result into the tree viewer.</li>
</ol>
${code('bash', String.raw`
# Or on the command line: the shape of the first record, then the failures
jq '.data[0] | keys' huge.json
jq '[.data[] | select(.status == "failed")] | length' huge.json

# Terminal viewers that stream large files
jless huge.json
`)}
<p>Firefox also has a built-in JSON viewer: open a <code>.json</code> URL or local file and it shows a collapsible tree with a filter box.</p>`
      }
    ],
    faqs: [
      { q: 'Can I expand or collapse all nodes at once?', a: 'Yes. The JSON2X tree viewer has Expand all and Collapse all buttons, and each node can be toggled on its own.' },
      { q: 'Why is my browser slow with a large JSON tree?', a: 'Each value becomes several DOM elements, and the browser has to lay all of them out. Virtualized viewers render only visible rows; otherwise, extract the part you need with JSONPath or jq first.' },
      { q: 'What do the numbers next to each node mean?', a: 'They are child counts: Array[250] has 250 elements and Object{12} has 12 keys.' }
    ]
  }
];

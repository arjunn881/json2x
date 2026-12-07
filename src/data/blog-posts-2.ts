import type { BlogArticle } from './blog';
import { code, table } from './blog-code';

/** Blog posts 7–12. Bodies are trusted HTML; code samples go through code(), which escapes them. */
export const BLOG_POSTS_2: BlogArticle[] = [
  {
    slug: 'migrating-kubernetes-and-docker-configs-json-to-yaml',
    title: 'Migrating Infrastructure Configs: Converting JSON to Clean YAML',
    metaTitle: 'Convert JSON Infra Configs to Clean YAML for Kubernetes',
    metaDesc: 'Complete tutorial on transforming JSON infrastructure definitions into clean, indented YAML for Kubernetes manifests, Helm charts, and Docker Compose.',
    h1: 'JSON to YAML Transformation for Cloud-Native DevOps',
    category: 'DevOps',
    readTime: '8 min read',
    date: '2026-08-09',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-to-yaml',
    tags: ['YAML', 'Kubernetes', 'DevOps', 'Docker'],
    intro: `Kubernetes manifests, Helm values, Docker Compose files and most CI pipelines are written in YAML, while the APIs and tools that generate configuration usually speak JSON. YAML 1.2 is a superset of JSON, so the conversion is always possible, but a careless one produces files that parse to different values. This guide covers what a converter must quote, what the output looks like, and how to check it before you apply it.`,
    sections: [
      {
        heading: 'A Deployment, converted',
        body: `<p>Here is a minimal Kubernetes Deployment as JSON, the format <code>kubectl get -o json</code> prints:</p>
${code('json', String.raw`
{
  "apiVersion": "apps/v1",
  "kind": "Deployment",
  "metadata": { "name": "web", "labels": { "app": "web" } },
  "spec": {
    "replicas": 3,
    "template": {
      "spec": {
        "containers": [
          { "name": "web", "image": "nginx:1.27", "ports": [{ "containerPort": 80 }] }
        ]
      }
    }
  }
}
`)}
<p>And the output of the <a href="/tools/json-to-yaml">JSON to YAML converter</a>:</p>
${code('yaml', String.raw`
apiVersion: "apps/v1"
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
          image: "nginx:1.27"
          ports:
            - containerPort: 80
`)}
<p>The converter quotes strings that contain characters with a meaning in YAML, such as <code>/</code> and <code>:</code>. <code>apps/v1</code> would be safe unquoted, but quoting every string with punctuation is a simple rule that is never wrong. You can remove the quotes by hand where you know they are not needed.</p>`
      },
      {
        heading: 'Strings that must stay quoted',
        body: `<p>YAML guesses types from unquoted text. That is convenient when writing by hand and dangerous when converting, because a JSON string can come back as a number or a boolean:</p>
${table(['JSON value', 'Unquoted YAML reads it as', 'Converter output'], [
  ['<code>"1.10"</code> (a version)', 'the number 1.1', '<code>"1.10"</code>'],
  ['<code>"8080"</code>', 'the integer 8080', '<code>"8080"</code>'],
  ['<code>"yes"</code>, <code>"no"</code>, <code>"on"</code>, <code>"off"</code>', 'a boolean in YAML 1.1 parsers', '<code>"yes"</code> and so on'],
  ['<code>"true"</code>, <code>"null"</code>', 'a boolean or null', '<code>"true"</code>, <code>"null"</code>'],
  ['<code>" padded"</code>', 'the string without its leading space', '<code>" padded"</code>']
])}
<p>The yes/no case is the "Norway problem": in a YAML 1.1 parser, which includes PyYAML and many older tools, the country code <code>NO</code> unquoted becomes <code>false</code>. Kubernetes is strict about this. A label or annotation value must be a string, so <code>enabled: true</code> under <code>labels</code> is rejected while <code>enabled: "true"</code> is accepted.</p>`
      },
      {
        heading: 'Multi-line strings',
        body: `<p>A JSON string with line breaks, such as an embedded script or certificate, is written as a double-quoted YAML string with <code>\n</code> escapes. That is valid and round-trips exactly. For readability you can rewrite it by hand as a literal block, which keeps the line breaks as written:</p>
${code('yaml', String.raw`
# What the converter writes
script: "set -e\nnpm ci\nnpm test"

# The same value as a literal block scalar
script: |
  set -e
  npm ci
  npm test
`)}
<p>Use <code>|</code> to keep line breaks and <code>&gt;</code> to fold them into spaces. A trailing <code>-</code> (<code>|-</code>) drops the final newline.</p>`
      },
      {
        heading: 'You may not need to convert at all',
        body: `<p>Because YAML 1.2 is a superset of JSON, many tools accept JSON wherever they accept YAML. <code>kubectl apply -f deployment.json</code> works, and Docker Compose reads a JSON file passed with <code>-f</code>. Convert when people will edit the file, since YAML allows comments and is easier to review in a diff, not because the tools require it.</p>`
      },
      {
        heading: 'Converting from the command line',
        body: `${code('bash', String.raw`
# mikefarah/yq v4: -P pretty-prints as YAML
yq -P '.' deployment.json > deployment.yaml

# Python with PyYAML; sort_keys=False keeps the original key order
python -c 'import sys, json, yaml; print(yaml.safe_dump(json.load(sys.stdin), sort_keys=False))' < deployment.json
`)}
<p>PyYAML sorts keys by default, which moves <code>apiVersion</code> and <code>kind</code> away from the top of a manifest. Pass <code>sort_keys=False</code>.</p>`
      },
      {
        heading: 'Validate before you apply',
        body: `<p>Check the converted file against the API server's schema without changing anything:</p>
${code('bash', String.raw`
kubectl apply --dry-run=server -f deployment.yaml
# or, with no cluster access, a client-side check
kubectl apply --dry-run=client -f deployment.yaml
`)}
<p>For Helm, run <code>helm lint</code> and <code>helm template</code> after replacing <code>values.yaml</code>. For Compose, <code>docker compose config</code> prints the fully resolved file and fails on errors.</p>`
      }
    ],
    faqs: [
      { q: 'Are multi-line JSON strings converted to YAML block scalars?', a: 'No. They are written as double-quoted strings with \\n escapes, which is valid YAML and round-trips exactly. Rewrite them as a literal block (|) by hand if you want them more readable.' },
      { q: 'Why does the YAML output quote some values?', a: 'Strings that YAML would read as another type, such as "1.10", "8080", "yes" or "null", are quoted so they stay strings. Strings with punctuation that has meaning in YAML are quoted too.' },
      { q: 'Can kubectl read JSON directly?', a: 'Yes. kubectl apply -f accepts JSON as well as YAML, because YAML 1.2 is a superset of JSON.' }
    ]
  },
  {
    slug: 'modernizing-legacy-enterprise-soap-services-json-to-xml',
    title: 'Modernizing Legacy Enterprise Services: Converting JSON to XML',
    metaTitle: 'Bridge REST and SOAP — Converting JSON to XML Safely',
    metaDesc: 'Guide to bridging modern REST APIs and legacy SOAP enterprise systems by converting JSON structures into valid XML documents.',
    h1: 'Bridging Modern JSON APIs with Enterprise XML Systems',
    category: 'Enterprise',
    readTime: '8 min read',
    date: '2026-08-08',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-to-xml',
    tags: ['XML', 'SOAP', 'Enterprise', 'JSON to XML'],
    intro: `Banks, insurers, government registries and older ERP systems still exchange XML, often over SOAP. Feeding them data from a JSON API means mapping one model onto another that has no arrays, no null and no types. This guide shows how each JSON construct maps to XML, with real converter output, and what you need to add by hand for a SOAP endpoint.`,
    sections: [
      {
        heading: 'How JSON maps to XML',
        body: `${table(['JSON', 'XML', 'Notes'], [
  ['Object key', 'Child element', 'Invalid name characters become <code>_</code>; a name starting with a digit gets a <code>_</code> prefix'],
  ['String, number, boolean', 'Element text', 'XML has no types: <code>42</code> and <code>"42"</code> look the same'],
  ['Array', 'The element repeated once per item', 'There is no wrapper element unless you add one'],
  ['<code>null</code>', '<code>&lt;name xsi:nil="true"/&gt;</code>', 'The <code>xsi</code> namespace is declared on the root'],
  ['Top level', 'One root element', 'XML requires exactly one root; you choose its name']
])}`
      },
      {
        heading: 'A real conversion',
        body: `<p>Input, with an array, a value that needs escaping and a null:</p>
${code('json', String.raw`
{
  "invoice": {
    "id": "INV-7",
    "line-items": [ { "sku": "A1", "qty": 2 }, { "sku": "B9", "qty": 1 } ],
    "note": "Fish & Chips <x>",
    "discount": null
  }
}
`)}
<p>Output of the <a href="/tools/json-to-xml">JSON to XML converter</a> with the root element named <code>Envelope</code>:</p>
${code('xml', String.raw`
<?xml version="1.0" encoding="UTF-8"?>
<Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <invoice>
    <id>INV-7</id>
    <line-items>
      <sku>A1</sku>
      <qty>2</qty>
    </line-items>
    <line-items>
      <sku>B9</sku>
      <qty>1</qty>
    </line-items>
    <note>Fish &amp; Chips &lt;x&gt;</note>
    <discount xsi:nil="true"/>
  </invoice>
</Envelope>
`)}
<p>The array became two sibling <code>line-items</code> elements. Many XML schemas expect a wrapper instead, such as <code>&lt;lineItems&gt;&lt;item&gt;…&lt;/item&gt;&lt;/lineItems&gt;</code>. Shape the JSON that way before converting if your target schema needs it.</p>`
      },
      {
        heading: 'Elements, not attributes',
        body: `<p>JSON has no concept of attributes, so every value becomes an element. If the target format needs attributes, such as <code>&lt;amount currency="EUR"&gt;42.00&lt;/amount&gt;</code>, you need a convention that marks them. Python's xmltodict uses an <code>@</code> prefix for attributes and <code>#text</code> for element text:</p>
${code('python', String.raw`
# pip install xmltodict
import xmltodict

doc = {"amount": {"@currency": "EUR", "#text": "42.00"}}
print(xmltodict.unparse(doc, pretty=True))
# <?xml version="1.0" encoding="utf-8"?>
# <amount currency="EUR">42.00</amount>
`)}`
      },
      {
        heading: 'Wrapping the result in a SOAP envelope',
        body: `<p>A SOAP 1.1 request puts the payload inside <code>Envelope</code> and <code>Body</code> elements in the SOAP namespace, and the operation element usually has its own namespace from the service's WSDL:</p>
${code('xml', String.raw`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <SubmitInvoice xmlns="urn:example:billing:v2">
      <invoice>
        <id>INV-7</id>
      </invoice>
    </SubmitInvoice>
  </soap:Body>
</soap:Envelope>
`)}
<p>Send it with <code>Content-Type: text/xml; charset=utf-8</code> and the <code>SOAPAction</code> header the WSDL specifies. SOAP 1.2 uses the namespace <code>http://www.w3.org/2003/05/soap-envelope</code> and <code>application/soap+xml</code> instead.</p>`
      },
      {
        heading: 'Validate against the XSD',
        body: `<p>Enterprise endpoints usually publish an XML Schema (XSD), and rejecting a request is cheaper on your side than theirs. Check the generated document before sending it:</p>
${code('bash', String.raw`
xmllint --noout --schema invoice.xsd invoice.xml
`)}
<p>Element order matters in XSD sequences, while JSON key order does not. If validation fails with "This element is not expected", reorder the keys in your JSON to match the schema.</p>`
      }
    ],
    faqs: [
      { q: 'Does JSON to XML escape reserved XML characters?', a: 'Yes. The characters &, <, >, " and \' in values are written as entity references, so the output is always well-formed.' },
      { q: 'How are JSON arrays represented in XML?', a: 'Each item becomes a repeated element with the array\'s key as its name. There is no wrapper element; add one in the JSON if your XML schema expects it.' },
      { q: 'Can the converter create XML attributes?', a: 'No. Every JSON value becomes an element. Use a library such as Python xmltodict, which treats keys starting with @ as attributes, when the target format needs them.' }
    ]
  },
  {
    slug: 'mastering-toml-for-rust-cargo-and-python-packages',
    title: 'Mastering TOML for Rust Cargo and Python pyproject.toml Packages',
    metaTitle: 'TOML for Rust Cargo & Python pyproject.toml — JSON Guide',
    metaDesc: 'How to convert JSON configurations to TOML v1.0.0 for Rust Cargo manifests, Python pyproject.toml, and Hugo static sites.',
    h1: 'Transforming JSON into Human-Centric TOML Documents',
    category: 'Tooling',
    readTime: '8 min read',
    date: '2026-08-07',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-to-toml',
    tags: ['TOML', 'Rust', 'Cargo', 'Python'],
    intro: `TOML is the configuration format of Rust's Cargo, Python's pyproject.toml, Hugo and many other tools. It maps onto the same data model as JSON with two exceptions: there is no null, and the top level must be a table. This guide shows how JSON structures become TOML tables, the output for real Cargo and pyproject files, and how to read and write TOML from code.`,
    sections: [
      {
        heading: 'How JSON maps to TOML',
        body: `${table(['JSON', 'TOML'], [
  ['Top-level scalar', '<code>key = value</code> at the top of the file'],
  ['Nested object', 'A <code>[table]</code> header, dotted for deeper levels: <code>[tool.ruff]</code>'],
  ['Array of objects', 'One <code>[[array.of.tables]]</code> block per item'],
  ['Array of values', 'An inline array: <code>keywords = ["cli", "json"]</code>'],
  ['Object inside a mixed array', 'An inline table: <code>{ name = "x" }</code>'],
  ['<code>null</code>', 'No equivalent. The converter writes the key as a comment']
])}
<p>Plain values must come before any table header, because TOML assigns every <code>key = value</code> line to the most recent header. The converter orders the output that way.</p>`
      },
      {
        heading: 'Example: a Cargo manifest',
        body: `${code('json', String.raw`
{
  "package": { "name": "json2x-cli", "version": "0.3.1", "edition": "2021" },
  "dependencies": { "serde": "1.0", "serde_json": "1.0" },
  "features": { "default": ["std"] },
  "bin": [
    { "name": "j2x", "path": "src/main.rs" },
    { "name": "j2x-bench", "path": "src/bench.rs" }
  ]
}
`)}
${code('toml', String.raw`
[package]
name = "json2x-cli"
version = "0.3.1"
edition = "2021"

[dependencies]
serde = "1.0"
serde_json = "1.0"

[features]
default = ["std"]

[[bin]]
name = "j2x"
path = "src/main.rs"

[[bin]]
name = "j2x-bench"
path = "src/bench.rs"
`)}
<p>The <code>bin</code> array of objects became two <code>[[bin]]</code> blocks, which is exactly how Cargo expects multiple binaries to be declared.</p>`
      },
      {
        heading: 'Example: pyproject.toml',
        body: `<p>Deeper nesting produces dotted headers. Tool settings in <code>pyproject.toml</code> live under <code>[tool.&lt;name&gt;]</code>:</p>
${code('toml', String.raw`
[project]
name = "acme-etl"
version = "2.4.0"
requires-python = ">=3.11"
dependencies = ["httpx>=0.27", "pydantic>=2"]

[tool.ruff]
line-length = 100

[tool.ruff.lint]
select = ["E", "F", "I"]
`)}
<p>That is the converted form of <code>{"project": {...}, "tool": {"ruff": {"line-length": 100, "lint": {"select": [...]}}}}</code>. The <code>[tool.ruff]</code> header must exist before <code>[tool.ruff.lint]</code> only if it has keys of its own; TOML creates the parent tables implicitly.</p>`
      },
      {
        heading: 'The null problem',
        body: `<p>TOML has no null. A converter can either drop the key, which changes the document's meaning silently, or write an empty string, which changes its type. JSON2X does neither: it writes the key as a comment, such as <code># owner = null (TOML has no null value)</code>, so you can see what was there and decide. In most configuration files the right fix is to remove the key and let the tool use its default.</p>
<p>A JSON document whose top level is an array cannot be a TOML document at all. Wrap it in a key first, for example <code>{"items": [...]}</code>, which becomes a series of <code>[[items]]</code> blocks.</p>`
      },
      {
        heading: 'Reading and writing TOML in code',
        body: `${code('python', String.raw`
# Python 3.11+ reads TOML with the standard library; writing needs tomli-w
import tomllib, json

with open("pyproject.toml", "rb") as f:   # tomllib requires binary mode
    config = tomllib.load(f)
print(json.dumps(config["project"], indent=2))

# pip install tomli-w
import tomli_w
print(tomli_w.dumps({"tool": {"ruff": {"line-length": 100}}}))
`)}
${code('rust', String.raw`
// Cargo.toml: toml = "0.8", serde = { version = "1", features = ["derive"] }
use serde::Deserialize;

#[derive(Deserialize)]
struct Config { package: Package }

#[derive(Deserialize)]
struct Package { name: String, version: String }

fn main() {
    let text = std::fs::read_to_string("Cargo.toml").unwrap();
    let cfg: Config = toml::from_str(&text).unwrap();
    println!("{} {}", cfg.package.name, cfg.package.version);
}
`)}
<p>TOML also has native date-time values (<code>released = 2026-08-07T09:00:00Z</code>), which JSON lacks. Converted dates arrive as quoted strings; remove the quotes if the reading tool should see a real date.</p>`
      }
    ],
    faqs: [
      { q: 'What is TOML used for?', a: 'TOML is the configuration format for Rust Cargo manifests, Python pyproject.toml files, Hugo sites and many command-line tools.' },
      { q: 'How does JSON null convert to TOML?', a: 'TOML has no null value. JSON2X writes the key as a comment so nothing is lost silently; usually the right fix is to delete the key.' },
      { q: 'How are arrays of objects converted?', a: 'Each object becomes its own [[name]] block, the TOML array-of-tables syntax, which is how Cargo declares multiple [[bin]] targets.' }
    ]
  },
  {
    slug: 'generating-relational-sql-tables-from-unstructured-json',
    title: 'Generating Relational SQL Tables & INSERT Statements from JSON Payloads',
    metaTitle: 'Generate SQL Tables & INSERT Statements from JSON',
    metaDesc: 'Learn how to inspect JSON datasets and generate PostgreSQL, MySQL, and SQLite CREATE TABLE schemas and INSERT migration statements.',
    h1: 'Generating Relational SQL Schemas from JSON Datasets',
    category: 'Databases',
    readTime: '9 min read',
    date: '2026-08-06',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-to-sql',
    tags: ['SQL', 'PostgreSQL', 'MySQL', 'SQLite', 'Databases'],
    intro: `Loading JSON into a relational database starts with a table: column names, column types, and INSERT statements that escape every value correctly. A generator can do the first draft from a sample in seconds. This guide shows the real output for PostgreSQL and SQLite, explains each type decision, and lists the changes you should make before running it in production.`,
    sections: [
      {
        heading: 'Generated output for PostgreSQL',
        body: `<p>Input: two order records, one with a nested customer object.</p>
${code('json', String.raw`
[
  { "orderId": "ORD-1042", "placed": "2026-03-14T09:30:00Z", "paid": true,  "total": 149.99, "qty": 3,
    "customer": { "name": "Elena Ruiz", "address": { "city": "Madrid" } } },
  { "orderId": "ORD-1043", "placed": "2026-03-14T10:02:00Z", "paid": false, "total": 20, "qty": 1,
    "customer": { "name": "Ken Ito", "address": { "city": "Osaka" } } }
]
`)}
<p>Output of the <a href="/tools/json-to-sql">JSON to SQL generator</a> with the PostgreSQL dialect:</p>
${code('sql', String.raw`
CREATE TABLE "orders" (
  "orderId" VARCHAR(255),
  "placed" TIMESTAMP,
  "paid" BOOLEAN,
  "total" DOUBLE PRECISION,
  "qty" INTEGER,
  "customer" JSONB
);

INSERT INTO "orders" ("orderId", "placed", "paid", "total", "qty", "customer")
  VALUES ('ORD-1042', '2026-03-14T09:30:00Z', TRUE, 149.99, 3, '{"name":"Elena Ruiz","address":{"city":"Madrid"}}');
INSERT INTO "orders" ("orderId", "placed", "paid", "total", "qty", "customer")
  VALUES ('ORD-1043', '2026-03-14T10:02:00Z', FALSE, 20, 1, '{"name":"Ken Ito","address":{"city":"Osaka"}}');
`)}
<p>Every record is scanned, so a key that only appears in a later record still gets a column. Single quotes inside values are doubled, which is the standard SQL escape.</p>`
      },
      {
        heading: 'Type mapping by dialect',
        body: `${table(['JSON value', 'PostgreSQL', 'MySQL', 'SQLite'], [
  ['Whole number', 'INTEGER', 'INTEGER', 'INTEGER'],
  ['Decimal number', 'DOUBLE PRECISION', 'FLOAT', 'FLOAT'],
  ['true / false', 'BOOLEAN', 'BOOLEAN', 'INTEGER (1 / 0)'],
  ['String like <code>2026-03-14</code> or an ISO timestamp', 'TIMESTAMP', 'TIMESTAMP', 'TEXT'],
  ['String up to 255 characters', 'VARCHAR(255)', 'VARCHAR(255)', 'VARCHAR(255)'],
  ['Longer string', 'TEXT', 'TEXT', 'TEXT'],
  ['Object or array', 'JSONB', 'JSON', 'TEXT'],
  ['Only ever null', 'VARCHAR(255)', 'VARCHAR(255)', 'VARCHAR(255)']
])}
<p>Identifiers are quoted with double quotes in PostgreSQL and SQLite and with backticks in MySQL, so camelCase keys such as <code>orderId</code> keep their case.</p>`
      },
      {
        heading: 'Review before you run it',
        body: `<p>Inference sees only the sample, so treat the DDL as a first draft:</p>
<ul>
  <li><strong>Add a primary key.</strong> Nothing in a sample says which field is unique. Add <code>PRIMARY KEY ("orderId")</code> or an identity column.</li>
  <li><strong>Use TIMESTAMPTZ for UTC values in PostgreSQL.</strong> A plain <code>TIMESTAMP</code> drops the <code>Z</code> offset. If your values carry a time zone, change the column to <code>TIMESTAMPTZ</code>.</li>
  <li><strong>Use NUMERIC for money.</strong> <code>DOUBLE PRECISION</code> and <code>FLOAT</code> are binary floating point, so 0.1 + 0.2 is not exactly 0.3. Use <code>NUMERIC(12,2)</code> for prices and totals.</li>
  <li><strong>Add NOT NULL where it holds.</strong> Generated columns are all nullable.</li>
  <li><strong>Check VARCHAR(255).</strong> It fits the sample, not necessarily production data. In PostgreSQL, <code>TEXT</code> has no performance penalty.</li>
</ul>`
      },
      {
        heading: 'JSONB column or separate tables?',
        body: `<p>Nested objects go into a JSONB (or JSON) column. That is the right choice when you read the object as a whole or filter on a few keys, because PostgreSQL can index inside JSONB:</p>
${code('sql', String.raw`
-- Query inside the JSONB column
SELECT "orderId" FROM orders WHERE customer->'address'->>'city' = 'Madrid';

-- Index it if the query is frequent
CREATE INDEX orders_customer_city ON orders ((customer->'address'->>'city'));
`)}
<p>Move a nested object into its own table when it has an identity of its own, such as a customer who places many orders, or when you need foreign keys and joins.</p>`
      },
      {
        heading: 'Loading large files without INSERT statements',
        body: `<p>One INSERT per record is fine for fixtures and small migrations. For thousands of rows, let the database parse the JSON itself:</p>
${code('sql', String.raw`
-- PostgreSQL: expand a JSON array into rows
INSERT INTO orders ("orderId", paid, total)
SELECT "orderId", paid, total
FROM jsonb_to_recordset(:'payload'::jsonb)
  AS x("orderId" text, paid boolean, total numeric);

-- SQLite: json_each walks an array
INSERT INTO orders (orderId, total)
SELECT value ->> '$.orderId', value ->> '$.total' FROM json_each(readfile('orders.json'));
`)}
<p>MySQL 8 offers the same with <code>JSON_TABLE</code>. The <code>readfile</code> function is available in the <code>sqlite3</code> command-line shell.</p>`
      }
    ],
    faqs: [
      { q: 'Which SQL dialects can the generated DDL target?', a: 'PostgreSQL, MySQL and SQLite. The dialect changes column types, boolean literals and identifier quoting.' },
      { q: 'How are nested JSON objects stored?', a: 'As JSONB in PostgreSQL, JSON in MySQL and TEXT in SQLite. Move them into separate tables when they need their own identity or foreign keys.' },
      { q: 'Does the generator add a primary key?', a: 'No. A sample cannot show which field is unique, so add a PRIMARY KEY constraint or an identity column yourself.' }
    ]
  },
  {
    slug: 'the-7-in-1-developer-converter-streamlining-full-stack-workflows',
    title: 'The 7-in-1 Developer Converter: Streamlining Full-Stack Data Modeling',
    metaTitle: 'The 7-in-1 JSON Converter for Full-Stack Data Modeling',
    metaDesc: 'Architecture behind the 7-in-1 JSON Multi-Converter: generate TypeScript, Zod, Mongoose, SQL, OpenAPI, JSON Schema, and Mock data simultaneously.',
    h1: 'The 7-in-1 Multi-Converter: Transforming Full-Stack Workflows',
    category: 'Productivity',
    readTime: '8 min read',
    date: '2026-08-05',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'json-converter',
    tags: ['7-in-1', 'TypeScript', 'Zod', 'Mongoose', 'OpenAPI'],
    intro: `A new API endpoint usually needs the same shape described several times: a TypeScript type for the frontend, a Zod schema for runtime checks, a database model, an OpenAPI entry for the docs, and sample data for tests. The JSON2X multi-converter produces all seven from one sample payload. This article explains what each output is for, how one parse feeds all of them, and the limits of inferring types from a single example.`,
    sections: [
      {
        heading: 'One parse, seven outputs',
        body: `<p>The <a href="/tools/json-converter">multi-converter</a> parses the sample once and builds an intermediate description of it: for each field, its name, its type and, for objects and arrays, the shape of what is inside. Each of the seven generators reads that description, so they always agree with each other. Nothing is uploaded; the work happens in the page.</p>
${table(['Output', 'What it gives you', 'Where it goes'], [
  ['TypeScript', 'Interfaces or type aliases for every nested object', 'Frontend and Node.js code'],
  ['Zod', 'A runtime validation schema with matching types', 'API boundaries, form handling'],
  ['JSON Schema', 'A Draft-07 schema of the payload', 'Contract tests, Ajv, other languages'],
  ['Mongoose', 'A MongoDB model definition', 'Node.js services using MongoDB'],
  ['OpenAPI', 'A YAML component schema', 'API documentation and client generation'],
  ['SQL', 'CREATE TABLE and INSERT statements', 'PostgreSQL, MySQL or SQLite'],
  ['Mock data', 'More records with the same shape', 'Tests, Storybook, demos']
])}`
      },
      {
        heading: 'A typical workflow',
        body: `<ol>
  <li>Call the new endpoint once in staging and copy a response that has every optional field filled in.</li>
  <li>Paste it into the converter and copy the TypeScript and Zod tabs into the client.</li>
  <li>Copy the OpenAPI schema into your spec under <code>components/schemas</code>.</li>
  <li>Generate mock records for component tests so they do not depend on a live backend.</li>
</ol>
<p>Each output then needs the same review: which fields are optional, which strings are really enums or dates, and which numbers are integers.</p>`
      },
      {
        heading: 'What a single sample cannot tell you',
        body: `<p>Type inference reads one example, and one example is ambiguous:</p>
<ul>
  <li><strong>Optional fields.</strong> A field present in the sample may be missing in other responses. A field that is <code>null</code> in the sample is typed as null, not as "string or null".</li>
  <li><strong>Enums.</strong> <code>"status": "paid"</code> is typed as any string, though the API only ever returns four values.</li>
  <li><strong>Formats.</strong> Dates, emails, UUIDs and URLs are all just strings in JSON.</li>
  <li><strong>Empty arrays.</strong> <code>[]</code> says nothing about its items, so they are typed as unknown.</li>
</ul>
<p>Pick a sample where every field has a realistic non-null value, then tighten the output by hand. For example, in Zod:</p>
${code('typescript', String.raw`
import { z } from 'zod';

// Generated from the sample
const order = z.object({ status: z.string(), discount: z.null(), placedAt: z.string() });

// After review
const orderReviewed = z.object({
  status: z.enum(['pending', 'paid', 'shipped', 'refunded']),
  discount: z.number().nullable(),
  placedAt: z.iso.datetime(),        // Zod 4; in Zod 3 use z.string().datetime()
});
`)}`
      },
      {
        heading: 'Keeping the outputs in sync',
        body: `<p>Generated code drifts the moment someone edits one copy by hand. Two approaches keep things consistent over time:</p>
<ul>
  <li><strong>Make one schema the source of truth.</strong> Write the Zod schema by hand after the first generation, derive the TypeScript type with <code>z.infer</code>, and produce JSON Schema from it with <code>z.toJSONSchema()</code> (Zod 4).</li>
  <li><strong>Generate from the API spec.</strong> If an OpenAPI document is maintained, generate client types from it with a tool such as openapi-typescript, and regenerate on every spec change.</li>
</ul>
${code('typescript', String.raw`
import { z } from 'zod';

export const Order = z.object({
  id: z.string(),
  total: z.number(),
  status: z.enum(['pending', 'paid']),
});
export type Order = z.infer<typeof Order>;

// Zod 4 can emit JSON Schema for other languages and tools
export const orderJsonSchema = z.toJSONSchema(Order);
`)}
<p>The converter is most useful at the start, to save typing the first version. After that, one hand-maintained source beats seven generated copies.</p>`
      }
    ],
    faqs: [
      { q: 'Can I copy one format at a time from the 7-in-1 converter?', a: 'Yes. Each output has its own tab with copy and download buttons.' },
      { q: 'Which seven formats does the multi-converter generate?', a: 'TypeScript, Zod, JSON Schema, Mongoose, OpenAPI, SQL and mock data, all from the same sample payload.' },
      { q: 'Why is a field typed as null in the output?', a: 'It was null in the sample, so the converter has no other type to go on. Use a sample where every field has a real value, or change the type to nullable by hand.' }
    ]
  },
  {
    slug: 'building-bulletproof-typescript-and-zod-schemas-from-json-apis',
    title: 'Building Bulletproof TypeScript Interfaces & Runtime Zod Schemas from JSON APIs',
    metaTitle: 'Bulletproof TypeScript Interfaces & Zod Schemas from JSON',
    metaDesc: 'Step-by-step tutorial on generating strongly-typed TypeScript interfaces and runtime Zod validation schemas directly from JSON payloads.',
    h1: 'Building TypeScript Interfaces & Zod Validation Schemas',
    category: 'TypeScript',
    readTime: '9 min read',
    date: '2026-08-04',
    updated: '2026-12-08',
    author: 'JSON2X',
    primaryTool: 'typescript-generator',
    tags: ['TypeScript', 'Zod', 'Type Safety', 'Frontend'],
    intro: `TypeScript types disappear at compile time. When a fetch call returns JSON, the type you assign to it is a promise the compiler cannot check, and a changed API breaks your app far from the cause. Pairing each interface with a Zod schema moves the check to runtime, at the network boundary. This tutorial generates both from a sample response, then hardens them for production.`,
    sections: [
      {
        heading: 'Compile-time types vs runtime validation',
        body: `<p>This code compiles and is wrong as soon as the API changes:</p>
${code('typescript', String.raw`
interface User { id: number; email: string; }

const user = (await (await fetch('/api/me')).json()) as User;
user.email.toLowerCase(); // crashes if the API now returns { "mail": ... }
`)}
<p><code>as User</code> tells the compiler to trust you. A Zod schema checks the data instead, and its type comes for free with <code>z.infer</code>, so the type and the check cannot drift apart:</p>
${code('typescript', String.raw`
import { z } from 'zod';

const User = z.object({ id: z.number(), email: z.string() });
type User = z.infer<typeof User>;

const user = User.parse(await (await fetch('/api/me')).json()); // throws on mismatch
`)}`
      },
      {
        heading: 'Generating both from a sample',
        body: `<p>Paste a response into the <a href="/tools/typescript-generator">TypeScript generator</a>. It creates one interface per nested object, named after its parent and key (<code>RootProfile</code> below), and a Zod schema for each in the second tab. Options control <code>interface</code> or <code>type</code> declarations, whether they are exported, and whether every field is marked optional.</p>
${code('json', String.raw`
{ "id": 4821, "email": "ada@example.com", "roles": ["admin"], "profile": { "city": "London", "verified": true }, "manager": null }
`)}
${code('typescript', String.raw`
export interface Root {
  id: number;
  email: string;
  roles: string[];
  profile: RootProfile;
  manager: null;
}

export interface RootProfile {
  city: string;
  verified: boolean;
}
`)}
<p>Note <code>manager: null</code>. The sample had no manager, so the generator cannot know the real type. That is the first thing to fix.</p>`
      },
      {
        heading: 'Hardening the generated schema',
        body: `<p>Work through the schema field by field:</p>
${code('typescript', String.raw`
import { z } from 'zod';

const Profile = z.object({
  city: z.string(),
  verified: z.boolean(),
});

export const User = z.object({
  id: z.number().int().positive(),
  email: z.email(),                       // Zod 4; Zod 3: z.string().email()
  roles: z.array(z.enum(['admin', 'editor', 'viewer'])),
  profile: Profile,
  manager: z.object({ id: z.number() }).nullable(),  // was z.null()
  nickname: z.string().optional(),        // absent from the sample
});
export type User = z.infer<typeof User>;
`)}
<ul>
  <li><code>.nullable()</code> means the key is present with a null value; <code>.optional()</code> means the key may be missing. APIs differ, so check which one yours does.</li>
  <li>Use <code>z.enum</code> for fields with a fixed set of values; the type becomes a union of string literals.</li>
  <li>Zod objects strip unknown keys by default. Use <code>z.strictObject</code> to reject them, or <code>z.looseObject</code> to keep them (Zod 4).</li>
</ul>`
      },
      {
        heading: 'Handling failures without crashing',
        body: `<p><code>parse</code> throws. At an API boundary you usually want <code>safeParse</code>, which returns a result you can log and recover from:</p>
${code('typescript', String.raw`
async function getUser(): Promise<User | null> {
  const res = await fetch('/api/me');
  const result = User.safeParse(await res.json());
  if (!result.success) {
    // Each issue has a path, such as ["profile", "city"], and a message
    console.error('Unexpected /api/me response', result.error.issues);
    return null;
  }
  return result.data;
}
`)}
<p>Logging the issues tells you immediately which field changed, instead of an <code>undefined is not a function</code> three components away.</p>`
      },
      {
        heading: 'Dates and other strings with meaning',
        body: `<p>JSON has no date type, so timestamps arrive as strings. Validate the format, and convert only if you need a <code>Date</code> object:</p>
${code('typescript', String.raw`
const Event = z.object({
  at: z.iso.datetime(),                    // validates, keeps the string
  day: z.iso.date(),                       // "2026-12-08"
  startsAt: z.coerce.date(),               // converts to a Date object
});
`)}
<p>In Zod 3 the equivalents are <code>z.string().datetime()</code> and <code>z.string().date()</code>. Keeping ISO strings is often simpler, since they sort correctly and serialise back without changes.</p>`
      }
    ],
    faqs: [
      { q: 'How does the generator handle optional fields?', a: 'It types each field from the sample. A null value is typed as null, and the optional-fields option marks every field optional. Review the output and use .nullable() or .optional() in Zod where your API needs them.' },
      { q: 'Should I use interface or type?', a: 'Either works for API data. Interfaces can be extended and merged; type aliases can express unions. The generator can emit both styles.' },
      { q: 'What is the difference between parse and safeParse in Zod?', a: 'parse throws an error on invalid data. safeParse returns an object with success, data and error, which is easier to handle at an API boundary.' }
    ]
  }
];

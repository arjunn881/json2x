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
    `
  }
];

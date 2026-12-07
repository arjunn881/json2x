/**
 * toolsRegistry.ts — Decoupled Structural Layout & Engineering Registry
 *
 * Maps all 21 developer utilities to their architectural layout variant,
 * complexity budgets, native programmatic equivalents (Node.js, Python, Go, Bash/jq),
 * and tool-specific engineering & privacy edge cases.
 */

export interface ExecutionSnippet {
  language: 'node' | 'typescript' | 'python' | 'go' | 'bash';
  label: string;
  code: string;
}

export interface EdgeCaseAnalysis {
  title: string;
  badge: string;
  description: string;
  technicalDirective: string;
}

export interface ToolRegistryEntry {
  id: string;
  layoutVariant:
    | 'stream-debugger'
    | 'tabular-matrix'
    | 'ast-compiler'
    | 'schema-synthesizer'
    | 'serializer-pipeline'
    | 'diff-evaluator';
  terminalCommand: string;
  specStandard: string;
  memoryBudget: string;
  timeComplexity: string;
  architectureSummary: string;
  executionSnippets: ExecutionSnippet[];
  edgeCaseAnalysis: EdgeCaseAnalysis[];
  runtimeTelemetryHints: string[];
}

const SLUG_TO_ID: Record<string, string> = {
  'json-formatter': 'formatter',
  'json-validator': 'validator',
  'json-minifier': 'minifier',
  'json-diff': 'diff',
  'typescript-generator': 'json-to-ts',
  'json-schema-generator': 'schema',
  'json-tree-viewer': 'viewer',
};

export const TOOLS_REGISTRY: Record<string, ToolRegistryEntry> = {
  formatter: {
    id: 'formatter',
    layoutVariant: 'stream-debugger',
    terminalCommand: 'jq --indent 2 . payload.json',
    specStandard: 'RFC 8259 §2 / ECMA-404 Grammar',
    memoryBudget: 'O(N) V8 heap AST + background Web Worker (> 200 KB)',
    timeComplexity: 'O(N) linear token parse & pretty-print',
    architectureSummary:
      'Small payloads format synchronously via V8 `JSON.parse()` and recursive indentation, while payloads above 200 KB automatically offload parsing and syntax tokenization to a dedicated browser Web Worker thread. Key sorting operates deterministically without altering leaf values or floating-point bit patterns, and zero bytes cross the network.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

const raw = readFileSync('payload.json', 'utf8');
const formatted = JSON.stringify(JSON.parse(raw), null, 2);
process.stdout.write(formatted + '\\n');`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json, sys

with open('payload.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print(json.dumps(data, indent=2, ensure_ascii=False))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"bytes"
	"encoding/json"
	"os"
)

func main() {
	src, _ := os.ReadFile("payload.json")
	var out bytes.Buffer
	if err := json.Indent(&out, src, "", "  "); err != nil {
		panic(err)
	}
	os.Stdout.Write(out.Bytes())
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Pretty-print with 2 spaces (add -S to sort keys alphabetically)
jq --indent 2 -S . payload.json > formatted.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Main-Thread Blocking on Multi-Megabyte Payloads',
        badge: 'Web Worker Offloading',
        description:
          'Running recursive syntax highlighting on 200KB–20MB JSON files on the main UI thread stalls paint frames. JSON2X detects oversized inputs and dispatches parsing to a dedicated Web Worker.',
        technicalDirective: 'Automatically offload AST serialization & token HTML emission above 200 KB.'
      },
      {
        title: 'Deterministic Key Normalization for Git Diffs',
        badge: 'Canonical Ordering',
        description:
          'API serializers often emit object keys in insertion or hash-bucket order, generating noisy pull-request diffs. Enabling Sort Keys recursively sorts properties lexicographically.',
        technicalDirective: 'Preserve array element order while sorting dictionary keys cleanly.'
      }
    ],
    runtimeTelemetryHints: [
      'Line Count Post-Indentation',
      'Whitespace ByteDelta (%)',
      'Worker Thread Dispatch Status',
      'V8 String Heap Allocation'
    ]
  },

  validator: {
    id: 'validator',
    layoutVariant: 'stream-debugger',
    terminalCommand: 'jq empty payload.json && echo "Valid RFC 8259"',
    specStandard: 'IETF RFC 8259 / ECMA-404 Strict Syntax',
    memoryBudget: 'O(N) transient AST verification, zero disk retention',
    timeComplexity: 'O(N) single-pass deterministic scanner',
    architectureSummary:
      'Runs an uncompromising single-pass RFC 8259 syntax check purely in client memory, mapping V8 / SpiderMonkey byte-offset exceptions directly onto 1-based line and column coordinates. Because zero HTTP requests occur during keystroke debouncing, production API payloads containing secrets or PII are audited strictly offline.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

try {
  JSON.parse(readFileSync('payload.json', 'utf8'));
  console.log('Valid RFC 8259 JSON');
} catch (err) {
  console.error('Syntax Error:', err.message);
  process.exit(1);
}`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json, sys

try:
    with open('payload.json', 'r', encoding='utf-8') as f:
        json.load(f)
    print("Valid RFC 8259 JSON")
except json.JSONDecodeError as e:
    print(f"Error line {e.lineno}, col {e.colno}: {e.msg}", file=sys.stderr)
    sys.exit(1)`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
)

func main() {
	b, _ := os.ReadFile("payload.json")
	if !json.Valid(b) {
		fmt.Fprintln(os.Stderr, "Invalid RFC 8259 JSON")
		os.Exit(1)
	}
	fmt.Println("Valid RFC 8259 JSON")
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Exit code 0 if valid JSON; exits non-zero with line number on syntax faults
jq empty payload.json && echo "Valid JSON"`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Trailing Commas, Comments & Unquoted Keys',
        badge: 'RFC 8259 Strictness',
        description:
          'JavaScript, JSON5, and VS Code JSONC tolerate trailing commas, single quotes, and `//` comments, which crash strict Go, Python, and PostgreSQL parsers. Our validator rejects all non-standard tokens.',
        technicalDirective: 'Translate byte offset errors to 1-indexed line & column coordinates.'
      },
      {
        title: 'Unescaped Control Codes (0x00–0x1F)',
        badge: 'RFC 8259 §7 Escape Guard',
        description:
          'Raw tabs or unescaped line breaks inside double-quoted JSON strings violate RFC 8259 Section 7 string grammar and break cross-language interoperability.',
        technicalDirective: 'Require explicit \\n, \\r, \\t, or \\uXXXX escapes inside all string tokens.'
      }
    ],
    runtimeTelemetryHints: [
      'Line/Column Error Offset',
      'Total Object Keys',
      'Maximum AST Depth',
      'UTF-8 Byte Length'
    ]
  },

  minifier: {
    id: 'minifier',
    layoutVariant: 'stream-debugger',
    terminalCommand: 'jq -c . payload.json > payload.min.json',
    specStandard: 'RFC 8259 Compact Representation / UTF-8',
    memoryBudget: 'O(N) compact string output buffer',
    timeComplexity: 'O(N) whitespace strip & re-serialization',
    architectureSummary:
      'Parses input tokens and serializes the minimal RFC 8259 byte representation using zero spacing separators. All spaces, tabs, and newlines inside string literals remain bitwise identical, guaranteeing zero semantic mutation while computing exact pre-Gzip byte reduction percentages purely inside browser RAM.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

const min = JSON.stringify(JSON.parse(readFileSync('payload.json', 'utf8')));
process.stdout.write(min);`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json

with open('payload.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

print(json.dumps(data, separators=(',', ':'), ensure_ascii=False))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"bytes"
	"encoding/json"
	"os"
)

func main() {
	src, _ := os.ReadFile("payload.json")
	var dst bytes.Buffer
	if err := json.Compact(&dst, src); err != nil {
		panic(err)
	}
	os.Stdout.Write(dst.Bytes())
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Compact JSON to a single line with zero unnecessary whitespace
jq -c . payload.json > payload.min.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Intentional Whitespace Inside String Values',
        badge: 'Token Boundary Safety',
        description:
          'Regex-based minifiers corrupt spaces inside HTML snippets, SQL strings, or prose. AST re-serialization strips strictly structural inter-token whitespace.',
        technicalDirective: 'Never strip spaces inside double-quoted JSON string literals.'
      },
      {
        title: 'Pre-Compression vs Gzip/Brotli Synergy',
        badge: 'Network Savings',
        description:
          'Minifying formatted JSON shrinks payloads by 20–60% upfront, reducing tokenization work inside downstream mobile clients and shrinking dictionary pressure for HTTP/3 Brotli.',
        technicalDirective: 'Track both byte reduction and % saved before wire compression.'
      }
    ],
    runtimeTelemetryHints: [
      'Original Byte Footprint',
      'Minified Byte Footprint',
      'Payload Reduction (%)',
      'Single-Line Output Verification'
    ]
  },

  diff: {
    id: 'diff',
    layoutVariant: 'diff-evaluator',
    terminalCommand: 'diff -u <(jq -S . a.json) <(jq -S . b.json)',
    specStandard: 'RFC 6902 (JSON Patch) / Semantic AST Diff',
    memoryBudget: 'O(N + M) dual AST comparison tree',
    timeComplexity: 'O(N) key-sorted recursive node comparison',
    architectureSummary:
      'Parses Left (Original) and Right (Modified) payloads into parallel in-memory trees, evaluates key unions order-insensitively on objects, compares primitive types strictly (distinguishing `8080` from `"8080"` and `null` from absent), and emits collapsible color-coded deltas with zero third-party server involvement.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';
import { deepStrictEqual } from 'node:assert';

const a = JSON.parse(readFileSync('a.json', 'utf8'));
const b = JSON.parse(readFileSync('b.json', 'utf8'));
for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
  try { deepStrictEqual(a[key], b[key]); }
  catch { console.log(\`~ \${key}: \${JSON.stringify(a[key])} -> \${JSON.stringify(b[key])}\`); }
}`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json, difflib

a = json.dumps(json.load(open('a.json')), indent=2, sort_keys=True).splitlines()
b = json.dumps(json.load(open('b.json')), indent=2, sort_keys=True).splitlines()
print('\\n'.join(difflib.unified_diff(a, b, fromfile='a.json', tofile='b.json')))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
	"reflect"
)

func main() {
	var a, b any
	ab, _ := os.ReadFile("a.json")
	bb, _ := os.ReadFile("b.json")
	_ = json.Unmarshal(ab, &a)
	_ = json.Unmarshal(bb, &b)
	fmt.Println("Semantically equal:", reflect.DeepEqual(a, b))
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Sort keys semantically across both files and compare unified diff
diff -u <(jq -S . a.json) <(jq -S . b.json)`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Key Reordering vs Semantic Equivalence',
        badge: 'Order-Insensitive Hashing',
        description:
          'Line-based diff tools report {"a":1,"b":2} and {"b":2,"a":1} as changed lines. Semantic comparison treats object keys as unordered sets per RFC 8259.',
        technicalDirective: 'Normalize key traversal alphabetically before classifying deltas.'
      },
      {
        title: 'Strict Type Coercion Detection',
        badge: 'Type Safety',
        description:
          'Silent stringification bugs (`8080` -> `"8080"` or `true` -> `"true"`) break client deserializers. Strict identity checks catch primitive type drift immediately.',
        technicalDirective: 'Use strict equality (`===`) without JavaScript type coercion.'
      }
    ],
    runtimeTelemetryHints: [
      'Keys Added (+)',
      'Keys Removed (-)',
      'Modified Scalar / Type Mismatches (~)',
      'Semantic Equality Status'
    ]
  },

  'json-to-csv': {
    id: 'json-to-csv',
    layoutVariant: 'tabular-matrix',
    terminalCommand: "jq -r '(.[0] | keys_unsorted) as $k | $k, (.[] | [.[$k[]]] ) | @csv' data.json",
    specStandard: 'RFC 4180 CSV / UTF-8 Excel Dialect',
    memoryBudget: 'O(R * C) in-browser union header & cell matrix',
    timeComplexity: 'O(R * C) two-pass schema discovery + escape pass',
    architectureSummary:
      'Executes a two-pass columnar compiler inside the browser: Pass 1 flattens nested dictionaries into deterministic dot-notation paths and builds the complete column superset across heterogeneous rows; Pass 2 serializes each cell under strict RFC 4180 quoting rules, escaping embedded quotes and newlines locally.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

const rows = JSON.parse(readFileSync('data.json', 'utf8'));
const headers = [...new Set(rows.flatMap((r) => Object.keys(r)))];
const esc = (v) => (v == null ? '' : /[",\\n]/.test(String(v)) ? \`"\${String(v).replace(/"/g, '""')}"\` : String(v));
const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))].join('\\r\\n');
process.stdout.write(csv + '\\r\\n');`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json, csv, sys

rows = json.load(open('data.json', 'r', encoding='utf-8'))
headers = list(dict.fromkeys(k for r in rows for k in r.keys()))
writer = csv.DictWriter(sys.stdout, fieldnames=headers)
writer.writeheader()
writer.writerows(rows)`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/csv"
	"encoding/json"
	"fmt"
	"os"
)

func main() {
	b, _ := os.ReadFile("data.json")
	var rows []map[string]any
	_ = json.Unmarshal(b, &rows)
	w := csv.NewWriter(os.Stdout)
	defer w.Flush()
	if len(rows) > 0 {
		var hdr []string
		for k := range rows[0] { hdr = append(hdr, k) }
		w.Write(hdr)
		for _, r := range rows {
			var rec []string
			for _, k := range hdr { rec = append(rec, fmt.Sprint(r[k])) }
			w.Write(rec)
		}
	}
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Extract all keys from first object and serialize rows as RFC 4180 CSV
jq -r '(.[0] | keys_unsorted) as $cols | $cols, (.[] | [.[$cols[]]]) | @csv' data.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Heterogeneous Objects & Sparse Key Alignment',
        badge: 'Union Header Synthesis',
        description:
          'When row 2 introduces a key missing from row 1, single-row header inspection drops data. Scanning all records upfront aligns every sparse field cleanly.',
        technicalDirective: 'Compute the ordered key superset across all input objects before writing rows.'
      },
      {
        title: 'RFC 4180 Quote & Multiline Escaping',
        badge: 'Delimiter Escaping',
        description:
          'Values containing commas, embedded newlines, or double quotes corrupt naive split/join CSV generators unless enclosed in quotes with doubled inner `""`.',
        technicalDirective: 'Wrap special strings cleanly in RFC 4180 double-quote enclosures.'
      }
    ],
    runtimeTelemetryHints: [
      'Total Rows Exported',
      'Synthesized Flattened Columns',
      'Sparse Null-Cell Ratio',
      'RFC 4180 Quoting Rules'
    ]
  },

  'csv-to-json': {
    id: 'csv-to-json',
    layoutVariant: 'tabular-matrix',
    terminalCommand: 'jq -R -s \'split("\\n") | .[1:] | map(select(length>0) | split(","))\' data.csv',
    specStandard: 'RFC 4180 Tokenizer + Typed Primitive Inference',
    memoryBudget: 'O(N) state-machine tokenizer buffer',
    timeComplexity: 'O(N) single-pass character state machine',
    architectureSummary:
      'Runs an RFC 4180 finite-state tokenizer capable of preserving embedded newlines and escaped double quotes inside cells without naive `.split("\\n")` corruption. Auto-detects comma, semicolon, tab, or pipe delimiters, coerces numbers, booleans, and null literals locally, and keeps sensitive spreadsheets strictly in browser memory.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

const [hdr, ...lines] = readFileSync('data.csv', 'utf8').trim().split(/\\r?\\n/);
const keys = hdr.split(',');
const out = lines.map((line) => {
  const vals = line.split(',');
  return Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
});
console.log(JSON.stringify(out, null, 2));`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import csv, json

with open('data.csv', 'r', encoding='utf-8-sig') as f:
    rows = list(csv.DictReader(f))

print(json.dumps(rows, indent=2))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/csv"
	"encoding/json"
	"os"
)

func main() {
	f, _ := os.Open("data.csv")
	defer f.Close()
	recs, _ := csv.NewReader(f).ReadAll()
	hdr := recs[0]
	var out []map[string]string
	for _, r := range recs[1:] {
		row := map[string]string{}
		for i, k := range hdr { row[k] = r[i] }
		out = append(out, row)
	}
	b, _ := json.MarshalIndent(out, "", "  ")
	os.Stdout.Write(b)
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Slurp CSV text and map rows to typed keys using jq
jq -R -s 'split("\\n") | map(select(length>0) | split(",")) | .[0] as $h | .[1:] | map([[$h, .] | transpose[] | {(.[0]): .[1]}] | add)' data.csv`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Embedded Commas & Quoted Newlines',
        badge: 'RFC 4180 Finite-State Tokenizer',
        description:
          'Simple line.split(",") parsers break on `"Acme, Inc."` or multiline address fields. Our character scanner tracks quote state and unescapes doubled `""` quotes safely.',
        technicalDirective: 'Maintain quote-depth state across CRLF boundaries.'
      },
      {
        title: 'Numeric, Boolean & Null Type Coercion',
        badge: 'Lexical Type Inference',
        description:
          'CSV is purely text, while JSON APIs differentiate `"42"` from `42`. Toggle type inference on when converting metrics, or off when preserving zip codes like `"00501"`.',
        technicalDirective: 'Preserve leading-zero identifiers unless cleanly numeric.'
      }
    ],
    runtimeTelemetryHints: [
      'Auto-Detected Delimiter Token',
      'Records Parsed',
      'Coerced Numbers & Booleans',
      'UTF-8 Byte Allocation'
    ]
  },

  'json-to-yaml': {
    id: 'json-to-yaml',
    layoutVariant: 'serializer-pipeline',
    terminalCommand: 'yq eval -P input.json > manifest.yaml',
    specStandard: 'YAML 1.2.2 Core Schema (JSON Superset)',
    memoryBudget: 'O(N) indentation emitter stack',
    timeComplexity: 'O(N) bidirectional AST transform',
    architectureSummary:
      'Executes deterministic YAML 1.2 serialization directly in the client runtime, preventing YAML 1.1 boolean-coercion traps (the Norway `"NO"` / `"yes"` bug) by explicitly quoting reserved keywords. Supports bidirectional JSON → YAML and YAML → JSON parsing cleanly inside the browser so Kubernetes configs and secrets stay off external servers.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';
import { stringify } from 'yaml'; // npm i yaml

const obj = JSON.parse(readFileSync('input.json', 'utf8'));
process.stdout.write(stringify(obj, { indent: 2 }));`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json, yaml # pip install pyyaml

obj = json.load(open('input.json', 'r', encoding='utf-8'))
print(yaml.safe_dump(obj, sort_keys=False, indent=2, allow_unicode=True))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"os"
	"gopkg.in/yaml.v3"
)

func main() {
	src, _ := os.ReadFile("input.json")
	var v any
	_ = json.Unmarshal(src, &v)
	out, _ := yaml.Marshal(v)
	os.Stdout.Write(out)
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq / yq)',
        code: `# Validate with jq and serialize cleanly to 2-space YAML via yq
jq . input.json | yq -P > manifest.yaml`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'The Norway Problem (YAML 1.1 Boolean Coercion)',
        badge: 'Safe Scalar Quoting',
        description:
          'Legacy YAML parsers turn bare strings `"NO"`, `"yes"`, `"on"`, or `"off"` into booleans. Explicitly quoting ambiguous scalar values protects ISO country codes and CI flags.',
        technicalDirective: 'Force double-quote enclosures around YAML 1.1 ambiguous literals.'
      },
      {
        title: '2-Space Alignment Without Tabs',
        badge: 'Kubernetes Readiness',
        description:
          'Hard tab characters crash Kubernetes `kubectl apply` and Docker Compose. Clean 2-space recursive indentation guarantees valid manifest syntax.',
        technicalDirective: 'Restrict whitespace indents exclusively to uniform 2-space multiples.'
      }
    ],
    runtimeTelemetryHints: [
      'YAML Document Lines',
      'Max Nesting Tier',
      'Quoted Scalar Defenses',
      'Byte Delta vs JSON'
    ]
  },

  'json-to-xml': {
    id: 'json-to-xml',
    layoutVariant: 'schema-synthesizer',
    terminalCommand: 'npx xml-js --compact payload.json > output.xml',
    specStandard: 'W3C XML 1.0 (Fifth Edition)',
    memoryBudget: 'O(N) string builder stream buffer',
    timeComplexity: 'O(N) recursive DOM node serialization',
    architectureSummary:
      'Translates JSON object graphs into well-formed W3C XML 1.0 documents with an automatic root envelope wrapper (`<root>`) for array payloads and XML-entity escaping (`&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`). Includes client-side reverse XML → JSON parsing via DOMParser with zero remote transmission.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `function toXml(tag, val) {
  if (val == null) return \`<\${tag}/>\`;
  if (Array.isArray(val)) return val.map((x) => toXml(tag, x)).join('');
  if (typeof val === 'object') {
    return \`<\${tag}>\${Object.entries(val).map(([k, v]) => toXml(k, v)).join('')}</\${tag}>\`;
  }
  return \`<\${tag}>\${String(val).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</\${tag}>\`;
}`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json, xml.etree.ElementTree as ET

def build(tag, val):
    el = ET.Element(tag)
    if isinstance(val, dict):
        for k, v in val.items(): el.append(build(k, v))
    else: el.text = str(val)
    return el

data = json.load(open('payload.json'))
print(ET.tostring(build('root', data), encoding='unicode'))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"encoding/xml"
	"os"
)

func main() {
	b, _ := os.ReadFile("payload.json")
	var m map[string]any
	_ = json.Unmarshal(b, &m)
	out, _ := xml.MarshalIndent(m, "", "  ")
	os.Stdout.Write(out)
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Extract flat key/value nodes via jq or pipe to xmlstarlet formatting
jq -r 'to_entries[] | "<\\(.key)>\\(.value | @html)</\\(.key)>"' payload.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Single Root Element Mandate',
        badge: 'W3C XML 1.0 §2.1',
        description:
          'Unlike JSON, XML rejects top-level arrays or sibling root properties. Wrapping top-level containers under `<root>` ensures valid well-formedness in SOAP and RSS pipelines.',
        technicalDirective: 'Enclose top-level objects or arrays in a configurable wrapper tag.'
      },
      {
        title: 'Predefined Character Entity Escaping',
        badge: 'XML Injection Guard',
        description:
          'Raw `&` or `<` characters inside string fields halt strict XML SAX parsers. All text leaves escape the five predefined W3C entities cleanly.',
        technicalDirective: 'Encode &, <, >, ", and \' inside every text node.'
      }
    ],
    runtimeTelemetryHints: [
      'Generated XML Elements',
      'Root Wrapper Element Name',
      'Escaped Entity Substitutions',
      'Well-Formedness Status'
    ]
  },

  'json-to-toml': {
    id: 'json-to-toml',
    layoutVariant: 'serializer-pipeline',
    terminalCommand: 'jq . config.json | yq -p json -o toml',
    specStandard: 'TOML v1.0.0 Configuration Spec',
    memoryBudget: 'O(N) table path stack buffer',
    timeComplexity: 'O(N) recursive table serialization',
    architectureSummary:
      'Orders scalar key-value pairs before emitting nested `[section]` headers as mandated by TOML v1.0.0 scoping grammar, ensuring nested properties never leak into outer tables. Runs purely in your browser tab so sensitive `Cargo.toml`, `pyproject.toml`, and Wrangler configs remain strictly offline.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';
import { stringify } from 'smol-toml'; // npm i smol-toml

const cfg = JSON.parse(readFileSync('config.json', 'utf8'));
process.stdout.write(stringify(cfg));`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json, tomli_w # pip install tomli-w

with open('config.json', 'r', encoding='utf-8') as f:
    print(tomli_w.dumps(json.load(f)))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"os"
	"github.com/pelletier/go-toml/v2"
)

func main() {
	b, _ := os.ReadFile("config.json")
	var v any
	_ = json.Unmarshal(b, &v)
	out, _ := toml.Marshal(v)
	os.Stdout.Write(out)
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq / yq)',
        code: `# Validate JSON config structure with jq before emitting TOML via yq
jq . config.json | yq -p json -o toml > Cargo.toml`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Scalar Keys Before [table] Headers',
        badge: 'TOML Scoping Rule',
        description:
          'In TOML, any bare key appearing after a `[table]` header belongs to that table, not root. Emission order strictly writes scalars before descending into sub-tables.',
        technicalDirective: 'Partition object entries into scalar leaves first, then child tables.'
      },
      {
        title: 'Array of Tables (`[[items]]`) vs Inline Arrays',
        badge: 'TOML v1.0 Arrays',
        description:
          'Uniform arrays of primitives render inline `[1, 2, 3]`, while nested tables require explicit TOML scoping or string escaping for keys with dots.',
        technicalDirective: 'Quote TOML keys containing dots or spaces automatically.'
      }
    ],
    runtimeTelemetryHints: [
      'TOML [table] Sections',
      'Scalar Key Assignments',
      'Inline Primitive Arrays',
      'Quoted Key Escapes'
    ]
  },

  'json-to-sql': {
    id: 'json-to-sql',
    layoutVariant: 'tabular-matrix',
    terminalCommand: 'sqlite3 :memory: ".read migration.sql"',
    specStandard: 'PostgreSQL / MySQL / SQLite DDL + ANSI SQL INSERT',
    memoryBudget: 'O(R * C) type inference scanner',
    timeComplexity: 'O(R * C) row scan + SQL escaping pass',
    architectureSummary:
      'Inspects every element in your JSON array across all rows to widen column types conservatively (`INTEGER` vs `NUMERIC`, `BOOLEAN`, ISO `TIMESTAMP`, `TEXT`/`VARCHAR`) and escapes embedded single quotes (`\'` -> `\'\'`) inside `INSERT INTO` batches. Executed solely in local browser memory with zero query telemetry.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

const rows = JSON.parse(readFileSync('rows.json', 'utf8'));
const cols = Object.keys(rows[0]);
const q = (v) => v == null ? 'NULL' : typeof v === 'string' ? \`'\${v.replace(/'/g, "''")}'\` : String(v);
const inserts = rows.map((r) => \`INSERT INTO items (\${cols.join(',')}) VALUES (\${cols.map((c) => q(r[c])).join(',')});\`);
console.log(inserts.join('\\n'));`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json

rows = json.load(open('rows.json', 'r', encoding='utf-8'))
cols = list(rows[0].keys())
for r in rows:
    vals = ["NULL" if r.get(c) is None else "'" + str(r[c]).replace("'", "''") + "'" for c in cols]
    print(f"INSERT INTO items ({','.join(cols)}) VALUES ({','.join(vals)});")`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
	"strings"
)

func main() {
	b, _ := os.ReadFile("rows.json")
	var rows []map[string]any
	_ = json.Unmarshal(b, &rows)
	for _, r := range rows {
		var keys, vals []string
		for k, v := range r {
			keys = append(keys, k)
			vals = append(vals, "'"+strings.ReplaceAll(fmt.Sprint(v), "'", "''")+"'")
		}
		fmt.Printf("INSERT INTO items (%s) VALUES (%s);\\n", strings.Join(keys, ","), strings.Join(vals, ","))
	}
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Format JSON objects into escaped SQL INSERT statements with jq
jq -r '.[] | "INSERT INTO users (id, email) VALUES (\\(.id), \\"\\(.email)\\");"' rows.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Single-Quote SQL String Escaping',
        badge: 'DDL / Seed Integrity',
        description:
          'Strings containing apostrophes like `"O\'Connor"` terminate SQL string literals prematurely unless escaped as doubled apostrophes (`O\'\'Connor`).',
        technicalDirective: 'Escape all literal single quotes across VARCHAR / TEXT INSERT values.'
      },
      {
        title: 'Multi-Row Column Widening',
        badge: 'Dialect Type Safety',
        description:
          'If row 1 holds an integer `42` and row 2 holds float `42.5`, locking on row 1 breaks the migration. All rows are scanned to widen numeric columns.',
        technicalDirective: 'Widen INT -> FLOAT/NUMERIC whenever mixed precision appears.'
      }
    ],
    runtimeTelemetryHints: [
      'Target SQL Dialect',
      'Columns Inferred',
      'Generated INSERT Statements',
      'Escaped String Literals'
    ]
  },

  'json-converter': {
    id: 'json-converter',
    layoutVariant: 'ast-compiler',
    terminalCommand: 'npx quicktype -s json -l typescript-zod payload.json',
    specStandard: 'TypeScript AST + Zod + Mongoose + SQL + OpenAPI 3',
    memoryBudget: 'O(N) shared single-parse intermediate AST',
    timeComplexity: 'O(N) 7-target code synthesis from one parse',
    architectureSummary:
      'Parses input JSON once into a shared intermediate type graph and synthesizes seven production outputs (TypeScript, Zod, Mongoose, SQL, JSON Schema Draft-07, OpenAPI 3.0, and Mock Fixtures) in sub-millisecond in-browser passes without re-uploading confidential payloads.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

const sample = JSON.parse(readFileSync('payload.json', 'utf8'));
const fields = Object.entries(sample).map(([k, v]) => \`  \${k}: \${typeof v};\`).join('\\n');
console.log(\`export interface RootModel {\\n\${fields}\\n}\`);`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json

sample = json.load(open('payload.json'))
for k, v in sample.items():
    print(f"  {k}: {type(v).__name__}")`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
)

func main() {
	b, _ := os.ReadFile("payload.json")
	var m map[string]any
	_ = json.Unmarshal(b, &m)
	for k, v := range m {
		fmt.Printf("field=%s type=%T\\n", k, v)
	}
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Inspect payload field types with jq before multi-target generation
jq -r 'to_entries[] | "\\(.key): \\(.value | type)"' payload.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Shared Intermediate Type Graph Consistency',
        badge: '7-in-1 AST',
        description:
          'Hand-maintaining TypeScript interfaces, Zod schemas, SQL tables, and OpenAPI docs separately inevitably causes drift. Shared inference keeps all 7 targets aligned.',
        technicalDirective: 'Derive all target schemas from one canonical structural AST pass.'
      },
      {
        title: 'Client-Side Zero-Persistence Execution',
        badge: 'Privacy Guarantee',
        description:
          'API samples often contain bearer tokens or user records. Computing all 7 conversions offline avoids transmitting secrets across SaaS endpoints.',
        technicalDirective: 'Retain zero copies of pasted JSON outside active tab memory.'
      }
    ],
    runtimeTelemetryHints: [
      'Active Target Format',
      'Synthesized Interfaces / Models',
      'Inferred Field Types',
      'Zero Network Egress'
    ]
  },

  'json-to-ts': {
    id: 'json-to-ts',
    layoutVariant: 'ast-compiler',
    terminalCommand: 'npx quicktype -s json -l ts -t RootType payload.json',
    specStandard: 'TypeScript 5.x AST / Structural Subtyping',
    memoryBudget: 'O(T) unique extracted interfaces',
    timeComplexity: 'O(N) depth-first AST traversal with union merge',
    architectureSummary:
      'Traverses the parsed JSON object graph depth-first in browser RAM to hoist nested objects into named PascalCase `interface` or `type` declarations in topological order. Infers optional `?` keys across inhomogeneous arrays, preserves reserved-keyword quoting, and never touches external servers.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `function inferTs(val) {
  if (val === null) return 'null';
  if (Array.isArray(val)) return \`(\${[...new Set(val.map(inferTs))].join(' | ') || 'unknown'})[]\`;
  if (typeof val === 'object') return \`{\\n\${Object.entries(val).map(([k, v]) => \`  \${k}: \${inferTs(v)};\`).join('\\n')}\\n}\`;
  return typeof val;
}`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import subprocess

res = subprocess.run(
    ['npx', 'quicktype', '-s', 'json', '-l', 'ts', 'payload.json'],
    capture_output=True, text=True, check=True
)
print(res.stdout)`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
)

func main() {
	b, _ := os.ReadFile("payload.json")
	var m map[string]any
	_ = json.Unmarshal(b, &m)
	fmt.Println("export interface Root {")
	for k, v := range m { fmt.Printf("  %s: %T;\\n", k, v) }
	fmt.Println("}")
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Map top-level JSON keys to TypeScript interface skeleton via jq
jq -r '"export interface Root {\\n" + ([to_entries[] | "  \\(.key): \\(.value | type);"] | join("\\n")) + "\\n}"' payload.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Heterogeneous Array Union Synthesis',
        badge: 'Type Subtyping',
        description:
          'Arrays containing `[1, "string", null]` degrade to `any[]` in naive converters. Merging unique member types produces exact TypeScript unions.',
        technicalDirective: 'De-duplicate union branches cleanly and sort nullable branches consistently.'
      },
      {
        title: 'Reserved Word & Hyphenated Key Quoting',
        badge: 'Valid TS Identifiers',
        description:
          'HTTP headers like `"content-type"` or JS keywords like `"default"` break unquoted interface properties. Non-identifier keys are wrapped in quotes.',
        technicalDirective: 'Validate keys against /^[A-Za-z_$][A-Za-z0-9_$]*$/ before emitting.'
      }
    ],
    runtimeTelemetryHints: [
      'Synthesized Interfaces',
      'Optional Key Inferences (?)',
      'Union Signatures (|)',
      'AST Topological Order'
    ]
  },

  'json-to-code': {
    id: 'json-to-code',
    layoutVariant: 'ast-compiler',
    terminalCommand: 'npx quicktype -s json -l go payload.json',
    specStandard: 'Go encoding/json | Rust Serde | Python Pydantic v2',
    memoryBudget: 'O(N) multi-language AST codegen buffer',
    timeComplexity: 'O(N) field naming & annotation emission',
    architectureSummary:
      'Compiles parsed JSON trees directly into idiomatic strongly typed structs in browser memory: Go exported structs with backtick `json:"..."` tags, Rust structs with `#[derive(Serialize, Deserialize)]` and `Option<T>`, and Python Pydantic `BaseModel` classes with type hints and zero remote telemetry.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('payload.json', 'utf8'));
for (const [k, v] of Object.entries(data)) {
  const pascal = k.replace(/(^|_)([a-z])/g, (_, __, c) => c.toUpperCase());
  console.log(\`  \${pascal} \${typeof v === 'number' ? 'float64' : 'string'} \` + "\`json:\\"" + k + "\\"\`");
}`
      },
      {
        language: 'python',
        label: 'Python',
        code: `from pydantic import BaseModel
import json

# Dynamically validate runtime JSON with Pydantic BaseModel
payload = json.load(open('payload.json'))
print("Keys ready for Pydantic mapping:", list(payload.keys()))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
)

func main() {
	b, _ := os.ReadFile("payload.json")
	var m map[string]any
	_ = json.Unmarshal(b, &m)
	fmt.Println("type AutoGenerated struct {")
	for k := range m { fmt.Printf("\\t%s any \`json:\\"%s\\"\`\\n", k, k) }
	fmt.Println("}")
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Print field names and jq types for Go/Rust/Python struct authoring
jq -r 'to_entries[] | "\\(.key) -> \\(.value | type)"' payload.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Nullable Fields vs Language Optional Wrappers',
        badge: 'Null Safety',
        description:
          'Nullable JSON properties must become pointers (`*T`) in Go, `Option<T>` in Rust, and `Optional[T] = None` in Python to avoid zero-value deserialization errors.',
        technicalDirective: 'Emit language-idiomatic optional wrappers for all null values.'
      },
      {
        title: 'Snake_case JSON to CamelCase Field Naming',
        badge: 'Tag Preservation',
        description:
          'Converting `user_id` to Go `UserID` or Rust `user_id` requires preserving original wire keys via `json:"user_id"` or `#[serde(rename)]`.',
        technicalDirective: 'Always preserve exact wire keys in serialization struct tags.'
      }
    ],
    runtimeTelemetryHints: [
      'Target Language Runtime',
      'Struct / Model Declarations',
      'Tag / Rename Annotations',
      'Optional Field Bindings'
    ]
  },

  schema: {
    id: 'schema',
    layoutVariant: 'schema-synthesizer',
    terminalCommand: 'npx ajv compile -s schema.json',
    specStandard: 'JSON Schema Draft-07 (draft-07/schema#)',
    memoryBudget: 'O(N) recursive descriptor tree',
    timeComplexity: 'O(N) sample traversal & format inference',
    architectureSummary:
      'Recursively walks sample JSON values in your browser to synthesize an official IETF Draft-07 `$schema` descriptor tree, deriving `type`, `required` property arrays, array `items`, and optional `examples` annotations without letting sample API payloads leave your machine.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

function infer(v) {
  if (v === null) return { type: 'null' };
  if (Array.isArray(v)) return { type: 'array', items: v[0] !== undefined ? infer(v[0]) : {} };
  if (typeof v === 'object') {
    const properties = Object.fromEntries(Object.entries(v).map(([k, val]) => [k, infer(val)]));
    return { type: 'object', required: Object.keys(v), properties };
  }
  return { type: Number.isInteger(v) ? 'integer' : typeof v };
}
console.log(JSON.stringify({ $schema: 'http://json-schema.org/draft-07/schema#', ...infer(JSON.parse(readFileSync('sample.json', 'utf8'))) }, null, 2));`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json
from genson import SchemaBuilder # pip install genson

b = SchemaBuilder()
b.add_object(json.load(open('sample.json')))
print(b.to_json(indent=2))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
)

func main() {
	b, _ := os.ReadFile("sample.json")
	var v map[string]any
	_ = json.Unmarshal(b, &v)
	fmt.Printf("Draft-07 keys required: %d\\n", len(v))
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Derive Draft-07 property map from sample.json using jq
jq '{"$schema":"http://json-schema.org/draft-07/schema#","type":"object","required":keys,"properties":with_entries(.value={type:(.value|type)})}' sample.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Strict vs Optional Required Keys',
        badge: 'Contract Boundaries',
        description:
          'Marking every key from a single sample as `required` causes false validator rejections on optional fields; toggle optional enforcement depending on API guarantees.',
        technicalDirective: 'Provide a single-click toggle controlling `required` emission.'
      },
      {
        title: 'Ajv & OpenAPI 3.0 Draft-07 Compatibility',
        badge: 'Draft-07 Spec',
        description:
          'Draft-07 remains the widest-supported baseline across Ajv, Python `jsonschema`, CI pipelines, and Swagger validators.',
        technicalDirective: 'Always include explicit `$schema` URI and accurate primitive integer vs number types.'
      }
    ],
    runtimeTelemetryHints: [
      'JSON Schema Draft URI',
      'Properties Described',
      'Required Keys Count',
      'Example Annotations Toggle'
    ]
  },

  'json-mock-generator': {
    id: 'json-mock-generator',
    layoutVariant: 'schema-synthesizer',
    terminalCommand: 'npx @faker-js/faker --help',
    specStandard: 'Synthetic Zero-PII Dataset Engine / RFC 8259',
    memoryBudget: 'O(R) pre-allocated synthetic fixture array',
    timeComplexity: 'O(R) deterministic template synthesis',
    architectureSummary:
      'Constructs realistic synthetic user, product, order, and financial transaction arrays entirely in local browser JavaScript using curated dictionaries, UUID v4 generators, and bounded numeric/ISO-date ranges—guaranteeing zero real customer PII and zero external data dependencies.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { randomUUID } from 'node:crypto';

const users = Array.from({ length: 5 }, (_, i) => ({
  id: randomUUID(),
  name: \`Engineer \${i + 1}\`,
  email: \`user\${i + 1}@example.test\`,
  active: i % 2 === 0
}));
console.log(JSON.stringify(users, null, 2));`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json, uuid

records = [
    {"id": str(uuid.uuid4()), "name": f"Developer {i}", "active": True}
    for i in range(1, 6)
]
print(json.dumps(records, indent=2))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
)

func main() {
	type User struct { ID int \`json:"id"\`; Name string \`json:"name"\` }
	var list []User
	for i := 1; i <= 5; i++ { list = append(list, User{i, fmt.Sprintf("User %d", i)}) }
	b, _ := json.MarshalIndent(list, "", "  ")
	os.Stdout.Write(b)
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Generate 5 synthetic JSON records cleanly with jq
jq -n '[range(1;6) | {id: ., email: "dev\\(.)@example.test", active: true}]'`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'GDPR / SOC2 Safe Synthetic Data Testing',
        badge: 'Zero PII Guarantee',
        description:
          'Pasting anonymized or real staging customer exports into CI fixtures leaks PII. Synthetic browser-only fixtures prevent accidental sensitive data exposure.',
        technicalDirective: 'Enforce reserved RFC 2606 `.example` / synthetic domains and generated UUIDs.'
      },
      {
        title: 'Memory Scaling for Large Test Seeds',
        badge: 'Client Memory',
        description:
          'Generating multi-thousand record fixtures uses single-pass string assembly inside V8, completing offline even in restricted corporate networks.',
        technicalDirective: 'Support configurable indent levels and record counts cleanly.'
      }
    ],
    runtimeTelemetryHints: [
      'Generated Synthetic Rows',
      'Dataset Byte Footprint',
      'RFC 2606 Reserved Safe Emails',
      '100% Local PRNG'
    ]
  },

  'json-to-zod': {
    id: 'json-to-zod',
    layoutVariant: 'ast-compiler',
    terminalCommand: 'npx tsx validate-zod.ts < payload.json',
    specStandard: 'Zod v3 Runtime Schema + z.infer<typeof>',
    memoryBudget: 'O(N) AST visitor buffer',
    timeComplexity: 'O(N) recursive schema & semantic string regex check',
    architectureSummary:
      'Compiles parsed JSON into strict `z.object()` trees locally in the browser, testing string values against semantic regex matchers (`z.string().email()`, `.url()`, `.uuid()`, `.datetime()`) and optionally emitting `export type T = z.infer<typeof schema>` with zero server uploads.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { z } from 'zod';

export const PayloadSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  createdAt: z.string().datetime(),
  active: z.boolean(),
}).strict();

export type Payload = z.infer<typeof PayloadSchema>;`
      },
      {
        language: 'python',
        label: 'Python (Pydantic v2)',
        code: `from pydantic import BaseModel, EmailStr
from datetime import datetime
from uuid import UUID

class Payload(BaseModel):
    id: UUID
    email: EmailStr
    createdAt: datetime
    active: bool`
      },
      {
        language: 'go',
        label: 'Go (Struct Tags)',
        code: `package main

type Payload struct {
	ID        string \`json:"id" validate:"required,uuid4"\`
	Email     string \`json:"email" validate:"required,email"\`
	CreatedAt string \`json:"createdAt" validate:"required,datetime"\`
	Active    bool   \`json:"active"\`
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Inspect JSON fields & format patterns prior to Zod validation
jq -r 'to_entries[] | "\\(.key): z.\\(.value | if type == "number" then "number()" elif type == "boolean" then "boolean()" else "string()" end)"' payload.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Semantic String Format Detection',
        badge: 'Email / URL / UUID / ISO Date',
        description:
          'Plain `z.string()` passes malformed emails or broken timestamps. Recognizing ISO-8601, UUID, and email patterns upgrades validation accuracy automatically.',
        technicalDirective: 'Annotate matching strings with `.email()`, `.url()`, `.uuid()`, or `.datetime()`.'
      },
      {
        title: 'Strict vs Stripping Object Modes',
        badge: 'Contract Safety',
        description:
          'By default Zod strips unrecognized keys silently. Enabling `.strict()` throws runtime errors whenever unexpected keys enter API handlers.',
        technicalDirective: 'Use `.strict()` on external webhook & tRPC mutation contracts.'
      }
    ],
    runtimeTelemetryHints: [
      'Generated z.object() Schemas',
      'Total Typed Fields',
      'Semantic String Formats Detected',
      'z.infer Type Export'
    ]
  },

  'json-to-prisma': {
    id: 'json-to-prisma',
    layoutVariant: 'ast-compiler',
    terminalCommand: 'npx prisma validate --schema=./prisma/schema.prisma',
    specStandard: 'Prisma Schema Language (PSL) v5.x',
    memoryBudget: 'O(M + F) model & scalar field buffer',
    timeComplexity: 'O(N) heuristic field + directive inference',
    architectureSummary:
      'Analyses JSON objects in your browser to synthesize `schema.prisma` models, automatically detecting `@id` primary keys, `Int`/`Float`/`DateTime`/`Boolean` scalar types, optional `?` nullables, and PostgreSQL `datasource` blocks while keeping internal database schemas confidential.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';

const obj = JSON.parse(readFileSync('record.json', 'utf8'));
const mapType = (v) => v === null ? 'String?' : typeof v === 'boolean' ? 'Boolean' : Number.isInteger(v) ? 'Int' : typeof v === 'number' ? 'Float' : 'String';
console.log(\`model Item {\\n\${Object.entries(obj).map(([k, v]) => \`  \${k} \${mapType(v)}\`).join('\\n')}\\n}\`);`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json

obj = json.load(open('record.json'))
print("model Item {")
for k, v in obj.items():
    t = "Boolean" if isinstance(v, bool) else "Int" if isinstance(v, int) else "String"
    print(f"  {k} {t}")
print("}")`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
)

func main() {
	b, _ := os.ReadFile("record.json")
	var m map[string]any
	_ = json.Unmarshal(b, &m)
	for k := range m { fmt.Println("Prisma field:", k) }
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq / Prisma CLI)',
        code: `# Inspect JSON fields with jq and format generated Prisma schema
jq 'keys' record.json && npx prisma format --schema=./prisma/schema.prisma`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: '32-Bit Int vs BigInt Precision Thresholds',
        badge: 'IEEE 754 Guard',
        description:
          'Standard Prisma `Int` overflows past 2,147,483,647. Large IDs or epoch millisecond timestamps require `BigInt` or string representation.',
        technicalDirective: 'Upgrade integers exceeding 32-bit signed bounds or suggest `BigInt`.'
      },
      {
        title: 'Null Values & Optional `?` Columns',
        badge: 'Migration Safety',
        description:
          'Null sample values must translate into nullable Prisma fields (`String?`) so `prisma migrate dev` does not reject rows with missing fields.',
        technicalDirective: 'Emit optional `?` suffix whenever `null` is encountered.'
      }
    ],
    runtimeTelemetryHints: [
      'Generated PSL Models',
      'Scalar & Relation Fields',
      '@id Primary Key Directives',
      'Datasource Header Status'
    ]
  },

  'json-to-drizzle': {
    id: 'json-to-drizzle',
    layoutVariant: 'ast-compiler',
    terminalCommand: 'npx drizzle-kit generate',
    specStandard: 'Drizzle ORM TypeScript (pgTable / mysqlTable / sqliteTable)',
    memoryBudget: 'O(F) dialect column builder buffer',
    timeComplexity: 'O(N) single-pass dialect-aware TypeScript codegen',
    architectureSummary:
      'Maps JSON payloads cleanly into dialect-specific Drizzle ORM modules (`drizzle-orm/pg-core`, `mysql-core`, or `sqlite-core`) right inside browser RAM. Automatically imports exact column helpers including `jsonb`/`json` for nested metadata, sets `.primaryKey()` on ID columns, and keeps proprietary table schemas off any remote server.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { pgTable, integer, text, boolean, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const orders = pgTable('orders', {
  id: integer('id').primaryKey().notNull(),
  customerId: text('customerId').notNull(),
  isPaid: boolean('isPaid').notNull(),
  metadata: jsonb('metadata'),
  createdAt: timestamp('createdAt').notNull(),
});`
      },
      {
        language: 'python',
        label: 'Python (SQLAlchemy)',
        code: `from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import JSON

class Base(DeclarativeBase): pass

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(primary_key=True)
    metadata_col: Mapped[dict] = mapped_column(JSON)`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package db

import "encoding/json"

type Order struct {
	ID         int64           \`db:"id" json:"id"\`
	CustomerID string          \`db:"customer_id" json:"customerId"\`
	Metadata   json.RawMessage \`db:"metadata" json:"metadata"\`
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq / drizzle-kit)',
        code: `# Inspect JSON column keys via jq then run Drizzle Kit migrations
jq -r 'to_entries[] | "\\(.key): \\(.value | type)"' payload.json && npx drizzle-kit push`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'PostgreSQL `jsonb` vs MySQL `json` vs SQLite Mode',
        badge: 'Nested Object Mapping',
        description:
          'Mixing column builders from `pg-core`, `mysql-core`, and `sqlite-core` fails TypeScript compilation. Nested payloads map natively to `jsonb`, `json`, or `text(..., { mode: \'json\' })`.',
        technicalDirective: 'Synchronize imports strictly with the active SQL dialect toggle.'
      },
      {
        title: 'Primary Key & Auto-ID Scaffolding',
        badge: 'Schema Readiness',
        description:
          'ORM tables without primary keys fail migrations. When payloads lack `id` or `_id`, an optional primary key column guarantees valid DDL generation.',
        technicalDirective: 'Automatically attach `.primaryKey()` to detected identifier keys.'
      }
    ],
    runtimeTelemetryHints: [
      'Selected Dialect (PG/MySQL/SQLite)',
      'Typed Drizzle Columns',
      'JSONB / Nested Column Mapping',
      'Core Package Imports'
    ]
  },

  'json-to-graphql': {
    id: 'json-to-graphql',
    layoutVariant: 'schema-synthesizer',
    terminalCommand: 'npx graphql-codegen --check',
    specStandard: 'GraphQL October 2021 Spec (SDL)',
    memoryBudget: 'O(T + F) SDL type & input buffer',
    timeComplexity: 'O(N) nested type extraction & SDL emission',
    architectureSummary:
      'Compiles parsed JSON structures directly into spec-compliant GraphQL SDL definitions (`type`, optional `input`, `Query`, and `Mutation` blocks) inside client memory. Maps identifiers to `ID`, integers to `Int`, floats to `Float`, and generates nested composite types cleanly with zero backend exposure.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { buildSchema } from 'graphql';

const sdl = \`type User { id: ID! name: String! active: Boolean! }\`;
const schema = buildSchema(sdl);
console.log('Verified SDL types:', Object.keys(schema.getTypeMap()));`
      },
      {
        language: 'python',
        label: 'Python (Strawberry)',
        code: `import strawberry

@strawberry.type
class User:
    id: strawberry.ID
    name: str
    active: bool`
      },
      {
        language: 'go',
        label: 'Go (gqlgen)',
        code: `package model

type User struct {
	ID     string \`json:"id"\`
	Name   string \`json:"name"\`
	Active bool   \`json:"active"\`
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Extract GraphQL scalar field candidates from JSON via jq
jq -r 'to_entries[] | "  \\(.key): \\(.value | if type == "number" then "Float" elif type == "boolean" then "Boolean" else "String" end)"' payload.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Signed 32-Bit Int Scalar Overflow',
        badge: 'GraphQL Spec Constraint',
        description:
          'GraphQL `Int` supports only 32-bit signed integers. UNIX millisecond timestamps and snowflake IDs require `ID` or `String`/`Float` scalars.',
        technicalDirective: 'Automatically classify `id` / `_id` properties as GraphQL `ID` scalars.'
      },
      {
        title: 'Separate Input Types for Mutations',
        badge: 'SDL Requirement',
        description:
          'GraphQL strictly separates output `type` objects from mutation argument `input` types.',
        technicalDirective: 'Generate matching `Input` definitions whenever mutation boilerplate is enabled.'
      }
    ],
    runtimeTelemetryHints: [
      'Generated Object & Input Types',
      'Scalar Field Count',
      'Non-Null (!) Enforcement',
      'Query / Mutation Resolvers'
    ]
  },

  jsonpath: {
    id: 'jsonpath',
    layoutVariant: 'stream-debugger',
    terminalCommand: "jq '.items[] | select(.price < 10)' payload.json",
    specStandard: 'IETF RFC 9535 JSONPath Expression Engine',
    memoryBudget: 'O(M) matched node references',
    timeComplexity: 'O(N) AST filter traversal per expression update',
    architectureSummary:
      'Evaluates JSONPath selectors (`$`, wildcards `*`, recursive descent `..`, array slices `[start:end]`, and comparison filters `[?(@.price < 10)]`) synchronously inside your browser memory without uploading proprietary datasets or exposing query filter predicates to external analytics logs.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { JSONPath } from 'jsonpath-plus'; // npm i jsonpath-plus
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('payload.json', 'utf8'));
const matches = JSONPath({ path: '$.items[?(@.price < 10)]', json: data });
console.log(matches);`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json
from jsonpath_ng.ext import parse # pip install jsonpath-ng

data = json.load(open('payload.json'))
matches = [m.value for m in parse('$.items[?price < 10]').find(data)]
print(json.dumps(matches, indent=2))`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"fmt"
	"github.com/tidwall/gjson"
	"os"
)

func main() {
	b, _ := os.ReadFile("payload.json")
	res := gjson.GetBytes(b, "items.#(price<10)#.name")
	fmt.Println(res.String())
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Filter array items and extract field values directly in jq
jq '[.items[] | select(.price < 10) | .name]' payload.json`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Recursive Descent (`..`) Complexity on Deep Trees',
        badge: 'Traversal Bounds',
        description:
          'Global wildcard scans (`$..id`) walk every descendant node across objects and arrays cleanly in linear time.',
        technicalDirective: 'Anchor queries at specific top-level keys (e.g. `$.users..email`) for mega-payloads.'
      },
      {
        title: 'Bracket Notation for Dashed / Spaced Keys',
        badge: 'Selector Syntax',
        description:
          'Dot notation fails on keys containing hyphens (`content-type`). Bracket selectors (`$[\'content-type\']`) prevent evaluation failures.',
        technicalDirective: 'Use single-quoted bracket selectors whenever keys contain non-word chars.'
      }
    ],
    runtimeTelemetryHints: [
      'Matched Result Count',
      'Evaluated Query Path',
      'Source AST Node Count',
      'Sub-Millisecond Re-Evaluation'
    ]
  },

  viewer: {
    id: 'viewer',
    layoutVariant: 'stream-debugger',
    terminalCommand: 'jq -C . payload.json | less -R',
    specStandard: 'RFC 8259 / Interactive DOM Tree Visualizer',
    memoryBudget: 'O(N) lazily expanded tree hierarchy',
    timeComplexity: 'O(N) tree build + O(1) toggle expand/collapse',
    architectureSummary:
      'Constructs an interactive, collapsible node hierarchy directly inside your browser DOM, annotating every leaf and branch with explicit type badges (`string`, `number`, `boolean`, `null`, `array`, `object`) and child cardinality counts. Ancestor-preserving live search dims non-matches locally with zero telemetry.',
    executionSnippets: [
      {
        language: 'node',
        label: 'Node.js',
        code: `import { readFileSync } from 'node:fs';
import { inspect } from 'node:util';

const data = JSON.parse(readFileSync('payload.json', 'utf8'));
console.log(inspect(data, { depth: null, colors: true }));`
      },
      {
        language: 'python',
        label: 'Python',
        code: `import json, pprint

data = json.load(open('payload.json', 'r', encoding='utf-8'))
pprint.pprint(data, depth=4, sort_dicts=False)`
      },
      {
        language: 'go',
        label: 'Go',
        code: `package main

import (
	"encoding/json"
	"fmt"
	"os"
)

func main() {
	b, _ := os.ReadFile("payload.json")
	var v any
	_ = json.Unmarshal(b, &v)
	pretty, _ := json.MarshalIndent(v, "", "  ")
	fmt.Println(string(pretty))
}`
      },
      {
        language: 'bash',
        label: 'Bash (jq)',
        code: `# Interactive colorized tree browsing in your terminal with jq + less
jq -C . payload.json | less -R`
      }
    ],
    edgeCaseAnalysis: [
      {
        title: 'Collapsed Ancestor Search Visibility',
        badge: 'Search UX',
        description:
          'Standard browser `Ctrl+F` skips collapsed nodes. Tree-aware filtering checks every branch in memory and surfaces matching ancestors.',
        technicalDirective: 'Automatically reveal matching paths without discarding hierarchy context.'
      },
      {
        title: 'Stringified Numbers & Hidden Null Types',
        badge: 'Type Badges',
        description:
          'Distinct color-coded type badges immediately expose silent type bugs like `"42"` vs `42` or `null` vs `""`.',
        technicalDirective: 'Display explicit primitive type labels adjacent to every leaf node.'
      }
    ],
    runtimeTelemetryHints: [
      'Total Keys & Tree Nodes',
      'Root Container Shape',
      'Collapse / Expand All State',
      'Zero Server Upload'
    ]
  }
};

export function getToolRegistry(toolId: string): ToolRegistryEntry {
  const normalized = SLUG_TO_ID[toolId] || toolId;
  return TOOLS_REGISTRY[normalized] || TOOLS_REGISTRY.formatter;
}

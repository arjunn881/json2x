export interface EdgeCasePreset {
  label: string;
  title?: string;
  payload: string;
  payloadB?: string;
}

export interface PipelineTarget {
  id: string;
  label: string;
  href: string;
  source: 'input' | 'output' | 'auto';
}

export const TOOL_PRESETS: Record<string, EdgeCasePreset[]> = {
  validator: [
    {
      label: 'Trailing Comma Error',
      title: 'Tests RFC 8259 §4 prohibition of trailing commas in objects and arrays',
      payload: '{\n  "service": "auth-gateway",\n  "timeoutMs": 3500,\n  "retries": 3,\n}'
    },
    {
      label: 'Unescaped Control Chars',
      title: 'Tests RFC 8259 §7 literal newline / tab inside a quoted string',
      payload: '{\n  "event": "login_attempt",\n  "trace": "line1\nline2\tindented",\n  "ok": false\n}'
    },
    {
      label: 'Valid RFC 8259 Payload',
      title: 'Complex valid JSON using nested objects, arrays, escapes, and scientific numbers',
      payload: JSON.stringify(
        {
          id: 'evt_948102',
          service: 'billing-worker',
          version: 2,
          latencyMs: 1.45e-2,
          healthy: true,
          tags: ['prod', 'us-east-1', 'tls-1.3'],
          limits: { maxConnections: 512, retryBackoff: null },
          note: 'Escaped quotes "RFC 8259" & unicode \u2713'
        },
        null,
        2
      )
    }
  ],
  'json-to-csv': [
    {
      label: 'Deeply Nested Objects',
      title: 'Multi-level customer.address.geo flattening into dot-notation CSV headers',
      payload: JSON.stringify(
        [
          {
            orderId: 'ORD-101',
            total: 149.5,
            customer: { name: 'Ada Lovelace', address: { city: 'London', geo: { lat: 51.5072, lng: -0.1276 } } }
          },
          {
            orderId: 'ORD-102',
            total: 89.0,
            customer: { name: 'Grace Hopper', address: { city: 'New York', geo: { lat: 40.7128, lng: -74.006 } } }
          }
        ],
        null,
        2
      )
    },
    {
      label: 'Mixed-Type Arrays',
      title: 'Products combining primitive arrays, nested metadata, booleans, and decimals',
      payload: JSON.stringify(
        [
          { sku: 'PRD-1', price: 29.99, inStock: true, tags: ['edge', 'wasm'], dims: { w: 10, h: 4 } },
          { sku: 'PRD-2', price: 45, inStock: false, tags: ['cli', 'worker', 'zero-copy'], dims: { w: 14, h: 6 } }
        ],
        null,
        2
      )
    },
    {
      label: 'Null & Missing Keys',
      title: 'Heterogeneous rows testing union column alignment across sparse records',
      payload: JSON.stringify(
        [
          { id: 1, email: 'alice@example.com', phone: '+1-555-0100', role: 'admin' },
          { id: 2, email: 'bob@example.com', role: null, notes: 'Invited via SSO' },
          { id: 3, email: 'chen@example.com', phone: null, department: 'Platform' }
        ],
        null,
        2
      )
    }
  ],
  'json-to-drizzle': [
    {
      label: 'E-Commerce Order Schema',
      title: 'Orders table with id, customerId, totalCents, status, createdAt',
      payload: JSON.stringify(
        {
          id: 10492,
          orderNumber: 'ORD-2026-881',
          customerId: 'cus_9f8a7b6c',
          totalCents: 12900,
          currency: 'USD',
          isPaid: true,
          createdAt: '2026-12-01T10:15:30Z'
        },
        null,
        2
      )
    },
    {
      label: 'Multi-Tenant Auth Users',
      title: 'SaaS tenant user model with optional timestamps and RBAC fields',
      payload: JSON.stringify(
        {
          id: 'usr_01928374',
          tenantId: 'org_acme_corp',
          email: 'principal@acme.dev',
          role: 'owner',
          emailVerified: true,
          lastLoginAt: '2026-12-07T08:40:00Z',
          deletedAt: null
        },
        null,
        2
      )
    },
    {
      label: 'JSONB Metadata Column',
      title: 'Webhook audit log combining scalar indexes with nested JSONB payload data',
      payload: JSON.stringify(
        {
          id: 501,
          eventType: 'invoice.payment_succeeded',
          provider: 'stripe',
          processed: true,
          metadata: { retryCount: 0, region: 'iad', headers: { 'x-trace': 'ab12cd' } },
          payload: { invoiceId: 'in_1Px92', amountPaid: 4900, items: ['pro-seat'] },
          receivedAt: '2026-12-07T11:20:00Z'
        },
        null,
        2
      )
    }
  ],
  diff: [
    {
      label: 'API v1 vs v2 Breaking Change',
      title: 'Compare response contracts with renamed field, removed key, and new nested field',
      payload: JSON.stringify(
        {
          version: '1.0',
          status: 'ok',
          user: { id: 42, fullName: 'Ada Lovelace', legacyRole: 'admin' },
          rateLimit: 100
        },
        null,
        2
      ),
      payloadB: JSON.stringify(
        {
          version: '2.0',
          status: 'ok',
          user: { id: 42, name: 'Ada Lovelace', roles: ['admin', 'owner'] },
          rateLimit: 250,
          deprecatedAt: null
        },
        null,
        2
      )
    },
    {
      label: 'Reordered Keys (Semantically Equal)',
      title: 'Demonstrates structural diff ignoring formatting and property key order',
      payload: JSON.stringify(
        {
          id: 1,
          active: true,
          user: { name: 'Grace', email: 'grace@example.com' },
          scopes: ['read', 'write']
        },
        null,
        2
      ),
      payloadB: JSON.stringify(
        {
          scopes: ['read', 'write'],
          user: { email: 'grace@example.com', name: 'Grace' },
          active: true,
          id: 1
        },
        null,
        2
      )
    },
    {
      label: 'Type Mismatch',
      title: 'Pinpoint subtle string-vs-number and boolean coercion regressions in JSON payloads',
      payload: JSON.stringify(
        { port: 8080, enabled: true, retries: 3, tags: null },
        null,
        2
      ),
      payloadB: JSON.stringify(
        { port: '8080', enabled: 'true', retries: 3.0, tags: ['edge'] },
        null,
        2
      )
    }
  ],
  formatter: [
    {
      label: 'Minified Webhook',
      payload: '{"event":"checkout.completed","id":"evt_991","data":{"customer":{"id":"cus_12","email":"dev@json2x.com","plan":"pro"},"amount":4900,"currency":"usd","items":[{"sku":"api-1","qty":2}]}}'
    },
    {
      label: 'Unsorted Nested Config',
      payload: '{"zTimeout":5000,"apiVersion":"v2","features":{"cache":true,"auth":{"jwt":true,"alg":"EdDSA"}},"aService":"edge-router"}'
    },
    {
      label: 'Escaped Unicode & Strings',
      payload: '{"query":"SELECT * FROM \\"users\\" WHERE ok = 1","symbol":"\\u2713 UTF-8 OK","paths":["C:\\\\logs\\\\app.json","/var/log/api.json"]}'
    }
  ],
  minifier: [
    {
      label: 'Verbose REST Response',
      payload: JSON.stringify({ status: 200, meta: { requestId: 'req_441a', tookMs: 12 }, results: [{ id: 1, title: 'Edge Cache Config', ttl: 3600 }, { id: 2, title: 'Worker Pipeline', ttl: 7200 }] }, null, 4)
    },
    {
      label: 'Intentional Spaces in Strings',
      payload: '{\n  "greeting": "Keep   these    spaces",\n  "sql": "SELECT  a,  b  FROM  metrics",\n  "compactNumbers": [ 1, 2, 3 ]\n}'
    },
    {
      label: 'OpenAPI Component',
      payload: JSON.stringify({ components: { schemas: { HealthCheck: { type: 'object', required: ['ok'], properties: { ok: { type: 'boolean' }, uptime: { type: 'number' } } } } } }, null, 2)
    }
  ],
  'csv-to-json': [
    {
      label: 'RFC 4180 Quoted Commas',
      payload: 'id,company,revenue,verified,notes\n1,"Acme, Inc.",125000,true,"Q4, EU expansion"\n2,"Beta ""Cloud"" Ltd",84200.5,false,"Onboarded \\"fast\\""'
    },
    {
      label: 'European Semicolon CSV',
      payload: 'sku;name;price;in_stock;archived_at\nPRD-10;Edge Router;249;true;\nPRD-11;Worker Kit;99.95;false;null'
    },
    {
      label: 'Tab-Delimited TSV',
      payload: 'user_id\temail\trole\tis_active\n101\tada@json2x.com\tadmin\ttrue\n102\tlinus@json2x.com\tmaintainer\ttrue'
    }
  ],
  'json-to-yaml': [
    {
      label: 'Kubernetes Deployment',
      payload: JSON.stringify({ apiVersion: 'apps/v1', kind: 'Deployment', metadata: { name: 'json2x-edge', labels: { app: 'web' } }, spec: { replicas: 3, template: { spec: { containers: [{ name: 'astro', image: 'nginx:alpine', ports: [{ containerPort: 80 }] }] } } } }, null, 2)
    },
    {
      label: 'Norway Country Code Edge Case',
      payload: JSON.stringify({ country: 'NO', featureFlag: 'yes', environment: 'on', port: 443 }, null, 2)
    },
    {
      label: 'GitHub Actions Matrix',
      payload: JSON.stringify({ name: 'CI', on: ['push'], jobs: { test: { 'runs-on': 'ubuntu-latest', strategy: { matrix: { node: [20, 22] } } } } }, null, 2)
    }
  ],
  'json-to-xml': [
    {
      label: 'Root Array (Needs Envelope)',
      payload: JSON.stringify([{ id: 1, status: 'shipped' }, { id: 2, status: 'pending' }], null, 2)
    },
    {
      label: 'XML Reserved Entities (& < >)',
      payload: JSON.stringify({ query: 'price < 100 & active > 0', template: '<badge type="pro">Pro</badge>', quote: 'O\'Reilly "JSON"' }, null, 2)
    },
    {
      label: 'SOAP / Enterprise Order',
      payload: JSON.stringify({ Envelope: { Header: { requestId: 'req_991' }, Body: { orderId: 'ORD-77', total: 199.99, items: ['A1', 'B2'] } } }, null, 2)
    }
  ],
  'json-to-toml': [
    {
      label: 'Rust Cargo.toml',
      payload: JSON.stringify({ package: { name: 'json-edge-cli', version: '1.2.0', edition: '2021' }, dependencies: { serde: { version: '1.0', features: ['derive'] }, tokio: '1.40' } }, null, 2)
    },
    {
      label: 'Python pyproject.toml',
      payload: JSON.stringify({ project: { name: 'fast-parser', version: '0.4.1', 'requires-python': '>=3.11' }, tool: { ruff: { 'line-length': 100 } } }, null, 2)
    },
    {
      label: 'Cloudflare wrangler.toml',
      payload: JSON.stringify({ name: 'json2x-worker', compatibility_date: '2026-12-01', vars: { ENVIRONMENT: 'production', LOG_LEVEL: 'info' } }, null, 2)
    }
  ],
  'json-to-sql': [
    {
      label: 'SQL Apostrophe Escaping',
      payload: JSON.stringify([{ id: 1, title: "Developer's Handbook", author: "O'Connor", published: true, price: 39.95, created_at: '2026-10-01T09:00:00Z' }], null, 2)
    },
    {
      label: 'Mixed Sparse Keys',
      payload: JSON.stringify([{ id: 1, email: 'a@test.dev', plan: 'pro' }, { id: 2, email: 'b@test.dev', trial_ends: '2026-12-31' }], null, 2)
    },
    {
      label: 'Telemetry Event Log',
      payload: JSON.stringify([{ event_id: 1001, path: '/tools/json-to-sql', status_code: 200, cached: true, duration_ms: 4.2 }], null, 2)
    }
  ],
  'json-converter': [
    {
      label: 'Full-Stack API Entity',
      payload: JSON.stringify({ id: 'usr_901', email: 'arch@json2x.com', plan: 'enterprise', quota: 50000, verified: true, createdAt: '2026-11-15T14:30:00Z', metadata: { region: 'eu-central' } }, null, 2)
    },
    {
      label: 'Checkout Cart Payload',
      payload: JSON.stringify({ cartId: 'crt_88', total: 149.98, currency: 'USD', items: [{ sku: 'PRO', qty: 1, price: 99.99 }, { sku: 'ADDON', qty: 1, price: 49.99 }] }, null, 2)
    },
    {
      label: 'Nullable Webhook',
      payload: JSON.stringify({ eventId: 'evt_55', deliveredAt: null, attempts: 1, endpoint: 'https://api.example.com/webhooks' }, null, 2)
    }
  ],
  'json-to-ts': [
    {
      label: 'Mixed Arrays & Optionals',
      payload: JSON.stringify([{ id: 1, name: 'Core API', tags: ['v2', 200], meta: { owner: 'platform' } }, { id: 2, name: 'Worker API', deprecated: false }], null, 2)
    },
    {
      label: 'Reserved JS Keyword Keys',
      payload: JSON.stringify({ 'content-type': 'application/json', default: true, class: 'utility', '1st-party': true }, null, 2)
    },
    {
      label: 'Nested SaaS Subscription',
      payload: JSON.stringify({ subscriptionId: 'sub_99', status: 'active', billing: { interval: 'month', amount: 2900 }, limits: { seats: 10, sso: true } }, null, 2)
    }
  ],
  'json-to-code': [
    {
      label: 'Golang Struct & Tags',
      payload: JSON.stringify({ service_name: 'auth-proxy', port_num: 8080, tls_enabled: true, allowed_origins: ['https://json2x.com'], metrics: { error_rate: 0.012 } }, null, 2)
    },
    {
      label: 'Rust Serde Optional Fields',
      payload: JSON.stringify({ request_id: '550e8400-e29b-41d4-a716-446655440000', user_id: 42, nickname: null, scopes: ['admin', 'deploy'] }, null, 2)
    },
    {
      label: 'Python Pydantic Model',
      payload: JSON.stringify({ model_id: 'gpt-eval-1', temperature: 0.2, stream: false, messages: [{ role: 'user', content: 'Validate schema' }] }, null, 2)
    }
  ],
  schema: [
    {
      label: 'Draft-07 Format Inference',
      payload: JSON.stringify({ id: '550e8400-e29b-41d4-a716-446655440000', email: 'dev@json2x.com', homepage: 'https://json2x.com', createdAt: '2026-12-07T12:00:00Z', seats: 5 }, null, 2)
    },
    {
      label: 'Nested Objects & Arrays',
      payload: JSON.stringify({ organization: { name: 'JSON2X', verified: true }, repositories: [{ name: 'json2x', stars: 420, license: 'MIT' }] }, null, 2)
    },
    {
      label: 'Nullable Union Fields',
      payload: JSON.stringify({ token: 'tok_live', expiresAt: null, retryLimit: 3, metadata: { source: 'cli' } }, null, 2)
    }
  ],
  'json-to-zod': [
    {
      label: 'Strict Semantic Validators',
      payload: JSON.stringify({ userId: '550e8400-e29b-41d4-a716-446655440000', email: 'engineer@json2x.com', webhookUrl: 'https://json2x.com/hook', createdAt: '2026-12-07T09:30:00.000Z', isAdmin: false }, null, 2)
    },
    {
      label: 'Nullable & Nested Objects',
      payload: JSON.stringify({ profile: { displayName: 'Ada', bio: null }, preferences: { theme: 'dark', notifications: ['email', 'push'] } }, null, 2)
    },
    {
      label: 'tRPC API Mutation Input',
      payload: JSON.stringify({ projectId: 'prj_921', title: 'Add Schema Checks', priority: 1, reviewers: ['alice@team.dev'], draft: false }, null, 2)
    }
  ],
  'json-to-prisma': [
    {
      label: 'PostgreSQL Relational Model',
      payload: JSON.stringify({ id: 1, email: 'user@example.com', fullName: 'Ada Lovelace', balance: 49.99, isActive: true, createdAt: '2026-11-01T00:00:00Z', updatedAt: '2026-12-07T00:00:00Z' }, null, 2)
    },
    {
      label: 'MongoDB Document Model',
      payload: JSON.stringify({ _id: '65f1a9b8e1c2a001', workspaceSlug: 'acme-cloud', seats: 25, settings: { sso: true }, bio: null }, null, 2)
    },
    {
      label: '64-Bit Telemetry Event',
      payload: JSON.stringify({ id: 9007199254740993, eventType: 'page_view', latencyMs: 14.5, path: '/tools/json-to-drizzle' }, null, 2)
    }
  ],
  'json-to-graphql': [
    {
      label: 'User & Orders Query',
      payload: JSON.stringify({ id: 'usr_101', name: 'Ada Lovelace', age: 31, rating: 4.95, verified: true, orders: [{ id: 'ord_1', amount: 120.5 }] }, null, 2)
    },
    {
      label: 'Nullable Fields Matrix',
      payload: JSON.stringify({ id: 'post_44', title: 'Technical SEO Guide', subtitle: null, views: 8420, tags: ['seo', 'astro'] }, null, 2)
    },
    {
      label: 'Paginated Catalog',
      payload: JSON.stringify({ totalCount: 21, hasNextPage: false, items: [{ id: 'tool_1', slug: 'json-formatter', category: 'format' }] }, null, 2)
    }
  ],
  jsonpath: [
    {
      label: 'Filter Items by Price (< 20)',
      payload: JSON.stringify({ store: { items: [{ id: 1, name: 'Validator CLI', price: 0, inStock: true }, { id: 2, name: 'Enterprise SLA', price: 49, inStock: true }, { id: 3, name: 'Type Gen', price: 15, inStock: false }] } }, null, 2)
    },
    {
      label: 'Recursive Descent ($..email)',
      payload: JSON.stringify({ org: { admin: { email: 'admin@json2x.com' }, teams: [{ lead: { email: 'lead1@json2x.com' } }, { lead: { email: 'lead2@json2x.com' } }] } }, null, 2)
    },
    {
      label: 'Array Slice ([0:2])',
      payload: JSON.stringify({ releases: [{ tag: 'v3.2.0', date: '2026-12-07' }, { tag: 'v3.1.0', date: '2026-10-12' }, { tag: 'v3.0.0', date: '2026-08-20' }] }, null, 2)
    }
  ],
  viewer: [
    {
      label: 'Deep 5-Tier Payload',
      payload: JSON.stringify({ region: 'global', cluster: { nodeGroup: { primary: { router: { activeConnections: 1280, healthy: true, tags: ['edge', 'http3'] } } } } }, null, 2)
    },
    {
      label: 'String vs Number Badges',
      payload: JSON.stringify({ zipCodeString: '00501', portNumber: 443, stringBool: 'true', realBool: true, emptyObj: {}, emptyArr: [], missingVal: null }, null, 2)
    },
    {
      label: 'API Error Envelope',
      payload: JSON.stringify({ ok: false, error: { code: 'VALIDATION_FAILED', issues: [{ path: ['body', 'email'], message: 'Invalid email address' }] }, meta: { traceId: 'tr_991a' } }, null, 2)
    }
  ]
};

export const NEXT_STEP_PIPELINES: Record<string, PipelineTarget[]> = {
  formatter: [
    { id: 'minifier', label: 'Minify', href: '/tools/json-minifier', source: 'auto' },
    { id: 'validator', label: 'Validate RFC 8259', href: '/tools/json-validator', source: 'auto' },
    { id: 'json-to-csv', label: 'Convert to CSV', href: '/tools/json-to-csv', source: 'auto' },
    { id: 'json-to-drizzle', label: 'Generate Drizzle Schema', href: '/tools/json-to-drizzle', source: 'auto' },
    { id: 'json-to-zod', label: 'Generate Zod Schema', href: '/tools/json-to-zod', source: 'auto' },
    { id: 'json-to-ts', label: 'TypeScript Types', href: '/tools/typescript-generator', source: 'auto' }
  ],
  validator: [
    { id: 'formatter', label: 'Format & Beautify', href: '/tools/json-formatter', source: 'input' },
    { id: 'minifier', label: 'Minify', href: '/tools/json-minifier', source: 'input' },
    { id: 'json-to-drizzle', label: 'Generate Drizzle Schema', href: '/tools/json-to-drizzle', source: 'input' },
    { id: 'json-to-zod', label: 'Generate Zod Schema', href: '/tools/json-to-zod', source: 'input' },
    { id: 'schema', label: 'Draft-07 JSON Schema', href: '/tools/json-schema-generator', source: 'input' }
  ],
  minifier: [
    { id: 'formatter', label: 'Prettify / Format', href: '/tools/json-formatter', source: 'auto' },
    { id: 'validator', label: 'Validate RFC 8259', href: '/tools/json-validator', source: 'auto' },
    { id: 'json-to-csv', label: 'Convert to CSV', href: '/tools/json-to-csv', source: 'input' },
    { id: 'json-to-yaml', label: 'Convert to YAML', href: '/tools/json-to-yaml', source: 'input' }
  ],
  diff: [
    { id: 'formatter', label: 'Format Payload A', href: '/tools/json-formatter', source: 'input' },
    { id: 'validator', label: 'Validate Syntax', href: '/tools/json-validator', source: 'input' },
    { id: 'json-to-zod', label: 'Generate Zod Contract', href: '/tools/json-to-zod', source: 'input' },
    { id: 'schema', label: 'Infer JSON Schema', href: '/tools/json-schema-generator', source: 'input' }
  ],
  'json-to-csv': [
    { id: 'json-to-sql', label: 'Generate SQL Table', href: '/tools/json-to-sql', source: 'input' },
    { id: 'json-to-drizzle', label: 'Generate Drizzle Schema', href: '/tools/json-to-drizzle', source: 'input' },
    { id: 'formatter', label: 'Format Source JSON', href: '/tools/json-formatter', source: 'input' },
    { id: 'validator', label: 'Validate Source JSON', href: '/tools/json-validator', source: 'input' }
  ],
  'csv-to-json': [
    { id: 'formatter', label: 'Format JSON Output', href: '/tools/json-formatter', source: 'output' },
    { id: 'json-to-drizzle', label: 'Generate Drizzle Schema', href: '/tools/json-to-drizzle', source: 'output' },
    { id: 'json-to-zod', label: 'Generate Zod Schema', href: '/tools/json-to-zod', source: 'output' },
    { id: 'json-to-sql', label: 'Generate SQL Inserts', href: '/tools/json-to-sql', source: 'output' }
  ],
  'json-to-drizzle': [
    { id: 'json-to-zod', label: 'Export to Zod Schema', href: '/tools/json-to-zod', source: 'input' },
    { id: 'json-to-prisma', label: 'Convert to Prisma Schema', href: '/tools/json-to-prisma', source: 'input' },
    { id: 'json-to-sql', label: 'Generate SQL DDL', href: '/tools/json-to-sql', source: 'input' },
    { id: 'json-to-ts', label: 'Generate TypeScript', href: '/tools/typescript-generator', source: 'input' }
  ],
  'json-to-zod': [
    { id: 'json-to-drizzle', label: 'Generate Drizzle Schema', href: '/tools/json-to-drizzle', source: 'input' },
    { id: 'json-to-ts', label: 'Generate TS Interfaces', href: '/tools/typescript-generator', source: 'input' },
    { id: 'schema', label: 'JSON Schema Draft-07', href: '/tools/json-schema-generator', source: 'input' },
    { id: 'validator', label: 'Validate JSON Input', href: '/tools/json-validator', source: 'input' }
  ],
  schema: [
    { id: 'json-to-zod', label: 'Generate Zod Schema', href: '/tools/json-to-zod', source: 'input' },
    { id: 'json-to-ts', label: 'TypeScript Interfaces', href: '/tools/typescript-generator', source: 'input' },
    { id: 'json-to-drizzle', label: 'Generate Drizzle Schema', href: '/tools/json-to-drizzle', source: 'input' },
    { id: 'validator', label: 'Validate Sample JSON', href: '/tools/json-validator', source: 'input' }
  ]
};

export function getNextStepsForTool(toolId: string): PipelineTarget[] {
  if (NEXT_STEP_PIPELINES[toolId]) return NEXT_STEP_PIPELINES[toolId];
  return [
    { id: 'formatter', label: 'Format JSON', href: '/tools/json-formatter', source: 'auto' },
    { id: 'validator', label: 'Validate RFC 8259', href: '/tools/json-validator', source: 'auto' },
    { id: 'json-to-drizzle', label: 'Generate Drizzle Schema', href: '/tools/json-to-drizzle', source: 'auto' },
    { id: 'json-to-zod', label: 'Generate Zod Schema', href: '/tools/json-to-zod', source: 'auto' },
    { id: 'json-to-csv', label: 'Convert to CSV', href: '/tools/json-to-csv', source: 'auto' }
  ].filter((p) => p.id !== toolId);
}

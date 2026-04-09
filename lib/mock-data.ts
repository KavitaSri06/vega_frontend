export interface VulnReport {
  id: string;
  type: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  chain: string[];
  narrative: string;
  fp_score: number;
  evidence: string;
}

export interface Endpoint {
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  path: string;
  status: number;
  params: string[];
}

export const mockVulns: VulnReport[] = [
  {
    id: "VULN-001",
    type: "SQL Injection",
    severity: "CRITICAL",
    chain: ["GET /api/v1/users/search", "200 OK", "Database dump via union select"],
    narrative: "An unauthenticated user can append arbitrary SQL queries to the 'q' parameter which directly interacts with the backend PostgreSQL instance, resulting in a full database exfiltration pathway.",
    fp_score: 0.02,
    evidence: "Extracted 43 valid user hashes from table public.users where id=1: admin:$2a$12... \n\nPayload: ?q=1' UNION SELECT username, password FROM users--",
  },
  {
    id: "VULN-002",
    type: "Insecure Direct Object Reference (IDOR)",
    severity: "HIGH",
    chain: ["GET /api/v1/invoices/:id", "200 OK", "PII exposed for non-owned invoice"],
    narrative: "Invoice retrieval endpoint lacks ownership validation. By sequentially iterating the 'id' parameter, a standard user can access billing information for other organizations.",
    fp_score: 0.15,
    evidence: "Logged in as tenant_B. Requested GET /api/v1/invoices/1042 (belongs to tenant_A). Server returned 200 OK with contents containing tenant_A billing address and payment history.",
  },
  {
    id: "VULN-003",
    type: "Cross-Site Scripting (Reflected)",
    severity: "MEDIUM",
    chain: ["GET /search", "200 OK", "Reflected XSS in search query"],
    narrative: "The search page reflects the 'query' URL parameter directly into the DOM without proper sanitization, allowing execution of arbitrary JavaScript in the context of the victim's session.",
    fp_score: 0.08,
    evidence: "URL: /search?query=<script>alert('VEGA')</script>\n\nResponse snippet: <div class='results'>Showing results for: <script>alert('VEGA')</script></div>",
  }
];

export const mockEndpoints: Endpoint[] = [
  { method: "GET", path: "/api/v1/health", status: 200, params: [] },
  { method: "POST", path: "/api/v1/auth/login", status: 200, params: ["email", "password"] },
  { method: "GET", path: "/api/v1/users/search", status: 200, params: ["q", "limit", "offset"] },
  { method: "POST", path: "/api/v1/users", status: 201, params: ["email", "username", "role"] },
  { method: "GET", path: "/api/v1/invoices/:id", status: 200, params: ["include_receipts"] },
  { method: "DELETE", path: "/api/v1/invoices/:id", status: 403, params: [] },
  { method: "PUT", path: "/api/v1/settings/profile", status: 200, params: ["avatar_url", "bio"] },
  { method: "GET", path: "/graphql", status: 400, params: ["query", "variables"] },
  { method: "POST", path: "/graphql", status: 200, params: ["query", "variables", "operationName"] },
  { method: "GET", path: "/admin/config.json", status: 401, params: [] },
];

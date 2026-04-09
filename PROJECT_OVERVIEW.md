# 🔍 VEGA AI - Security Scanner Frontend Overview

## Project Type
Next.js 16 (Canary) + React 19 - Cybersecurity vulnerability scanning UI with AI-powered agent orchestrationa

---

## Current Pages & Features

| Page | Path | Purpose |
|------|------|---------|
| **Home/Marketing** | `/` | Landing page showcasing VEGA's 6-phase attack methodology & features |
| **Scan Dashboard** | `/scan` | Main scanning interface - real-time vulnerability discovery UI |
| **Report** | `/report` | Post-scan detailed findings with severity breakdown & recommendations |
| **Endpoints** | `/endpoints` | List of discovered API endpoints during scan |
| **Vulnerabilities** | `/vulns` | Detailed vulnerability inventory |

---

## Data Models (Defined in `lib/mock-data.ts`)

### VulnReport
```typescript
{
  id: string                // VULN-001
  type: string              // "SQL Injection", "IDOR", "XSS"
  severity: enum            // CRITICAL | HIGH | MEDIUM | LOW
  chain: string[]           // Attack execution path
  narrative: string         // Plain-English vulnerability story
  fp_score: number          // False positive confidence (0-1)
  evidence: string          // Actual PoC payload & response
}
```

### Endpoint
```typescript
{
  method: enum              // GET | POST | PUT | DELETE | PATCH
  path: string              // "/api/v1/users/search"
  status: number            // 200, 401, 403, etc
  params: string[]          // ["q", "limit", "offset"]
}
```

---

## Frontend Features Currently Implemented

### ✅ Home Page
- 6-phase attack flow explanation (AUTH → CRAWL → HYPOTHESIS → ATTACK → ANALYZE → REPORT)
- Feature highlights
- Animated UI components (ScrambleText, SplitFlap counters)

### ✅ Scan Page (Real-time Dashboard)
- **Idle mode**: Target URL input
- **Scanning mode**: Live phase tracker with progress bar
- **Terminal feed**: Mock logs showing scan execution
- **Dashboard metrics**: Endpoints discovered, vulnerabilities confirmed
- **Exploit panel**: Preview of SQL injection PoC
- **Report generation**: Animated checklist when complete
- **Chat interface**: AI assistant Q&A throughout scan

### ✅ Report Page
- Donut chart (severity distribution)
- Vulnerability cards (CRITICAL/HIGH/MEDIUM)
- Attack chain timeline visualization
- Recommendations section
- Scan metadata display
- Severity breakdown bar chart
- Print-to-PDF support
- AI assistant chat sidebar

---

## Backend Integration Needed

### 1. Scan Initiation
```
POST /api/scan/start
{
  "target_url": "https://example.com",
  "scope": "full" | "api-only" | "authenticated"
}
→ { "scan_id": "uuid", "status": "initializing" }
```

### 2. Real-time Scan Updates (Server-Sent Events)
```
GET /api/scan/{scan_id}/stream
→ Events:
  - phase_update: { phase: "CRAWL", progress: 45 }
  - log: { timestamp, level: "INFO"|"WARN"|"CRITICAL", message }
  - endpoint_found: { method, path, status }
  - vuln_confirmed: { type, severity, confidence }
```

### 3. Endpoint Discovery
```
GET /api/scan/{scan_id}/endpoints
→ { endpoints: Endpoint[], total_count: 142 }
```

### 4. Vulnerability Details
```
GET /api/scan/{scan_id}/vulns
GET /api/scan/{scan_id}/vulns/{vuln_id}
→ VulnReport[]
```

### 5. Generate Report
```
POST /api/scan/{scan_id}/report
→ { report_id: "uuid", status: "generating" }
GET /api/report/{report_id}
→ { vulns[], endpoints[], timeline[], recommendations[] }
```

### 6. Chat/Analysis
```
POST /api/chat
{
  "scan_id": "uuid",
  "message": "What about SQL injection?"
}
→ { response: "..." }
```

---

## Mock vs Real Backend

### Currently
- **Mock data location**: `/lib/mock-data.ts`
- **Contains**: Fake vulnerabilities & endpoints
- **Scan simulation**: Auto-increments phases every 3 seconds
- **Logs**: Stream from MOCK_LOGS array
- **API calls**: None - fully simulated

### What Needs Integration
1. Replace mock data with real API calls
2. Use `fetch()` or `axios` to hit your backend endpoints
3. Implement WebSocket/SSE for live scan streaming
4. Real-time log streaming during scan execution

---

## Tech Stack

### UI/State
- **Framer Motion** - Animations
- **Radix UI** - Accessible components
- **Tailwind CSS** - Styling
- **Next.js** - Server/client components
- **React 19** - Latest React features

### Current Status
- ✅ Frontend UI complete and functional
- ❌ No backend API connected yet
- ❌ No real scanning engine implemented
- ⏳ Ready for backend integration

---

## Key Frontend Components

### /app/scan/page.tsx
- Main scanning interface with 3 modes: idle, scanning, report
- Real-time dashboard with metrics
- Chat interface for AI assistant
- Terminal feed simulation

### /app/report/page.tsx
- Full vulnerability report generation
- Severity visualization
- Attack chain timeline
- Recommendations & metadata

### /components/
- **animated-noise.tsx** - Animated background
- **scramble-text.tsx** - Glitch effect text animation
- **split-flap-text.tsx** - Split-flap counter display
- **smooth-scroll.tsx** - Scroll animations
- **ui/** - Radix UI component wrappers

### /lib/mock-data.ts
- VulnReport interface & sample data
- Endpoint interface & sample endpoints
- Update this file as needed for testing

---

## Next Steps for Backend Development

### Phase 1: API Scaffolding
1. Create API routes matching the scan/report/endpoint/vuln models
2. Set up streaming (SSE or WebSocket) for real-time updates
3. Database schema for storing vulns, scans, endpoints

### Phase 2: Core Scanning Engine
1. Target crawling (headless browser)
2. Endpoint discovery
3. Payload injection & testing
4. Response analysis

### Phase 3: AI Integration
1. LLM integration (LangGraph + Groq llama-3.3-70b mentioned)
2. Vulnerability classification & narrative generation
3. False positive filtering

### Phase 4: Frontend Integration
1. Connect scan initiation to backend
2. Wire up real-time streaming
3. Replace mock data with API responses
4. Implement error handling & retry logic

---

## Environment & Build Info

### Dev Server
```bash
npm run dev
# Running on http://localhost:3000
```

### Build & Deploy
```bash
npm run build
npm run start
```

### Dependencies
- Next.js 16.1.0-canary.0
- React 19.2.0
- Framer Motion 12.23.26
- Radix UI (multiple packages)
- TailwindCSS with Turbopack

---

## Color Scheme & Branding

- **Accent**: #f97316 (Orange)
- **Critical**: #ef4444 (Red)
- **High**: #f97316 (Orange)
- **Medium**: #eab308 (Yellow)
- **Low**: #22c55e (Green)
- **Background**: #0a0a0a (Black)
- **Surface**: #111111 (Dark Gray)
- **Border**: #1f1f1f (Very Dark Gray)

---

## Notes

- All vulnerabilities and endpoints are currently **mock data**
- The scanning phases auto-increment for UI testing
- Chat responses are NLP-matched from predefined templates
- Ready to swap mock data with real backend API responses
- Print-to-PDF functionality is built-in via `@media print` CSS

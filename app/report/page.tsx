"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import { ArrowLeft, Download, Check, Send, Shield, ChevronRight } from "lucide-react"

// --- Fake data & keywords ---
const CHECKLIST_ITEMS = [
  "Executive Summary",
  "Vulnerability Inventory",
  "Attack Chain Analysis",
  "RBAC Coverage",
  "Recommendations"
]

const TIMELINE_NODES = [
  "AUTH",
  "JWT EXTRACTED",
  "CRAWL 142 ENDPOINTS",
  "IDOR TESTED",
  "PII DISCLOSED",
  "SQLI CONFIRMED",
  "DB DUMPED"
]

const RECOMMENDATIONS = [
  "Implement strict parameterized queries via ORM.",
  "Enforce tenant bounds verification on all ID lookups.",
  "Apply context-aware HTML escaping on search templates."
]

const VULN_CARDS = [
  {
    id: 1,
    badge: "CRITICAL",
    badgeClass: "bg-black text-white border border-white",
    title: "SQL Injection",
    fp: "FP: 0.02",
    narrative: "An unauthenticated user can append arbitrary SQL queries to the 'q' parameter which directly interacts with the backend PostgreSQL instance, resulting in a full database exfiltration pathway.",
    chainItems: [
      "GET /api/v1/users/search",
      "200 OK",
      "Database dump via union select"
    ]
  },
  {
    id: 2,
    badge: "HIGH",
    badgeClass: "bg-[#f97316] text-black border border-[#f97316]",
    title: "Insecure Direct Object Reference (IDOR)",
    fp: "FP: 0.15",
    narrative: "Invoice retrieval endpoint lacks ownership validation. By sequentially iterating the 'id' parameter, a standard user can access billing information for other organizations.",
    chainItems: [
      "GET /api/invoices/1337",
      "200 OK",
      "Cross-tenant data exposed"
    ]
  },
  {
    id: 3,
    badge: "MEDIUM",
    badgeClass: "bg-[#eab308] text-black border border-[#eab308]",
    title: "Reflected Cross-Site Scripting (XSS)",
    fp: "FP: 0.31",
    narrative: "Search parameter is reflected into the DOM without sanitization. Attacker can inject script tags to steal session tokens from authenticated users.",
    chainItems: [
      "GET /search?q=<script>",
      "200 OK",
      "Session token exfiltrated"
    ]
  }
]

// --- Animation Wrappers ---
function FadeInUp({ children, delay = 0, className = "" }: { children: React.ReactNode, delay?: number, className?: string }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-50px" })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default function ReportPage() {
  const [targetUrl, setTargetUrl] = useState("localhost:3000")
  
  // Mounted states for animations
  const [mounted, setMounted] = useState(false)
  const [checklistIndex, setChecklistIndex] = useState(-1)
  
  // Chat state
  const [messages, setMessages] = useState<{role: "assistant" | "user", text: string}[]>([
    { role: "assistant", text: "Report generated. Ask me anything about the findings." }
  ])
  const [chatInput, setChatInput] = useState("")
  const chatScrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
    // Try to grab URL from search params implicitly if window exists
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search)
      if (p.get("url")) setTargetUrl(p.get("url") as string)
    }

    // Sequence the checklist
    let index = 0
    const interval = setInterval(() => {
      setChecklistIndex(index)
      index++
      if (index >= CHECKLIST_ITEMS.length) clearInterval(interval)
    }, 400)
    
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    // Scroll chat on new message
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
    }
  }, [messages])

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    const inputMsg = chatInput.trim()
    setMessages(prev => [...prev, { role: "user", text: inputMsg }])
    setChatInput("")

    // Simple NLP response matcher
    setTimeout(() => {
      const lower = inputMsg.toLowerCase()
      let reply = "Refer to the vulnerability cards for full details. Ask about a specific finding by name."
      
      if (lower.includes("sql")) {
        reply = "SQL injection on /api/v1/users?q= allows full DB dump via UNION select. Parameterize immediately."
      } else if (lower.includes("idor")) {
        reply = "IDOR on /api/invoices/{id} — no ownership check. Add server-side tenancy validation."
      } else if (lower.includes("xss")) {
        reply = "Reflected XSS in search template. Use context-aware escaping on all user input rendered to DOM."
      } else if (lower.includes("fix") || lower.includes("patch")) {
        reply = "Priority order: 1) SQLi 2) IDOR 3) XSS. All three have working PoCs in the evidence section."
      } else if (lower.includes("score") || lower.includes("risk")) {
        reply = "Overall risk: CRITICAL. One confirmed RCE-adjacent vector via SQLi. Immediate remediation required."
      }

      setMessages(prev => [...prev, { role: "assistant", text: reply }])
    }, 600)
  }

  return (
    <div className="bg-[#0a0a0a] text-white font-mono min-h-screen flex flex-col print:bg-white print:text-black">
      {/* Top Bar */}
      <div className="sticky top-0 z-50 h-[56px] bg-[#0a0a0a]/90 backdrop-blur border-b border-[#f97316] px-4 flex items-center justify-between shrink-0 print:hidden">
        <Link href="/scan" className="text-muted-foreground hover:text-white transition-colors flex items-center gap-2 text-sm uppercase">
          <ArrowLeft className="w-4 h-4" /> BACK TO SCAN
        </Link>
        <div className="text-sm font-bold truncate px-4">
          <span className="text-muted-foreground">VEGA SECURITY REPORT // </span>
          <span>{targetUrl}</span>
        </div>
        <button 
          onClick={() => window.print()} 
          className="bg-[#f97316] text-[#0a0a0a] px-4 py-2 text-xs font-bold hover:bg-white hover:text-black transition-colors flex items-center gap-2 uppercase"
        >
          <Download className="w-4 h-4" /> DOWNLOAD REPORT
        </button>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body { background-color: white !important; color: black !important; }
          .bg-\\[\\#111111\\], .bg-\\[\\#0a0a0a\\] { background-color: white !important; }
          .border-\\[\\#1f1f1f\\] { border-color: #eee !important; }
          .text-white { color: black !important; }
          .text-muted-foreground { color: #666 !important; }
          .print-break { page-break-before: always; }
          ::-webkit-scrollbar { display: none; }
        }
      `}} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 overflow-hidden">
        
        {/* ======================= LEFT COLUMN ======================= */}
        <div className="w-full lg:w-72 flex flex-col gap-6 shrink-0 print:w-full">
          
          {/* Section A - Report Gen */}
          <div className="bg-[#111111] border border-[#1f1f1f] p-4 flex flex-col gap-4">
            <div className="text-xs text-muted-foreground uppercase">// REPORT GENERATION</div>
            <div className="flex flex-col gap-3 text-sm">
              {CHECKLIST_ITEMS.map((item, i) => {
                const isActive = mounted && checklistIndex >= i
                return (
                  <div key={i} className={\`flex items-center gap-3 transition-opacity duration-300 \${isActive ? 'opacity-100' : 'opacity-30'}\`}>
                    <div className={\`w-4 h-4 rounded flex items-center justify-center shrink-0 \${isActive ? 'bg-[#22c55e]' : 'border border-[#1f1f1f]'}\`}>
                      {isActive && <Check className="w-3 h-3 text-black stroke-[3]" />}
                    </div>
                    <span className={isActive ? 'text-white' : 'text-muted-foreground'}>{item}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Section B - Vega AI Assistant */}
          <div className="flex-1 bg-[#111111] border border-[#1f1f1f] flex flex-col overflow-hidden min-h-[400px] print:hidden">
            <div className="p-3 border-b border-[#1f1f1f] text-xs font-bold text-[#f97316]">
              ⊙ VEGA AI // ASSISTANT
            </div>
            
            <div ref={chatScrollRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 font-sans text-sm">
              {messages.map((msg, idx) => (
                <div key={idx} className={\`flex \${msg.role === 'user' ? 'justify-end' : 'justify-start'}\`}>
                  <div className={\`max-w-[85%] p-3 text-xs \${msg.role === 'user' ? 'bg-[#f97316]/20 text-[#f97316] rounded-tl-lg rounded-bl-lg rounded-tr-lg' : 'bg-[#1f1f1f] text-white rounded-br-lg rounded-tr-lg rounded-bl-lg'}\`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
            
            <form onSubmit={handleChatSubmit} className="p-3 border-t border-[#1f1f1f] bg-bg flex gap-2">
              <input 
                type="text" 
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Ask VEGA..."
                className="flex-1 bg-[#111111] border border-[#1f1f1f] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#f97316]"
              />
              <button type="submit" className="bg-[#f97316] w-9 h-9 flex items-center justify-center text-black hover:bg-white transition-colors shrink-0">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>


        {/* ======================= CENTER COLUMN ======================= */}
        <div className="flex-1 flex flex-col gap-10 overflow-y-auto pr-2 pb-12 print:overflow-visible h-[calc(100vh-100px)] lg:h-auto">
          
          {/* Section A - PIE CHART */}
          <section className="print-break flex justify-center">
            <div className="bg-[#111111] border border-[#1f1f1f] p-8 flex flex-col items-center justify-center min-w-[280px]">
              {/* Conic Gradient Donut */}
              <div 
                className="w-48 h-48 rounded-full flex items-center justify-center relative mb-6"
                style={{ background: \`conic-gradient(#ef4444 0% 25%, #f97316 25% 75%, #eab308 75% 100%)\` }}
              >
                <div className="w-36 h-36 bg-[#111111] rounded-full flex items-center justify-center text-6xl font-bold font-sans">
                  4
                </div>
              </div>
              <div className="flex gap-4 text-xs font-bold">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#ef4444]" /> CRIT</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#f97316]" /> HIGH</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-[#eab308]" /> MED</div>
              </div>
            </div>
          </section>

          {/* Section B - IDENTIFIED VULNS */}
          <section>
            <div className="text-sm text-muted-foreground uppercase mb-6">// TOP IDENTIFIED VULNERABILITIES</div>
            <div className="flex flex-col gap-6">
              {VULN_CARDS.map((card, idx) => (
                <FadeInUp key={card.id} delay={idx * 0.1} className="bg-[#111111] border border-[#1f1f1f] overflow-hidden print-break">
                  <div className="p-4 md:p-6 pb-0 flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex flex-col items-start gap-4">
                      <div className={\`text-[10px] font-bold px-2 py-1 leading-none \${card.badgeClass}\`}>
                        {card.badge}
                      </div>
                      <h3 className="text-xl md:text-2xl font-bold uppercase">{card.title}</h3>
                    </div>
                    <div className="bg-[#1f1f1f] px-3 py-1 text-xs text-muted-foreground shrink-0 border border-[#2f2f2f]">
                      {card.fp}
                    </div>
                  </div>
                  
                  <div className="p-4 md:p-6 text-sm md:text-base text-[#a1a1aa] font-sans leading-relaxed">
                    {card.narrative}
                  </div>

                  <div className="bg-[#0a0a0a] border-t border-[#1f1f1f] p-4 flex flex-col md:flex-row items-start md:items-center gap-3 text-xs overflow-x-auto whitespace-nowrap">
                    <Shield className="w-4 h-4 text-[#f97316] shrink-0" />
                    {card.chainItems.map((item, i) => (
                      <div key={i} className="flex items-center shrink-0">
                        <span className="text-white bg-[#111111] px-2 py-1 border border-[#1f1f1f]">{item}</span>
                        {i < card.chainItems.length - 1 && (
                          <ChevronRight className="w-4 h-4 text-[#f97316] mx-2" />
                        )}
                      </div>
                    ))}
                  </div>
                </FadeInUp>
              ))}
            </div>
          </section>

          {/* Section C - ATTACK CHAIN TIMELINE */}
          <section className="print-break">
            <div className="text-sm text-muted-foreground uppercase mb-6">// ATTACK CHAIN TIMELINE</div>
            <div className="bg-[#111111] border border-[#1f1f1f] p-6 lg:p-8 overflow-x-auto">
              <div className="flex items-center min-w-max">
                {TIMELINE_NODES.map((node, idx) => (
                  <motion.div 
                    key={idx} 
                    initial={{ opacity: 0, scale: 0.9 }} 
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.15 }}
                    className="flex items-center flex-shrink-0"
                  >
                    <div className="bg-[#0a0a0a] border border-[#2f2f2f] text-xs px-3 py-2 text-[#e4e4e7]">
                      {node}
                    </div>
                    {idx < TIMELINE_NODES.length - 1 && (
                      <div className="w-8 md:w-12 h-px bg-[#1f1f1f] relative flex items-center justify-center">
                        <div className="w-0 h-0 border-t-4 border-t-transparent border-l-[6px] border-l-[#f97316] border-b-4 border-b-transparent mx-auto absolute"></div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

        </div>


        {/* ======================= RIGHT COLUMN ======================= */}
        <div className="w-full lg:w-72 flex flex-col gap-6 shrink-0 print:w-full">
          
          {/* Section A - RECOMMENDATIONS */}
          <div className="bg-[#111111] border border-[#1f1f1f] p-4 flex flex-col gap-4 print-break">
            <div className="text-xs text-muted-foreground uppercase">// RECOMMENDATIONS</div>
            <div className="flex flex-col gap-4">
              {RECOMMENDATIONS.map((rec, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="bg-[#f97316] text-[#0a0a0a] font-bold text-[10px] w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
                    0{idx + 1}
                  </div>
                  <div className="text-xs leading-relaxed text-[#e4e4e7]">
                    {rec}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section B - SCAN METADATA */}
          <div className="bg-[#111111] border border-[#1f1f1f] p-4 flex flex-col gap-3">
            <div className="text-xs text-muted-foreground uppercase mb-1">// SCAN METADATA</div>
            {[
              { k: "TARGET", v: targetUrl },
              { k: "DURATION", v: "00:02:47" },
              { k: "ENDPOINTS", v: "142" },
              { k: "HYPOTHESES", v: "15" },
              { k: "CONFIRMED", v: "4" },
              { k: "AGENT", v: "LangGraph + Groq llama-3.3-70b" }
            ].map((meta, i) => (
              <div key={i} className="flex flex-col border-b border-[#1f1f1f] pb-2 last:border-0 last:pb-0">
                <span className="text-[10px] text-muted-foreground uppercase">{meta.k}</span>
                <span className="text-xs text-white break-all">{meta.v}</span>
              </div>
            ))}
          </div>

          {/* Section C - SEVERITY BREAKDOWN BAR */}
          <div className="bg-[#111111] border border-[#1f1f1f] p-4 flex flex-col gap-4">
            <div className="text-xs text-muted-foreground uppercase">// SEVERITY BREAKDOWN</div>
            <div className="h-3 w-full bg-[#0a0a0a] border border-[#2f2f2f] flex">
              <motion.div 
                className="h-full bg-[#ef4444]" 
                initial={{ width: 0 }} whileInView={{ width: '25%' }} viewport={{ once: true }} transition={{ duration: 1 }}
              />
              <motion.div 
                className="h-full bg-[#f97316]" 
                initial={{ width: 0 }} whileInView={{ width: '50%' }} viewport={{ once: true }} transition={{ duration: 1 }}
              />
              <motion.div 
                className="h-full bg-[#eab308]" 
                initial={{ width: 0 }} whileInView={{ width: '25%' }} viewport={{ once: true }} transition={{ duration: 1 }}
              />
            </div>
            <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest text-muted-foreground">
              <span>1 CRITICAL</span>
              <span>2 HIGH</span>
              <span>1 MEDIUM</span>
              <span>0 LOW</span>
            </div>
          </div>

        </div>

      </div>
    </div>
    </div>
  )
}

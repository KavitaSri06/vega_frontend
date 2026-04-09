"use client"

import { useState, useEffect, useRef, Suspense } from "react"
import { motion, AnimatePresence, useSpring } from "framer-motion"
import { useSearchParams, useRouter } from "next/navigation"
import { ScrambleText } from "@/components/scramble-text"
import { SplitFlapText } from "@/components/split-flap-text"
import { ScrollArea } from "@/components/ui/scroll-area"
import { mockVulns } from "@/lib/mock-data"
import { Send, ArrowLeft, Download, Check, AlertTriangle, ShieldAlert, Target } from "lucide-react"

const PHASES = ["AUTH", "CRAWL", "HYPOTHESIS", "ATTACK", "ANALYZE", "REPORT"]

const MOCK_LOGS = [
  "[*] Initializing headless browser engine...",
  "[*] Resolving target DNS and bypassing WAFs...",
  "[+] DNS resolved. Standard WAF layers evaded.",
  "[*] Crawling target root directory...",
  "[-] Found dynamic endpoint: /api/v1/users",
  "[-] Found dynamic endpoint: /api/v1/health",
  "[+] Crawl complete. 142 endpoints discovered.",
  "[*] Generating hypothesis graph from AST...",
  "[!] Potential injection vector found on /api/v1/users (param: q)",
  "[*] Injecting fuzz payloads from targeted wordlists...",
  "[*] Analyzing response timings and differential lengths...",
  "[*] Extracting error stack traces...",
  "[CRITICAL] SQLi confirmed on /api/v1/users?q=",
  "[!] Escalating privileges via payload execution...",
  "[+] Exfiltrated partial table structures.",
  "[*] Finalizing report matrix..."
]

const REPORT_SECTIONS = [
  "Executive Summary",
  "Vulnerability Inventory",
  "Attack Chain Analysis",
  "RBAC Coverage",
  "Recommendations"
]

function ScanDashboard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialUrl = searchParams?.get("url") || ""

  const [mode, setMode] = useState<"idle" | "scanning" | "report">("idle")
  const [target, setTarget] = useState(initialUrl)

  // Scanning state
  const [activePhase, setActivePhase] = useState(0)
  const [logs, setLogs] = useState<string[]>([])
  const [endpoints, setEndpoints] = useState(0)
  const [vulnsCount, setVulnsCount] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [showExploitPanel, setShowExploitPanel] = useState(false)
  const [reportGenIndex, setReportGenIndex] = useState(-1)

  // Chat state
  const [messages, setMessages] = useState<{ role: 'ai' | 'user', text: string }[]>([
    { role: "ai", text: "Enter a target URL to begin. I'll guide you through the scan." }
  ])
  const [chatInput, setChatInput] = useState("")

  const scrollRef = useRef<HTMLDivElement>(null)
  const chatScrollRef = useRef<HTMLDivElement>(null)

  // Handlers
  const handleInitiateScan = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!target) return

    setMode("scanning")
    setMessages(prev => [...prev, { role: "ai", text: `Scan initiated on ${target}. Authentication and crawling phases started.` }])

    // Auto increment phase every 3 seconds
    let currentPhase = 0
    const phaseInterval = setInterval(() => {
      currentPhase++
      if (currentPhase < PHASES.length) {
        setActivePhase(currentPhase)

        // Push chat updates based on phase
        if (PHASES[currentPhase] === "HYPOTHESIS") {
          setMessages(prev => [...prev, { role: "ai", text: "[*] Crawl complete — 142 endpoints discovered. Formulating attack strategies." }])
        }
        if (PHASES[currentPhase] === "ATTACK") {
          setMessages(prev => [...prev, { role: "ai", text: "[!] Injection vector found on /api/v1/users. Attempting exploitation." }])
        }
        if (PHASES[currentPhase] === "ANALYZE") {
          setMessages(prev => [...prev, { role: "ai", text: "[CRITICAL] SQLi confirmed. Extracting evidence variables." }])
        }
        if (PHASES[currentPhase] === "REPORT") {
          setMessages(prev => [...prev, { role: "ai", text: "Scan complete. Vulnerabilities verified. Ready to generate report." }])
        }
      } else {
        clearInterval(phaseInterval)
      }
    }, 3000)

    // Elapsed timer
    const timerInterval = setInterval(() => setElapsed(prev => prev + 1), 1000)

    // Mock Log stream
    let logIdx = 0
    const logInterval = setInterval(() => {
      if (logIdx < MOCK_LOGS.length) {
        const line = MOCK_LOGS[logIdx]
        setLogs(prev => [...prev, line])
        if (line.includes("endpoint")) setEndpoints(e => e + 1)
        if (line.includes("CRITICAL")) setVulnsCount(v => v + 1)
        logIdx++
      } else {
        clearInterval(logInterval)
        clearInterval(timerInterval)
      }
    }, 1000) // approx 16 seconds to finish logs

    return () => {
      clearInterval(phaseInterval)
      clearInterval(timerInterval)
      clearInterval(logInterval)
    }
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    const query = chatInput.toLowerCase()
    setMessages(prev => [...prev, { role: "user", text: chatInput }])
    setChatInput("")

    setTimeout(() => {
      let reply = "Scan in progress. Results updating in real time."
      if (mode === "report") reply = "The report indicates immediate remediation is necessary for the SQL injection flaw."
      if (query.includes("endpoint")) reply = "142 endpoints discovered across 8 route groups."
      if (query.includes("vuln")) reply = "1 Critical (SQLi), 1 High (IDOR), 1 Medium (XSS) confirmed."
      if (query.includes("critical")) reply = "SQL injection confirmed on /api/v1/users?q= — attacker can dump full DB."
      if (query.includes("safe")) reply = "Authentication endpoints appear hardened. JWT implementation looks correct."

      setMessages(prev => [...prev, { role: "ai", text: reply }])
    }, 600)
  }

  const handleGenerateReport = () => {
    setMode("report")
    setMessages([{ role: "ai", text: "Report generated. Ask me anything about the findings." }])

    // Animate checklist
    let idx = 0
    const checklistInterval = setInterval(() => {
      if (idx <= REPORT_SECTIONS.length) {
        setReportGenIndex(idx)
        idx++
      } else {
        clearInterval(checklistInterval)
      }
    }, 500)
  }

  // Auto-scrollers
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [logs])

  useEffect(() => {
    if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight
  }, [messages])

  // Helper components
  const ChatPanel = ({ className = "" }: { className?: string }) => (
    <div className={`flex flex-col bg-surface border border-border overflow-hidden ${className}`}>
      <div className="bg-[#111111] p-4 text-xs font-mono font-bold border-b border-border text-accent flex items-center gap-2">
        <Target className="w-4 h-4" /> VEGA AI // ASSISTANT
      </div>
      <ScrollArea className="flex-1 p-4">
        <div className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`text-sm flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`px-4 py-2 max-w-[85%] leading-relaxed ${m.role === "user" ? "bg-accent/20 border border-accent/40 text-white" : "bg-bg border border-border text-muted-foreground"}`}>
                  <span className="font-mono">{m.text}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {/* dummy div for scroll tracking */}
          <div ref={chatScrollRef} className="h-1" />
        </div>
      </ScrollArea>
      <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-bg flex gap-2">
        <input
          type="text"
          value={chatInput}
          onChange={e => setChatInput(e.target.value)}
          placeholder="Ask VEGA..."
          className="flex-1 bg-surface border border-border px-3 py-2 text-sm outline-none text-white focus:border-accent font-mono"
        />
        <button type="submit" className="bg-accent text-white p-2 hover:bg-white hover:text-black transition-colors">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  )

  return (
    <AnimatePresence mode="wait">
      {/* ========================================================
                            MODE 1: IDLE 
      ======================================================== */}
      {mode === "idle" && (
        <motion.div
          key="idle"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }}
          className="flex h-screen bg-bg text-white font-mono p-6 gap-6"
        >
          <div className="flex-1 flex flex-col items-center justify-center p-8 border border-border bg-gradient-to-b from-surface to-bg">
            <div className="max-w-2xl w-full flex flex-col gap-6">
              <h1 className="text-4xl font-bold tracking-tighter mb-4 text-center">INITIALIZE SCAN VECTOR</h1>
              <form onSubmit={handleInitiateScan} className="flex flex-col gap-4 w-full">
                <div className="flex flex-col md:flex-row bg-surface border border-border focus-within:border-accent transition-colors shadow-2xl">
                  <span className="p-4 md:p-6 text-muted-foreground border-b md:border-b-0 md:border-r border-border min-w-max hidden md:block">TARGET //</span>
                  <input
                    type="url"
                    required
                    placeholder="https://example.com"
                    className="flex-1 bg-transparent p-4 md:p-6 outline-none text-lg text-white placeholder-muted-foreground"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                  />
                  <button type="submit" className="bg-accent text-white px-8 py-4 md:py-6 font-bold hover:bg-white hover:text-black transition-colors whitespace-nowrap">
                    INITIATE SCAN →
                  </button>
                </div>
                <div className="text-xs text-muted-foreground text-center">
                  // VEGA will autonomously crawl, attack, and analyze your target
                </div>
              </form>
            </div>
          </div>
          <ChatPanel className="w-80 shrink-0" />
        </motion.div>
      )}

      {/* ========================================================
                         MODE 2: SCANNING 
      ======================================================== */}
      {mode === "scanning" && (
        <motion.div
          key="scanning"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}
          className="flex flex-col h-screen bg-bg text-white font-mono p-6 gap-6 overflow-hidden"
        >
          <div className="flex border-b border-border pb-4 items-center gap-4 shrink-0">
            <h1 className="text-xl font-bold flex items-center gap-3">
              <span className="text-muted-foreground">SCANNING //</span>
              <span className="text-accent">{target}</span>
              <span className="animate-pulse bg-white w-2 h-5 inline-block" />
            </h1>
            <div className="ml-auto text-sm text-muted-foreground">
              T+{elapsed}s
            </div>
          </div>

          <div className="flex flex-1 overflow-hidden gap-6">
            <ChatPanel className="w-72 shrink-0 h-full hidden lg:flex" />

            <div className="flex-1 flex flex-col gap-4 overflow-hidden">
              <div className="flex flex-col gap-0 border border-border bg-surface shrink-0">
                <div className="flex overflow-x-auto">
                  {PHASES.map((phase, i) => {
                    const isActive = i === activePhase
                    const isCompleted = i < activePhase
                    return (
                      <div key={phase} className={`flex-1 p-3 text-xs flex items-center justify-center gap-2 border-r border-border last:border-0 transition-colors ${isActive ? "bg-accent/10 border-b border-b-accent text-white" :
                        isCompleted ? "text-low border-b border-b-low" : "text-muted-foreground border-b border-b-transparent"
                        }`}>
                        {isCompleted && <Check className="w-3 h-3" />}
                        {isActive && <span className="text-accent">→</span>}
                        {phase}
                      </div>
                    )
                  })}
                </div>
                <div className="h-1 w-full bg-bg">
                  <div className="h-full bg-[#f97316] transition-all duration-500 shadow-[0_0_10px_#f97316]" style={{ width: `${(activePhase / (PHASES.length - 1)) * 100}%` }} />
                </div>
              </div>

              <div className="flex-1 bg-surface border border-border p-4 flex flex-col overflow-hidden relative">
                <div className="text-xs text-muted-foreground mb-4 border-b border-border pb-2 flex justify-between">
                  <span>TERMINAL FEED_</span>
                  {activePhase === PHASES.length - 1 && (
                    <button onClick={handleGenerateReport} className="text-accent hover:text-white px-2 cursor-pointer font-bold animate-pulse">
                      GENERATE REPORT →
                    </button>
                  )}
                </div>
                <ScrollArea className="flex-1 w-full">
                  <div className="flex flex-col gap-1.5 text-sm pb-4">
                    {logs.map((log, i) => {
                      const colorClass = log.includes("[+]") ? "text-low" :
                        log.includes("[-]") ? "text-medium" :
                          log.includes("[!]") ? "text-high" :
                            log.includes("[CRITICAL]") ? "text-critical" :
                              "text-[#a1a1aa]"
                      return (
                        <div key={i} className={`flex gap-3 leading-relaxed ${colorClass}`}>
                          <span className="opacity-50 flex-shrink-0">{new Date().toISOString().substring(11, 23)}</span>
                          <span className="whitespace-pre-wrap">{log}</span>
                        </div>
                      )
                    })}
                    <div ref={scrollRef} className="h-4" />
                  </div>
                </ScrollArea>

                {/* Dashboard Graphs (Appear during ANALYZE phase) */}
                <AnimatePresence>
                  {activePhase >= 4 && (
                    <motion.div
                      initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}
                      className="absolute bottom-0 left-0 right-0 h-48 bg-bg/95 backdrop-blur border-t border-border p-4 flex gap-6 z-10"
                    >
                      <div className="flex-1 flex flex-col gap-2">
                        <div className="text-xs text-muted-foreground uppercase">// Severity Density</div>
                        <div className="flex-1 flex flex-col justify-end pb-2 gap-2">
                          <div className="flex items-center gap-2 text-xs"><span className="w-16">CRITICAL</span><div className="h-2 bg-critical w-[15%]" /><span className="text-muted-foreground text-[10px]">1</span></div>
                          <div className="flex items-center gap-2 text-xs"><span className="w-16">HIGH</span><div className="h-2 bg-high w-[40%]" /><span className="text-muted-foreground text-[10px]">2</span></div>
                          <div className="flex items-center gap-2 text-xs"><span className="w-16">MEDIUM</span><div className="h-2 bg-medium w-[20%]" /><span className="text-muted-foreground text-[10px]">1</span></div>
                          <div className="flex items-center gap-2 text-xs"><span className="w-16">LOW</span><div className="h-2 bg-low w-[10%]" /><span className="text-muted-foreground text-[10px]">0</span></div>
                        </div>
                      </div>
                      <div className="flex-1 border-l border-border pl-6 flex flex-col gap-2">
                        <div className="text-xs text-muted-foreground uppercase">// Method Distro</div>
                        <div className="flex h-32 items-end gap-2 pb-2">
                          <div className="flex-1 flex flex-col items-center gap-2"><div className="w-full bg-accent" style={{ height: '80%' }} /><span className="text-[10px]">GET</span></div>
                          <div className="flex-1 flex flex-col items-center gap-2"><div className="w-full bg-low" style={{ height: '60%' }} /><span className="text-[10px]">POST</span></div>
                          <div className="flex-1 flex flex-col items-center gap-2"><div className="w-full bg-medium" style={{ height: '20%' }} /><span className="text-[10px]">PUT</span></div>
                          <div className="flex-1 flex flex-col items-center gap-2"><div className="w-full bg-critical" style={{ height: '10%' }} /><span className="text-[10px]">DEL</span></div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="w-80 shrink-0 hidden xl:flex flex-col gap-6">
              {!showExploitPanel ? (
                <>
                  <div className="flex justify-between items-center border-b border-border pb-2">
                    <span className="text-sm font-bold opacity-0">.</span>
                    {activePhase >= 3 && (
                      <button
                        onClick={() => setShowExploitPanel(true)}
                        className="bg-critical/20 text-critical text-xs px-3 py-1 border border-critical hover:bg-critical hover:text-white transition-colors"
                      >
                        EXPLOIT PREVIEW
                      </button>
                    )}
                  </div>
                  <div className="bg-surface border border-border p-4 flex flex-col gap-1 shadow-lg">
                    <div className="text-xs text-muted-foreground">ENDPOINTS</div>
                    <motion.div className="text-4xl text-accent font-bold"><SplitFlapText text={endpoints.toString()} speed={15} /></motion.div>
                  </div>
                  <div className="bg-surface border border-border p-4 flex flex-col gap-1 shadow-lg">
                    <div className="text-xs text-muted-foreground">HYPOTHESES</div>
                    <motion.div className="text-4xl text-medium font-bold"><SplitFlapText text={(activePhase * 3).toString()} speed={15} /></motion.div>
                  </div>
                  <div className="bg-surface border border-border p-4 flex flex-col gap-1 shadow-lg">
                    <div className="text-xs text-muted-foreground">VULNS CONFIRMED</div>
                    <motion.div className={`text-4xl font-bold transition-colors ${vulnsCount > 0 ? "text-critical" : "text-white"}`}>
                      {vulnsCount}
                    </motion.div>
                  </div>
                </>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col h-full bg-bg border border-border">
                  <div className="bg-critical p-2 text-xs font-bold text-white flex justify-between items-center">
                    EXPLOIT PREVIEW
                    <button onClick={() => setShowExploitPanel(false)} className="text-white/70 hover:text-white text-[10px]">CLOSE</button>
                  </div>
                  <div className="p-3 border-b border-border bg-surface text-[10px]">
                    <span className="text-muted-foreground">TESTING: </span>
                    <span className="text-accent">SQL Injection on /api/v1/users?q=</span>
                  </div>
                  <div className="border-b border-border bg-bg/50 p-2 flex flex-col relative h-48">
                    <div className="flex gap-1.5 p-2 bg-[#1f1f1f] border border-[#2f2f2f] rounded-t w-full items-center">
                      <div className="w-2 h-2 rounded-full bg-red-500" />
                      <div className="w-2 h-2 rounded-full bg-yellow-500" />
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <div className="ml-2 bg-[#111111] px-2 py-0.5 text-[8px] text-muted-foreground flex-1 truncate">{target}/api/v1/users?q...</div>
                    </div>
                    <div className="flex-1 bg-white p-2 border border-t-0 border-[#2f2f2f] rounded-b overflow-hidden relative">
                      <div className="absolute inset-0 bg-red-500/10 pointer-events-none border-[2px] border-dashed border-red-500/50 m-2" />
                      <div className="w-full h-2 bg-gray-200 mb-2" />
                      <div className="w-3/4 h-2 bg-gray-200 mb-4" />
                      <div className="text-[6px] text-black/50 font-sans break-all">
                        {"[ { 'id': 1, 'hash': '$2a$12...' }, { 'id': 2, 'hash': '$2a$12...' } ]"}
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 p-3 bg-[#111111] text-[10px] font-mono text-medium flex flex-col gap-1">
                    <div>{'>'} Injecting sleep payload...</div>
                    <div className="text-low">{'>'} Time differential confirmed (5024ms)</div>
                    <div>{'>'} Dumping table layout...</div>
                    <div className="text-critical">{'>'} RESULT: VULNERABLE</div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* ========================================================
                         MODE 3: REPORT 
      ======================================================== */}
      {mode === "report" && (
        <motion.div
          key="report"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col h-screen bg-bg text-white font-mono p-6 gap-6 overflow-hidden"
        >
          <div className="flex border-b border-border pb-4 items-center justify-between shrink-0">
            <button onClick={() => setMode("scanning")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" /> BACK TO SCAN
            </button>
            <h1 className="text-xl font-bold flex gap-2">
              <span className="text-muted-foreground">VEGA SECURITY REPORT //</span>
              <span className="text-white">{target}</span>
            </h1>
            <button onClick={() => window.print()} className="bg-accent text-white px-4 py-2 text-xs font-bold hover:bg-white hover:text-black transition-colors flex items-center gap-2">
              <Download className="w-3 h-3" /> DOWNLOAD PDF
            </button>
          </div>

          <div className="flex flex-1 overflow-hidden gap-6">
            {/* Left Section - Report Steps & Chat */}
            <div className="w-72 shrink-0 flex flex-col gap-6">
              <div className="bg-surface border border-border p-4">
                <div className="text-xs text-muted-foreground mb-4">REPORT GENERATION</div>
                <div className="flex flex-col gap-3 text-sm">
                  {REPORT_SECTIONS.map((section, i) => (
                    <div key={section} className={`flex items-center gap-3 transition-opacity ${reportGenIndex >= i ? 'opacity-100 text-low' : 'opacity-30 text-muted-foreground'}`}>
                      {reportGenIndex >= i ? <Check className="w-4 h-4" /> : <div className="w-4 h-4 border border-muted-foreground rounded-full" />}
                      <span className={reportGenIndex >= i ? 'text-white' : ''}>{section}</span>
                    </div>
                  ))}
                </div>
              </div>
              <ChatPanel className="flex-1" />
            </div>

            {/* Center Section - Dashboard */}
            <div className="flex-1 flex flex-col gap-6 overflow-y-auto pr-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 shrink-0">
                <div className="bg-surface border border-border p-6 flex flex-col items-center justify-center relative min-h-[200px]">
                  {/* Fake Donut Chart using conic-gradient */}
                  <div
                    className="w-32 h-32 rounded-full flex items-center justify-center relative"
                    style={{ background: `conic-gradient(#ef4444 0% 15%, #f97316 15% 50%, #eab308 50% 80%, #22c55e 80% 100%)` }}
                  >
                    <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center text-2xl font-bold">4</div>
                  </div>
                  <div className="mt-4 flex gap-4 text-[10px]">
                    <div className="flex items-center gap-1"><div className="w-2 h-2 bg-critical" /> CRIT</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 bg-high" /> HIGH</div>
                    <div className="flex items-center gap-1"><div className="w-2 h-2 bg-medium" /> MED</div>
                  </div>
                </div>

                <div className="bg-surface border border-border p-6 flex flex-col gap-4 justify-center">
                  <div className="text-xs text-muted-foreground mb-2">RECOMMENDATIONS</div>
                  <div className="text-xs flex gap-2"><span className="text-accent text-[10px] bg-accent/20 px-1 font-bold">01</span> Implement strict parameterized queries via ORM.</div>
                  <div className="text-xs flex gap-2"><span className="text-accent text-[10px] bg-accent/20 px-1 font-bold">02</span> Enforce tenant bounds verification on all ID lookups.</div>
                  <div className="text-xs flex gap-2"><span className="text-accent text-[10px] bg-accent/20 px-1 font-bold">03</span> Apply context-aware HTML escaping on search templates.</div>
                </div>
              </div>

              <div className="text-xs text-muted-foreground mt-4 mb-2">TOP IDENTIFIED VULNERABILITIES</div>
              <div className="flex flex-col gap-4">
                {mockVulns.slice(0, 3).map(vuln => {
                  const isCrit = vuln.severity === "CRITICAL"
                  const isHigh = vuln.severity === "HIGH"
                  const color = isCrit ? "critical" : isHigh ? "high" : "medium"
                  return (
                    <div key={vuln.id} className="bg-surface border border-border p-4 flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className={`px-2 py-1 text-[10px] font-bold bg-${color}/20 text-${color} border border-${color}/50`}>{vuln.severity}</div>
                          <span className="font-bold text-sm tracking-tight">{vuln.type}</span>
                        </div>
                        <div className="text-xs text-muted-foreground border border-border px-2 py-1 bg-bg/50">FP: {vuln.fp_score}</div>
                      </div>
                      <p className="text-xs text-muted-foreground font-sans leading-relaxed">{vuln.narrative}</p>

                      <div className="flex items-center text-[10px] bg-bg p-2 border border-border/50 gap-2 overflow-x-auto whitespace-nowrap">
                        <ShieldAlert className="w-3 h-3 text-muted-foreground" />
                        {vuln.chain.map((step, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className={idx === vuln.chain.length - 1 ? `text-${color}` : "text-white"}>{step}</span>
                            {idx < vuln.chain.length - 1 && <span className="text-muted-foreground">→</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Right Section - Live Fake Preview */}
            <div className="w-80 shrink-0 hidden xl:flex flex-col">
              <div className="text-xs text-muted-foreground mb-4">LIVE PREVIEW</div>
              <div className="flex-1 bg-white rounded flex flex-col overflow-hidden border border-[#2f2f2f] shadow-2xl relative">
                {/* Fake Browser Chrome */}
                <div className="bg-[#1a1a1a] p-2 flex items-center gap-2 border-b border-[#2f2f2f]">
                  <div className="flex gap-1.5 px-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  </div>
                  <div className="bg-[#0a0a0a] text-[#888] text-[9px] font-sans px-3 py-1 flex-1 rounded truncate text-center mx-2 border border-[#333]">
                    {target}/settings/profile
                  </div>
                </div>
                {/* Fake Webpage body */}
                <div className="flex-1 bg-gray-50 flex flex-col p-4 font-sans relative overflow-hidden">
                  <div className="w-full h-8 bg-gray-200 rounded mb-6 flex items-center px-4 justify-between">
                    <div className="w-16 h-3 bg-gray-300 rounded" />
                    <div className="flex gap-2">
                      <div className="w-8 h-3 bg-gray-300 rounded" />
                      <div className="w-8 h-3 bg-gray-300 rounded relative">
                        {/* Mock injected highlight */}
                        <div className="absolute -inset-1 border-2 border-dashed border-red-500 bg-red-500/10 z-10" />
                        <div className="absolute -top-5 -right-16 bg-red-500 text-white text-[8px] font-mono px-1 z-20 whitespace-nowrap hidden group-hover:block">[EXPOSED ENDPOINT]</div>
                      </div>
                    </div>
                  </div>
                  <div className="w-1/3 h-4 bg-gray-300 rounded mb-4" />

                  <div className="bg-white border rounded shadow-sm p-4 relative">
                    <div className="absolute -inset-1 border-2 border-dashed border-red-500 bg-red-500/10 z-10 pointers-events-none flex items-center justify-center">
                      <span className="bg-red-500 text-white text-[10px] font-mono font-bold px-2 py-1 animate-pulse">[INJECTABLE FIELD DETECTED]</span>
                    </div>
                    <div className="w-20 h-2 bg-gray-200 mb-2 rounded" />
                    <div className="w-full h-6 border bg-gray-50 rounded mb-4" />

                    <div className="w-24 h-2 bg-gray-200 mb-2 rounded" />
                    <div className="w-full h-6 border bg-gray-50 rounded mb-4" />

                    <div className="w-16 h-6 bg-[#f97316] rounded ml-auto mt-2" />
                  </div>
                </div>

                {/* Footer flag */}
                <div className="absolute bottom-0 left-0 right-0 bg-[#111111] p-2 text-center border-t border-[#333]">
                  <span className="text-[9px] font-mono tracking-widest text-[#666]">TESTED BY VEGA AI AGENT</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function ScanPageWrapper() {
  return (
    <Suspense fallback={<div className="h-screen w-full bg-bg text-muted-foreground flex items-center justify-center font-mono">LOADING SCAN ENGINE...</div>}>
      <ScanDashboard />
    </Suspense>
  )
}

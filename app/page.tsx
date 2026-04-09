"use client"

import { useRef, useState, useEffect } from "react"
import Link from "next/link"
import { motion, useInView } from "framer-motion"
import { ScrambleText } from "@/components/scramble-text"
import { SplitFlapText } from "@/components/split-flap-text"
import { AnimatedNoise } from "@/components/animated-noise"
import { HighlightText } from "@/components/highlight-text"

const phases = [
  { num: "01", title: "CRAWLER", desc: "Headless Playwright browser intercepts DOM traffic, extracts forms, brute-forces admin APIs, and rips endpoint traces from .js bundles" },
  { num: "02", title: "CRAWLER INSIGHT", desc: "Discovered endpoints are parsed, parameterized, and structured into an AppMap — HTTP footprints ready for LLM analysis" },
  { num: "03", title: "HYPOTHESIS", desc: "LLM reviews the AppMap and generates context-aware attack theories — building targeted payloads from endpoint parameter structure, not blind fuzzing" },
  { num: "04", title: "EXECUTE", desc: "Request engine fires chained HTTP exploits; output from each step auto-injects into the next payload via chain_builder" },
  { num: "05", title: "ANALYZE", desc: "LLM reviews raw HTTP response bodies — confirms vulns via reflection analysis and byte-length differentials" },
  { num: "06", title: "FP REDUCER", desc: "LLM cross-validates analyzer predictions against response differentials — filters noise, only structurally confirmed vulns surface" },
  { num: "07", title: "NARRATOR", desc: "Transforms confirmed exploits into plain-English attacker narratives — exactly how a threat actor would breach the system" },
  { num: "08", title: "RISK SCORER", desc: "CVSS-style classification assigns Critical / High / Medium / Low severity with full evidence chain to every confirmed VulnReport" }
]

const features = [
  { title: "Contextual Payload Generation", desc: "LLM reads endpoint structure and builds targeted payloads — not wordlists" },
  { title: "Chained Exploit Engine", desc: "Findings from Step N auto-inject into Step N+1 via chain_builder — multi-hop attacks, automated" },
  { title: "Multi-Role RBAC Testing", desc: "Parallel sessions across every user role — forced browsing and privilege escalation caught automatically" },
  { title: "False Positive Elimination", desc: "Every finding cross-validated by LLM against HTTP response differentials before surfacing" },
  { title: "Live Agent Transparency", desc: "SSE stream exposes every agent decision — hypotheses, payloads, and verdicts in real time" },
  { title: "Narrative-Grade Reports", desc: "Not CVE IDs. Full attacker stories — what broke, how, and exactly what an adversary would do next" }
]

function FadeUp({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

export default function MarketingPage() {
  const [dots, setDots] = useState<any[]>([])

  useEffect(() => {
    setDots(
      Array.from({ length: 120 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        type: Math.random() > 0.8 ? ["critical", "high", "medium", "low"][Math.floor(Math.random() * 4)] : "normal"
      }))
    )
  }, [])

  return (
    <div className="bg-bg text-white font-sans min-h-screen relative overflow-x-hidden selection:bg-accent selection:text-white">
      <AnimatedNoise opacity={0.04} className="z-0 mix-blend-overlay fixed inset-0 pointer-events-none" />

      {/* Sticky Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-4 md:px-8 bg-bg/80 backdrop-blur border-b border-border">
        <div className="font-mono text-xl font-bold tracking-tighter">VEGA</div>
        <div className="hidden md:flex items-center gap-6 text-xs font-mono tracking-widest">
          <a href="#how-it-works" className="text-muted-foreground hover:text-white transition-colors">HOW IT WORKS</a>
          <a href="#features" className="text-muted-foreground hover:text-white transition-colors">FEATURES</a>
          <a href="#findings" className="text-muted-foreground hover:text-white transition-colors">FINDINGS</a>
          <Link href="/scan" className="bg-white text-black px-4 py-2 hover:bg-accent hover:text-white transition-colors font-bold border border-white hover:border-accent">
            /scan
          </Link>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative w-full min-h-screen flex flex-col justify-center border-b border-border pt-20">
        {/* Animated dot matrix background */}
        <div className="absolute inset-0 z-0 opacity-40 mix-blend-screen pointer-events-none overflow-hidden">
          <svg viewBox="0 0 100 100" className="w-[150vw] h-[150vh] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform scale-150">
            {dots.map(dot => (
              <motion.circle
                key={dot.id}
                cx={`${dot.x}%`}
                cy={`${dot.y}%`}
                r="0.15"
                initial={{ opacity: 0.1 }}
                animate={{ opacity: [0.1, 0.8, 0.1] }}
                transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
                className={`
                  ${dot.type === "critical" ? "fill-critical" : ""}
                  ${dot.type === "high" ? "fill-high" : ""}
                  ${dot.type === "medium" ? "fill-medium" : ""}
                  ${dot.type === "low" ? "fill-low" : ""}
                  ${dot.type === "normal" ? "fill-surface" : ""}
                `}
              />
            ))}
          </svg>
        </div>

        <div className="container mx-auto px-6 md:px-12 z-10 flex flex-col items-center justify-center text-center h-full pt-12 pb-32">
            
            <FadeUp>
              <div className="flex justify-center mb-8 drop-shadow-[0_0_35px_rgba(255,255,255,0.2)] md:drop-shadow-[0_0_60px_rgba(255,255,255,0.3)] hover:drop-shadow-[0_0_80px_rgba(59,130,246,0.6)] transition-all duration-1000">
                <SplitFlapText text="VEGA" speed={10} />
              </div>
            </FadeUp>
            
            <FadeUp delay={0.2}>
              <div className="flex gap-2 justify-center text-sm md:text-base font-mono text-muted-foreground uppercase mb-6 border-b border-accent/30 pb-2">
                <ScrambleText text="AI-powered security testing" duration={1.2} delayMs={500} />
              </div>
            </FadeUp>
            
            <FadeUp delay={0.3}>
              <h1 className="text-4xl md:text-6xl font-bold leading-[1.1] tracking-tight max-w-4xl mx-auto">
                Find vulnerabilities before attackers do.
              </h1>
            </FadeUp>
            
            <FadeUp delay={0.5}>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto font-light mt-6">
                VEGA scans your website, finds vulnerabilities, and shows how they can be exploited — with clear insights and simple reports.
              </p>
            </FadeUp>
            
            <FadeUp delay={0.7}>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 font-mono text-sm tracking-widest w-full">
                <Link href="/scan" className="w-full sm:w-auto bg-accent text-white px-8 py-4 hover:bg-white hover:text-black transition-all font-bold text-center border border-accent hover:border-white shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-none">
                  Start Scan →
                </Link>
                <Link href="/report" className="w-full sm:w-auto px-8 py-4 text-muted-foreground hover:text-white transition-all text-center border border-transparent hover:border-border">
                  View Report →
                </Link>
              </div>
            </FadeUp>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-32 border-b border-border">
        <div className="container mx-auto px-6 md:px-12">
          <FadeUp>
            <div className="font-mono text-xs text-muted-foreground mb-4 uppercase tracking-widest">// UNDER THE HOOD</div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-16">An eight-phase LLM-powered attack pipeline.</h2>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-0 border border-border md:rounded-lg overflow-hidden group">
            {phases.map((phase, i) => (
              <FadeUp key={phase.num} delay={0.1 * i}>
                <div className="relative border-b md:border-b-0 md:border-r border-border p-6 md:p-8 h-full bg-surface transition-all duration-300 hover:bg-white/5 hover:scale-105 hover:z-10 group-hover:opacity-50 hover:!opacity-100 flex flex-col gap-4">
                  <div className="text-accent font-mono text-sm border-b border-accent/30 pb-2 mb-2 inline-block shadow-[0_1px_0_rgba(59,130,246,1)]">{phase.num}</div>
                  <h3 className="font-bold text-lg">{phase.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{phase.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-32 border-b border-border bg-black">
        <div className="container mx-auto px-6 md:px-12">
          <FadeUp>
            <div className="flex flex-col items-center text-center">
              <div className="font-mono text-xs text-muted-foreground mb-4 uppercase tracking-widest">// WHAT MAKES VEGA DIFFERENT</div>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-16 max-w-2xl">Built to attack.<br/><span className="text-accent">Not just scan.</span></h2>
            </div>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <FadeUp key={i} delay={0.1 * (i % 3)}>
                <div className="border border-[#1f1f1f] bg-[#111111] p-8 h-full transition-all duration-300 hover:border-muted-foreground hover:-translate-y-1">
                  <div className="w-8 h-8 bg-bg border border-border flex items-center justify-center font-mono text-xs text-muted-foreground mb-6">0{i+1}</div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-sm">{feature.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* SAMPLE VULNERABILITY */}
      <section id="findings" className="py-32 border-b border-border bg-bg relative overflow-hidden">
        {/* Glow behind the sample card */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-high/10 blur-[100px] pointer-events-none rounded-full" />
        
        <div className="container mx-auto px-6 md:px-12 relative z-10 mb-12">
          <FadeUp>
            <div className="font-mono text-xs text-muted-foreground mb-4 uppercase tracking-widest">// SAMPLE FINDING</div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight max-w-2xl">Every finding tells <br className="hidden md:block"/>the full story.</h2>
          </FadeUp>
        </div>

        <div className="container mx-auto px-6 md:px-12 max-w-4xl">
          <FadeUp delay={0.2}>
            <div className="border border-border bg-surface flex flex-col font-mono shadow-2xl">
              <div className="p-4 flex gap-4 md:items-center flex-col md:flex-row border-b border-border bg-bg/50">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 bg-high text-high`} />
                  <span className={`font-bold text-high`}>HIGH</span>
                </div>
                <div className="text-lg">IDOR — Insecure Direct Object Reference</div>
                <div className="md:ml-auto text-xs text-muted-foreground flex gap-4 items-center">
                  <span className="font-sans px-2 py-1 bg-bg border border-border">FP: 0.15</span>
                  <span>VULN-REQ-092</span>
                </div>
              </div>
              
              <div className="p-6 text-muted-foreground text-sm leading-relaxed font-sans border-b border-border bg-[#111111]">
                Invoice retrieval endpoint lacks ownership validation. By sequentially iterating the 'id' parameter after a valid login, a standard user can access billing information for other organizations and exfiltrate PII.
              </div>
              
              <div className="p-6 bg-bg text-xs border-b border-border flex items-center overflow-x-auto whitespace-nowrap">
                <span className="text-muted-foreground mr-4">CHAIN:</span>
                <span className="text-accent hover:text-white transition-colors cursor-crosshair">POST /api/login</span>
                <span className="text-muted-foreground mx-3">→</span>
                <span className="text-white hover:text-white transition-colors cursor-crosshair">JWT extracted</span>
                <span className="text-muted-foreground mx-3">→</span>
                <span className="text-critical drop-shadow-[0_0_8px_rgba(239,68,68,0.4)] cursor-crosshair">GET /api/users/2</span>
                <span className="text-muted-foreground mx-3">→</span>
                <span className="text-high cursor-crosshair">PII disclosed</span>
              </div>

              <div className="p-0 bg-black text-xs">
                <div className="p-2 border-b border-border/50 text-muted-foreground px-6 flex justify-between bg-[#0a0a0a]">
                  <span>EVIDENCE SNIPPET [TERMINAL STDOUT]</span>
                  <span>raw_response.json</span>
                </div>
                <pre className="p-6 overflow-x-auto text-medium/80 font-mono leading-loose">
{`HTTP/1.1 200 OK
Content-Type: application/json
Duration: 104ms

{
  "org_id": "org_9x8f7",
  "billing_contact": "admin@competitor.com",
  "last_payment_method": "Visa **** 4242",
  "invoice_amount": 14999.00
}`}
                </pre>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* CTA FOOTER STRIP */}
      <section className="bg-[#111111] py-24 border-t border-b border-border flex flex-col items-center justify-center text-center px-6">
        <FadeUp>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Your app is running. Is it safe?</h2>
          <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto font-light">VEGA finds what static scanners miss.</p>
          <Link href="/scan" className="inline-block bg-accent text-white px-8 py-5 text-sm font-bold tracking-widest font-mono hover:bg-white hover:text-black transition-colors focus:ring-4 focus:ring-accent/50 outline-none">
            SCAN YOUR APP NOW →
          </Link>
          <div className="mt-16 text-xs text-muted-foreground font-mono opacity-50 tracking-widest">
            // Built at hackathon speed. Powered by LangGraph + LLaMA 3.3 via Groq + Playwright + HTTPX + FastAPI.
          </div>
        </FadeUp>
      </section>
    </div>
  )
}

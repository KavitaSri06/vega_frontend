"use client"

import { useState } from "react"
import { ScrambleText } from "@/components/scramble-text"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { mockVulns } from "@/lib/mock-data"
import { ChevronDown } from "lucide-react"

export default function VulnsPage() {
  const [filter, setFilter] = useState("ALL")
  
  const severities = ["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"]
  
  const filtered = filter === "ALL" 
    ? mockVulns 
    : mockVulns.filter(v => v.severity === filter)

  return (
    <div className="flex flex-col h-full bg-bg font-mono text-white p-6 gap-6">
      <div className="border-b border-border pb-4">
        <h1 className="text-3xl font-bold tracking-tighter">
          <ScrambleText text="VULNERABILITY REPORT" duration={1.2} />
        </h1>
      </div>

      <div className="flex gap-4 border-b border-border pb-4">
        {severities.map(s => {
          const isActive = s === filter
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 text-sm transition-all border-l-2 outline-none ${
                isActive 
                  ? "border-accent text-white bg-surface" 
                  : "border-transparent text-muted-foreground hover:text-white"
              }`}
            >
              {s}
            </button>
          )
        })}
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-4 pb-12">
        {filtered.length === 0 ? (
          <div className="text-muted-foreground italic my-8">
            // SCAN CLEAN — NO VULNERABILITIES DETECTED
          </div>
        ) : (
          filtered.map(vuln => {
            const sevColor = 
              vuln.severity === "CRITICAL" ? "bg-critical text-critical" :
              vuln.severity === "HIGH" ? "bg-high text-high" :
              vuln.severity === "MEDIUM" ? "bg-medium text-medium" : "bg-low text-low"
              
            return (
              <div key={vuln.id} className="border border-border bg-surface flex flex-col">
                <div className="p-4 flex gap-4 md:items-center flex-col md:flex-row border-b border-border">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 ${sevColor.split(' ')[0]} brightness-150`} />
                    <span className={`font-bold ${sevColor.split(' ')[1]}`}>{vuln.severity}</span>
                  </div>
                  <div className="text-lg">{vuln.type}</div>
                  <div className="ml-auto text-xs text-muted-foreground flex gap-4 items-center">
                    <span className="font-sans px-2 py-1 bg-bg/50 border border-border">FP: {vuln.fp_score}</span>
                    <span>{vuln.id}</span>
                  </div>
                </div>
                
                <div className="p-4 text-muted-foreground text-sm leading-relaxed">
                  {vuln.narrative}
                </div>
                
                <Collapsible className="border-t border-border bg-bg/50">
                  <CollapsibleTrigger className="w-full p-4 flex justify-between items-center text-sm text-white/70 hover:text-white hover:bg-surface/50 transition-colors">
                    <span>EVIDENCE DETAILS</span>
                    <ChevronDown className="w-4 h-4" />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="p-4 border-t border-border font-mono text-xs text-accent whitespace-pre-wrap leading-loose">
                    {vuln.evidence}
                  </CollapsibleContent>
                </Collapsible>
                
                <div className="p-4 bg-bg text-xs border-t border-border flex items-center overflow-x-auto">
                  <span className="text-muted-foreground mr-3">CHAIN:</span>
                  {vuln.chain.map((c, i) => (
                    <div key={i} className="flex items-center whitespace-nowrap">
                      <span className={i === 0 ? "text-accent" : i === vuln.chain.length - 1 ? "text-critical" : "text-white"}>
                        {c}
                      </span>
                      {i < vuln.chain.length - 1 && (
                        <span className="text-muted-foreground mx-2">→</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

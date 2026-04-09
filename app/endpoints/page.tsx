"use client"

import { useState } from "react"
import { mockEndpoints } from "@/lib/mock-data"

export default function EndpointsPage() {
  const [search, setSearch] = useState("")
  
  const filtered = mockEndpoints.filter(e => 
    e.path.toLowerCase().includes(search.toLowerCase()) || 
    e.params.some(p => p.toLowerCase().includes(search.toLowerCase()))
  )

  const distinctPaths = new Set(mockEndpoints.map(e => e.path)).size
  const totalParams = mockEndpoints.reduce((acc, curr) => acc + curr.params.length, 0)

  return (
    <div className="flex flex-col h-full bg-bg font-mono text-white p-6 gap-6">
      <div className="border-b border-border pb-4 flex justify-between items-end">
        <h1 className="text-3xl font-bold tracking-tighter">ATTACK SURFACE MAP</h1>
      </div>

      <div className="flex gap-4">
        <div className="bg-surface border border-border p-3 px-6 flex-1 flex items-center justify-between">
          <span className="text-muted-foreground text-xs">TOTAL ENDPOINTS</span>
          <span className="text-xl text-accent">{mockEndpoints.length}</span>
        </div>
        <div className="bg-surface border border-border p-3 px-6 flex-1 flex items-center justify-between">
          <span className="text-muted-foreground text-xs">UNIQUE PATHS</span>
          <span className="text-xl text-medium">{distinctPaths}</span>
        </div>
        <div className="bg-surface border border-border p-3 px-6 flex-1 flex items-center justify-between">
          <span className="text-muted-foreground text-xs">PARAMETERS MAP</span>
          <span className="text-xl text-high">{totalParams}</span>
        </div>
      </div>

      <div className="flex items-center border border-border bg-surface px-4 py-2 w-full max-w-sm focus-within:border-accent transition-colors">
        <span className="text-muted-foreground text-xs mr-3">FILTER //</span>
        <input 
          type="text" 
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="bg-transparent outline-none flex-1 py-1 text-sm text-white"
          placeholder="/api/users"
        />
      </div>

      <div className="flex-1 overflow-x-auto border border-border bg-surface">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-bg border-b border-border">
            <tr>
              <th className="px-6 py-4 font-normal">Method</th>
              <th className="px-6 py-4 font-normal">Target Path</th>
              <th className="px-6 py-4 font-normal">Status</th>
              <th className="px-6 py-4 font-normal">Parameters Discovered</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((ep, i) => {
              const mColor = 
                ep.method === "GET" ? "text-accent border-accent bg-accent/10" :
                ep.method === "POST" ? "text-low border-low bg-low/10" :
                ep.method === "PUT" ? "text-medium border-medium bg-medium/10" :
                ep.method === "DELETE" ? "text-critical border-critical bg-critical/10" : "text-white border-white bg-white/10"
                
              return (
                <tr key={i} className={`border-b border-border/50 transition-colors hover:bg-white/5 ${i % 2 === 0 ? "bg-[#0a0a0a]" : "bg-[#111111]"}`}>
                  <td className="px-6 py-3">
                    <span className={`inline-block px-2 py-0.5 border text-[10px] w-16 text-center ${mColor}`}>
                      {ep.method}
                    </span>
                  </td>
                  <td className="px-6 py-3 font-bold">{ep.path}</td>
                  <td className="px-6 py-3">
                    <span className={`${ep.status >= 400 ? "text-high" : ep.status >= 300 ? "text-medium" : "text-low"}`}>
                      {ep.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-muted-foreground text-xs flex gap-2 flex-wrap">
                    {ep.params.length === 0 ? "-" : ep.params.map(p => (
                      <span key={p} className="bg-bg border border-border px-1">?{p}</span>
                    ))}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

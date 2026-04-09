"use client"

import { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Scan, ShieldAlert, Network, FileText } from "lucide-react"

export function VegaLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  if (pathname === "/") {
    return <main className="bg-bg text-foreground min-h-screen">{children}</main>
  }

  const navItems = [
    { name: "HOME", path: "/", icon: Home },
    { name: "SCAN", path: "/scan", icon: Scan },
    { name: "VULNS", path: "/vulns", icon: ShieldAlert },
    { name: "ENDPOINTS", path: "/endpoints", icon: Network },
    { name: "REPORT", path: "/report", icon: FileText },
  ]

  return (
    <div className="flex h-screen bg-[#0a0a0a] text-foreground font-mono overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[200px] flex flex-col bg-[#111111] border-r border-[#1f1f1f] h-full fixed top-0 left-0 z-50">
        <div className="p-6">
          <h1 className="text-3xl font-bold tracking-tighter text-white">VEGA</h1>
          <p className="text-xs text-muted-foreground mt-1">v0.1-alpha</p>
        </div>

        <nav className="flex-1 mt-6 px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.path
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 mb-1 text-sm transition-colors relative ${
                  isActive 
                    ? "text-white bg-white/5" 
                    : "text-muted-foreground hover:text-white hover:bg-white/5"
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent shadow-[0_0_8px_var(--color-accent)]" />
                )}
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-6 border-t border-[#1f1f1f] mt-auto">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 rounded-full bg-low relative">
              <div className="absolute inset-0 bg-low rounded-full animate-ping opacity-50" />
            </div>
            API localhost:8000
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-[200px] h-full overflow-y-auto relative">
        {children}
      </main>
    </div>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuthStore } from "@/lib/stores/auth-store"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Map,
  BookOpen,
  CheckSquare,
  BarChart2,
  Settings,
  LogOut,
  Brain,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Map, label: "Learning Paths", href: "/workflows" },
  { icon: BookOpen, label: "Active Lessons", href: "/lessons" },
  { icon: CheckSquare, label: "Practice", href: "/practice" },
  { icon: BarChart2, label: "Progress", href: "/progress" },
  { icon: Settings, label: "Settings", href: "/settings" },
]

export function DashboardSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuthStore()
  const [isCollapsed, setIsCollapsed] = useState(false)

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 border-r bg-card transition-all duration-300 flex flex-col",
        isCollapsed ? "w-20" : "w-64",
      )}
    >
      <div className="p-6 flex items-center justify-between">
        <Link href="/dashboard" className={cn("flex items-center gap-2", isCollapsed && "justify-center")}>
          <div className="bg-primary p-1.5 rounded-lg shrink-0">
            <Brain className="h-6 w-6 text-primary-foreground" />
          </div>
          {!isCollapsed && <span className="text-xl font-bold tracking-tight">AdaptLearn</span>}
        </Link>
        <Button variant="ghost" size="icon" className="hidden md:flex" onClick={() => setIsCollapsed(!isCollapsed)}>
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg transition-all font-medium",
                isActive
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                isCollapsed && "justify-center px-0",
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!isCollapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 mt-auto border-t">
        <div className={cn("flex items-center gap-3 p-2", isCollapsed && "justify-center")}>
          <Avatar className="h-9 w-9 border">
            <AvatarImage src={`https://avatar.vercel.sh/${user?.email}`} />
            <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{user?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          className={cn(
            "w-full mt-2 text-destructive hover:text-destructive hover:bg-destructive/10",
            isCollapsed && "px-0",
          )}
          onClick={() => logout()}
        >
          <LogOut className="h-5 w-5 mr-3" />
          {!isCollapsed && <span className="font-bold">Logout</span>}
        </Button>
      </div>
    </aside>
  )
}

"use client"

import React from 'react'
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  CheckSquare,
  Bot,
  BarChart3,
  Layers,
  Sparkles
} from 'lucide-react'

export type NavTab = 'overview' | 'team' | 'projects' | 'tasks' | 'agent' | 'reports'

interface SidebarProps {
  activeTab: NavTab
  setActiveTab: (tab: NavTab) => void
  taskCount?: number
  teamHealth?: {
    overallUtilization: number
    totalAllocated: number
    totalCapacity: number
    overloadedCount: number
    atRiskProjectsCount: number
  }
}

export function Sidebar({
  activeTab,
  setActiveTab,
  taskCount = 8,
  teamHealth
}: SidebarProps) {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'team', label: 'Workforce', icon: <Users className="w-4 h-4" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'tasks', label: 'Tasks', icon: <Layers className="w-4 h-4" />, badge: taskCount },
    { id: 'agent', label: 'AI Agent', icon: <Bot className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" /> }
  ]

  const utilizationPercent = teamHealth?.overallUtilization ?? 53
  const allocatedHours = teamHealth?.totalAllocated ?? 230
  const capacityHours = teamHealth?.totalCapacity ?? 430

  return (
    <aside className="w-64 bg-[#0F2231] text-white flex flex-col justify-between shrink-0 h-screen sticky top-0 border-r border-[#1B364D] select-none z-30">
      {/* Top Brand & Navigation */}
      <div className="p-5 space-y-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 px-1 py-1">
          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center font-bold text-white text-base shadow-sm">
            O
          </div>
          <div>
            <div className="font-bold text-base tracking-tight leading-none text-white">
              Orchestr
            </div>
            <div className="text-[9px] tracking-[0.25em] text-teal-300/80 font-bold uppercase mt-1">
              OPERATIONS
            </div>
          </div>
        </div>

        {/* Workspace Nav Section */}
        <div className="space-y-1">
          <div className="text-[10px] tracking-wider uppercase font-semibold text-slate-400/90 px-3 mb-2">
            WORKSPACE
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-white/10 text-white border border-white/15 shadow-sm font-semibold'
                      : 'text-slate-300/80 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={isActive ? 'text-teal-300' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="h-5 min-w-5 px-1.5 rounded-full bg-white text-[#0F2231] text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Section: Monthly Capacity Widget & Manager Profile */}
      <div className="p-4 space-y-4 border-t border-[#1B364D]/60 bg-[#0C1C29]">
        {/* Capacity Widget */}
        <div className="p-3 rounded-xl bg-[#132A3C] border border-[#1E3F5A] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300 text-[11px]">September capacity</span>
            <span className="font-bold text-white text-xs">{utilizationPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#0A1A26] rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, utilizationPercent)}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400 leading-tight">
            {allocatedHours} of {capacityHours} hours scheduled across the team.
          </p>
        </div>

        {/* Manager User Profile */}
        <div className="flex items-center gap-3 px-1 pt-1">
          <div className="w-8 h-8 rounded-full bg-[#18364E] border border-white/15 flex items-center justify-center text-[11px] font-bold text-teal-300">
            JM
          </div>
          <div className="truncate">
            <div className="text-xs font-semibold text-white truncate">Jordan Morgan</div>
            <div className="text-[10px] text-slate-400 truncate">Delivery Operations</div>
          </div>
        </div>
      </div>
    </aside>
  )
}

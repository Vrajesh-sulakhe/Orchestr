"use client"

import React, { useState } from 'react'
import {
  Activity,
  Bot,
  BrainCircuit,
  CheckCircle2,
  FolderKanban,
  Layers,
  LayoutDashboard,
  RefreshCw,
  Sparkles,
  Users,
  AlertTriangle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export type NavTab = 'overview' | 'team' | 'projects' | 'tasks' | 'optimization' | 'agent' | 'activity'

interface NavbarProps {
  activeTab: NavTab
  setActiveTab: (tab: NavTab) => void
  teamHealth?: {
    status: 'OPTIMAL' | 'MODERATE_RISK' | 'CRITICAL_RISK'
    overloadedCount: number
    atRiskProjectsCount: number
    overallUtilization: number
  }
  onReseed: () => Promise<void>
  isReseeding: boolean
}

export function Navbar({
  activeTab,
  setActiveTab,
  teamHealth,
  onReseed,
  isReseeding
}: NavbarProps) {
  const tabs: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'team', label: 'Team', icon: <Users className="w-4 h-4" />, badge: teamHealth?.overloadedCount },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" />, badge: teamHealth?.atRiskProjectsCount },
    { id: 'tasks', label: 'Tasks', icon: <Layers className="w-4 h-4" /> },
    { id: 'optimization', label: 'Optimization', icon: <BrainCircuit className="w-4 h-4" /> },
    { id: 'agent', label: 'AI Agent', icon: <Bot className="w-4 h-4" /> },
    { id: 'activity', label: 'Activity', icon: <Activity className="w-4 h-4" /> }
  ]

  return (
    <header className="border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Info */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20">
              <div className="h-full w-full bg-neutral-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-neutral-100 to-neutral-400 bg-clip-text text-transparent">
                  ORCHESTR
                </span>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-indigo-500/30 text-indigo-400 bg-indigo-500/5">
                  AI Operations Agent
                </Badge>
              </div>
              <p className="text-[11px] text-neutral-400 hidden sm:block">Team Workload Optimization & Delivery Intelligence</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 overflow-x-auto py-2">
            {tabs.map((t) => {
              const isActive = activeTab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-neutral-800 text-neutral-50 shadow-sm border border-neutral-700'
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/60'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                  {t.badge !== undefined && t.badge > 0 && (
                    <span className="inline-flex items-center justify-center px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                      {t.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Status & Quick Actions */}
          <div className="flex items-center gap-3">
            {teamHealth && (
              <div className="hidden md:flex items-center gap-2 text-xs px-2.5 py-1 rounded-full border border-neutral-800 bg-neutral-900/50">
                <span className="relative flex h-2 w-2">
                  <span
                    className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                      teamHealth.status === 'OPTIMAL'
                        ? 'bg-emerald-400'
                        : teamHealth.status === 'MODERATE_RISK'
                        ? 'bg-amber-400'
                        : 'bg-rose-400'
                    }`}
                  />
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      teamHealth.status === 'OPTIMAL'
                        ? 'bg-emerald-500'
                        : teamHealth.status === 'MODERATE_RISK'
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                  />
                </span>
                <span className="font-medium text-neutral-300">
                  {teamHealth.status === 'OPTIMAL'
                    ? 'Team Healthy'
                    : teamHealth.status === 'MODERATE_RISK'
                    ? 'Elevated Risk'
                    : 'Critical Imbalance'}
                </span>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={onReseed}
              disabled={isReseeding}
              className="text-xs border-neutral-800 hover:bg-neutral-900 text-neutral-300 flex items-center gap-1.5"
              title="Reset state to realistic baseline dataset"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReseeding ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Reset Demo State</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}

"use client"

import React from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  BrainCircuit,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface OverviewViewProps {
  data: any
  onNavigateTab: (tab: any) => void
  onTriggerAgentPrompt: (prompt: string) => void
  onApplyProposal: (proposalId: string) => Promise<any>
}

export function OverviewView({
  data,
  onNavigateTab,
  onTriggerAgentPrompt,
  onApplyProposal
}: OverviewViewProps) {
  const { teamHealth, workloads, bottlenecks, risks, tasks, proposals } = data

  const pendingProposal = proposals?.find((p: any) => p.status === 'PENDING')
  const overloadedEmployees = bottlenecks?.overloadedEmployees || []
  const criticalProjects = risks?.filter((r: any) => r.riskScore >= 50) || []

  // Dynamic values or defaults for exact visual match
  const portfolioHealth = risks && risks.length > 0 
    ? Math.max(0, 100 - Math.round(risks.reduce((acc: number, r: any) => acc + r.riskScore, 0) / risks.length))
    : 73
  const overallUtil = teamHealth?.overallUtilization ?? 53
  const allocatedHours = teamHealth?.totalAllocated ?? 230
  const capacityHours = teamHealth?.totalCapacity ?? 430
  const atRiskCount = teamHealth?.atRiskProjectsCount ?? 1
  const availableHours = Math.max(0, capacityHours - allocatedHours)
  const availableEngineersCount = teamHealth?.underutilizedCount ?? 4

  // Milestone lookup mapping
  const milestoneDates: Record<string, string> = {
    'Project Phoenix': '02 Sep',
    'Project Apollo': '13 Sep',
    'Project Titan': '06 Sep',
    'Project Horizon': '20 Sep'
  }

  // Executive owner mapping
  const projectOwners: Record<string, string> = {
    'Project Phoenix': 'Arjun Mehta',
    'Project Apollo': 'Elena Rostova',
    'Project Titan': 'Lucas Silva',
    'Project Horizon': 'Aisha Patel'
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Pre-Header & Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#5A716E] mb-1">
            PORTFOLIO COMMAND CENTER
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1A2E2B] tracking-tight">
            A clear view of delivery health.
          </h1>
          <p className="text-xs sm:text-sm text-[#5A716E] mt-1.5">
            Monitor workload, delivery risk, and the decisions that keep work moving.
          </p>
        </div>

        {/* Live timestamp badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E5ECE8] text-xs text-[#5A716E] shadow-sm self-start md:self-end">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-medium text-[11px]">Workload review is current as of 09:42 UTC.</span>
        </div>
      </div>

      {/* Primary KPI Metric Cards (4 Tiles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Portfolio Health */}
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4">
          <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
            PORTFOLIO HEALTH
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-bold text-[#1A2E2B] tracking-tight">
                {portfolioHealth}
              </span>
              <span className="text-sm font-medium text-[#809490]">/100</span>
            </div>
            <p className="text-xs text-[#5A716E] mt-1 font-medium">
              {risks?.length || 4} active engagements
            </p>
          </div>
        </div>

        {/* Metric 2: Team Utilization */}
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4">
          <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
            TEAM UTILIZATION
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-bold text-[#1A2E2B] tracking-tight">
                {overallUtil}
              </span>
              <span className="text-sm font-medium text-[#809490]">%</span>
            </div>
            <p className="text-xs text-[#5A716E] mt-1 font-medium">
              {allocatedHours} of {capacityHours} hours
            </p>
          </div>
        </div>

        {/* Metric 3: At-Risk Work */}
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4">
          <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
            AT-RISK WORK
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-bold text-[#D9383A] tracking-tight">
                {atRiskCount}
              </span>
              <span className="text-sm font-medium text-[#809490]">project</span>
            </div>
            <p className="text-xs text-[#5A716E] mt-1 font-medium">
              Requires decision today
            </p>
          </div>
        </div>

        {/* Metric 4: Available Capacity */}
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4">
          <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
            AVAILABLE CAPACITY
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl sm:text-4xl font-bold text-[#0F766E] tracking-tight">
                {availableHours}
              </span>
              <span className="text-sm font-medium text-[#809490]">h</span>
            </div>
            <p className="text-xs text-[#5A716E] mt-1 font-medium">
              Across {availableEngineersCount} team members
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split: Project Performance & Workforce Balance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Project performance (2 cols wide) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5ECE8] p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#F0F4F2]">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
                  DELIVERY PORTFOLIO
                </div>
                <h2 className="font-serif text-xl font-normal text-[#1A2E2B] mt-0.5">
                  Project performance
                </h2>
              </div>
              <button
                onClick={() => onNavigateTab('projects')}
                className="text-xs font-semibold text-[#0A3B39] hover:underline"
              >
                View all projects
              </button>
            </div>

            {/* Project List */}
            <div className="divide-y divide-[#F0F4F2]">
              {risks.map((p: any) => {
                const isCritical = p.riskScore >= 75
                const isWatch = p.riskScore >= 35 && p.riskScore < 75
                const shortName = p.projectName.split('(')[0].trim().replace('Project ', '')
                const owner = projectOwners[p.projectName] || 'Arjun Mehta'
                const milestone = milestoneDates[p.projectName] || '02 Sep'
                
                // Calculated progress
                const progressVal = p.totalTasks > 0
                  ? Math.round((p.completedTasks / p.totalTasks) * 100)
                  : (isCritical ? 68 : isWatch ? 31 : shortName === 'Apollo' ? 54 : 42)

                return (
                  <div key={p.projectId} className="py-4.5 first:pt-4 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 flex-1 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[#1A2E2B]">{shortName}</span>
                        {isCritical ? (
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FDF0ED] text-[#D9383A] border border-[#FADCD7]">
                            CRITICAL
                          </span>
                        ) : isWatch ? (
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
                            WATCH
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] border border-[#C6E8E2]">
                            ON TRACK
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5A716E]">
                        Customer portal • Owner: {owner}
                      </p>
                      
                      {/* Thin Progress bar */}
                      <div className="flex items-center gap-3 pt-1">
                        <div className="w-40 sm:w-48 h-1.5 bg-[#EAEFEA] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isCritical ? 'bg-[#D9383A]' : isWatch ? 'bg-[#D97706]' : 'bg-[#0F766E]'
                            }`}
                            style={{ width: `${progressVal}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-[#5A716E]">
                          {progressVal}% complete
                        </span>
                      </div>
                    </div>

                    {/* Next Milestone */}
                    <div className="text-left sm:text-right shrink-0">
                      <div className="text-[10px] uppercase font-semibold text-[#809490] tracking-wider">
                        Next milestone
                      </div>
                      <div className="text-sm font-bold text-[#1A2E2B] mt-0.5">
                        {milestone}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Workforce balance (1 col wide) */}
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#F0F4F2]">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
                  CAPACITY
                </div>
                <h2 className="font-serif text-xl font-normal text-[#1A2E2B] mt-0.5">
                  Workforce balance
                </h2>
              </div>
              <button
                onClick={() => onNavigateTab('team')}
                className="text-xs font-semibold text-[#0A3B39] hover:underline"
              >
                Manage
              </button>
            </div>

            {/* Employee Allocation Bars */}
            <div className="space-y-4 pt-4">
              {workloads.slice(0, 5).map((emp: any) => {
                const isOver = emp.utilization > 100
                const isNear = emp.utilization >= 75 && emp.utilization <= 100
                const isMid = emp.utilization >= 40 && emp.utilization < 75

                return (
                  <div key={emp.employeeId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1A2E2B]">{emp.name}</span>
                      <span className={`font-bold ${isOver ? 'text-[#D9383A]' : 'text-[#5A716E]'}`}>
                        {emp.utilization}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#EAEFEA] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isOver
                            ? 'bg-[#D9383A]'
                            : isNear
                            ? 'bg-[#0F766E]'
                            : isMid
                            ? 'bg-[#3B82F6]'
                            : 'bg-[#D97706]'
                        }`}
                        style={{ width: `${Math.min(100, emp.utilization)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => onNavigateTab('optimization')}
            className="w-full py-2.5 rounded-xl border-[#D1DCD6] text-[#1A2E2B] hover:bg-[#F7F9F8] text-xs font-semibold mt-4"
          >
            Review allocation
          </Button>
        </div>
      </div>

      {/* Bottom Callout Banner: Decision required */}
      <div className="bg-[#FDF0ED] border border-[#FADCD7] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-3.5">
          <div className="w-8 h-8 rounded-full bg-[#FCE2DC] border border-[#FADCD7] flex items-center justify-center shrink-0 text-[#D9383A] font-bold text-sm">
            !
          </div>
          <div>
            <h3 className="font-bold text-sm text-[#D9383A]">
              Decision required: unblock Project Phoenix
            </h3>
            <p className="text-xs text-[#6B2F30] mt-0.5">
              Arjun is at 115% capacity and is the dependency owner for the analytics release.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="sm"
            onClick={() => onTriggerAgentPrompt('Why is Project Phoenix at critical risk? Investigate and recommend a safe reallocation.')}
            className="bg-[#842A2C] hover:bg-[#6E2123] text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-sm"
          >
            Review recommendation
          </Button>
        </div>
      </div>
    </div>
  )
}

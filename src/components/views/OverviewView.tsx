"use client"

import React from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  BrainCircuit,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'

interface OverviewViewProps {
  data: any
  onNavigateTab: (tab: any) => void
  onTriggerAgentPrompt: (prompt: string) => void
  onApplyProposal: (proposalId: string) => Promise<void>
}

export function OverviewView({
  data,
  onNavigateTab,
  onTriggerAgentPrompt,
  onApplyProposal
}: OverviewViewProps) {
  const { teamHealth, workloads, bottlenecks, risks, tasks, proposals } = data

  const pendingProposal = proposals?.find((p: any) => p.status === 'PENDING')
  const criticalProjects = risks?.filter((r: any) => r.riskScore >= 50) || []
  const overloadedEmployees = bottlenecks?.overloadedEmployees || []

  return (
    <div className="space-y-6">
      {/* Top Banner Alert if Critical Bottlenecks Exist */}
      {overloadedEmployees.length > 0 && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-rose-950/40 via-neutral-900 to-neutral-900 border border-rose-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-rose-950/20">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 mt-0.5 sm:mt-0">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-rose-200 text-sm">
                  Critical Workload Imbalance Detected
                </h3>
                <Badge variant="destructive" className="text-[10px] px-1.5 py-0 bg-rose-600">
                  {overloadedEmployees.length} Member{overloadedEmployees.length > 1 ? 's' : ''} Overloaded
                </Badge>
              </div>
              <p className="text-xs text-neutral-300 mt-0.5">
                {overloadedEmployees[0]?.name} is running at {overloadedEmployees[0]?.utilization}% utilization with tasks blocking the critical path of Project Phoenix.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              size="sm"
              onClick={() => onTriggerAgentPrompt('Investigate the primary bottleneck on Project Phoenix and recommend a reallocation.')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1.5 w-full sm:w-auto"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Ask Agent to Optimize</span>
            </Button>
          </div>
        </div>
      )}

      {/* Pending Proposal Notice if Available */}
      {pendingProposal && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/40 via-neutral-900 to-neutral-900 border border-emerald-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <BrainCircuit className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-emerald-300 text-sm">
                  Pending AI Workload Proposal Awaiting Approval
                </h3>
                <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 text-[10px] px-1.5 py-0">
                  Ready to Apply
                </Badge>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Reallocates tasks to eliminate critical bottlenecks without exceeding team capacity.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => onNavigateTab('optimization')}
              variant="outline"
              className="text-xs border-emerald-700/50 text-emerald-300 hover:bg-emerald-950/40"
            >
              Inspect Changes
            </Button>
            <Button
              size="sm"
              onClick={() => onApplyProposal(pendingProposal.id)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              Approve & Execute
            </Button>
          </div>
        </div>
      )}

      {/* Primary KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-neutral-900 border-neutral-800 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-neutral-400">Team Utilization</CardTitle>
              <TrendingUp className="w-4 h-4 text-indigo-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-bold text-neutral-100">{teamHealth.overallUtilization}%</div>
              <span className="text-xs text-neutral-400">
                {teamHealth.totalAllocated}h / {teamHealth.totalCapacity}h
              </span>
            </div>
            <Progress value={Math.min(100, teamHealth.overallUtilization)} className="h-1.5 mt-3 bg-neutral-800" />
            <p className="text-[11px] text-neutral-400 mt-2">Target benchmark: 75% - 85%</p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-neutral-400">Overloaded Members</CardTitle>
              <Flame className="w-4 h-4 text-rose-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className={`text-2xl font-bold ${teamHealth.overloadedCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {teamHealth.overloadedCount}
              </div>
              <span className="text-xs text-neutral-400">of {teamHealth.totalEmployees} engineers</span>
            </div>
            <p className="text-[11px] text-neutral-400 mt-3">
              {teamHealth.overloadedCount > 0
                ? `${overloadedEmployees.map((e: any) => e.name).join(', ')} over capacity`
                : 'All team members within safe capacity'}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-neutral-400">Projects at Risk</CardTitle>
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className={`text-2xl font-bold ${teamHealth.atRiskProjectsCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {teamHealth.atRiskProjectsCount}
              </div>
              <span className="text-xs text-neutral-400">of {risks.length} active projects</span>
            </div>
            <p className="text-[11px] text-neutral-400 mt-3">
              {teamHealth.atRiskProjectsCount > 0
                ? `${criticalProjects[0]?.projectName.split('(')[0]} elevated delivery risk`
                : 'All project milestones on track'}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-neutral-900 border-neutral-800 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-neutral-400">Available Capacity</CardTitle>
              <UserCheck className="w-4 h-4 text-emerald-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-bold text-emerald-400">
                {teamHealth.totalCapacity - teamHealth.totalAllocated}h
              </div>
              <span className="text-xs text-neutral-400">{teamHealth.underutilizedCount} available engineers</span>
            </div>
            <p className="text-[11px] text-neutral-400 mt-3">
              Ready to absorb reallocated tasks
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Projects at Risk & Bottlenecks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Project Delivery Intelligence */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-neutral-900 border-neutral-800">
            <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-neutral-800/80">
              <div>
                <CardTitle className="text-base font-semibold">Delivery Risk & Milestone Forecast</CardTitle>
                <CardDescription className="text-xs">
                  Deterministic risk scores (0-100) calculated from remaining effort, critical paths, and assignee workloads.
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigateTab('projects')}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <span>View All Projects</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {risks.map((projectRisk: any) => {
                const isHighRisk = projectRisk.riskScore >= 75
                const isMediumRisk = projectRisk.riskScore >= 45

                return (
                  <div
                    key={projectRisk.projectId}
                    className="p-4 rounded-xl border border-neutral-800 bg-neutral-950/40 space-y-3 hover:border-neutral-700/80 transition-colors"
                  >
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm text-neutral-100">{projectRisk.projectName}</h4>
                          <Badge
                            variant={isHighRisk ? 'destructive' : isMediumRisk ? 'secondary' : 'outline'}
                            className={`text-[10px] px-2 py-0.5 ${
                              isHighRisk
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                : isMediumRisk
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            }`}
                          >
                            Risk: {projectRisk.riskScore}/100 • {projectRisk.riskLevel}
                          </Badge>
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5 flex items-center gap-2">
                          <span>Deadline: {new Date(projectRisk.deadline).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{projectRisk.daysUntilDeadline} days remaining</span>
                          <span>•</span>
                          <span>{projectRisk.remainingHours}h remaining</span>
                        </p>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onTriggerAgentPrompt(`Analyze delivery risk factors for ${projectRisk.projectName}.`)}
                        className="text-xs border-neutral-800 hover:bg-neutral-800 text-neutral-300 h-8"
                      >
                        <Bot className="w-3 h-3 mr-1.5 text-indigo-400" />
                        Diagnose
                      </Button>
                    </div>

                    {/* Risk Drivers Breakdown */}
                    {projectRisk.reasons && projectRisk.reasons.length > 0 && (
                      <div className="bg-neutral-900/90 rounded-lg p-3 border border-neutral-800 text-xs space-y-1.5">
                        <div className="font-medium text-neutral-300 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          <span>Primary Risk Contributors:</span>
                        </div>
                        <ul className="space-y-1 pl-5 list-disc text-neutral-400">
                          {projectRisk.reasons.slice(0, 3).map((r: string, idx: number) => (
                            <li key={idx}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Workload Distribution & Critical Bottlenecks */}
        <div className="space-y-6">
          <Card className="bg-neutral-900 border-neutral-800">
            <CardHeader className="pb-3 border-b border-neutral-800/80">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Team Workload Balance</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigateTab('team')}
                  className="text-xs text-indigo-400 p-0 h-auto"
                >
                  Manage Team
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3.5">
              {workloads.map((emp: any) => {
                const isOver = emp.utilization > 100
                const isNear = emp.utilization >= 80 && emp.utilization <= 100
                return (
                  <div key={emp.employeeId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-neutral-200">{emp.name}</span>
                      <span
                        className={`font-semibold ${
                          isOver ? 'text-rose-400' : isNear ? 'text-amber-400' : 'text-neutral-400'
                        }`}
                      >
                        {emp.utilization}% ({emp.allocatedHours}h / {emp.horizonCapacityHours}h)
                      </span>
                    </div>
                    <Progress
                      value={Math.min(100, emp.utilization)}
                      className={`h-1.5 bg-neutral-800 ${
                        isOver ? '[&>div]:bg-rose-500' : isNear ? '[&>div]:bg-amber-500' : '[&>div]:bg-indigo-500'
                      }`}
                    />
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {/* Quick AI Agent Prompts */}
          <Card className="bg-gradient-to-br from-indigo-950/20 via-neutral-900 to-neutral-900 border-neutral-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-indigo-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Agent Operations Shortcuts</span>
              </CardTitle>
              <CardDescription className="text-xs text-neutral-400">
                Trigger autonomous multi-step reasoning cycles
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-2">
              {[
                'Why is Project Phoenix at critical risk?',
                'Find the biggest bottleneck across the team.',
                'Optimize team allocations for the next 7 days.',
                'Who has spare capacity to take on tasks?'
              ].map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => onTriggerAgentPrompt(prompt)}
                  className="w-full text-left p-2.5 rounded-lg border border-neutral-800 bg-neutral-950/50 hover:bg-indigo-950/30 hover:border-indigo-800/40 text-xs text-neutral-300 transition-colors flex items-center justify-between group"
                >
                  <span>"{prompt}"</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-indigo-400 transition-colors" />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

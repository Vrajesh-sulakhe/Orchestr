"use client"

import React, { useState } from 'react'
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Flame,
  Layers,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  UserCheck,
  XCircle,
  AlertCircle,
  Clock
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

interface OptimizationViewProps {
  data: any
  onRefresh: () => void
  onApplyProposal: (proposalId: string) => Promise<void>
  onRejectProposal: (proposalId: string) => Promise<void>
}

export function OptimizationView({
  data,
  onRefresh,
  onApplyProposal,
  onRejectProposal
}: OptimizationViewProps) {
  const { workloads, tasks, projects, proposals } = data

  // Simulation State
  const [simTaskId, setSimTaskId] = useState<string>(tasks[0]?.id || '')
  const [simTargetEmployeeId, setSimTargetEmployeeId] = useState<string>(workloads[1]?.employeeId || '')
  const [simulationResult, setSimulationResult] = useState<any>(null)
  const [isSimulating, setIsSimulating] = useState(false)

  // Candidate Scenarios State
  const [candidates, setCandidates] = useState<any[]>([])
  const [totalEvaluated, setTotalEvaluated] = useState<number>(0)
  const [isLoadingCandidates, setIsLoadingCandidates] = useState(false)
  const [candidateError, setCandidateError] = useState<string | null>(null)

  // Fetch candidate allocations
  const handleGenerateScenarios = async () => {
    setIsLoadingCandidates(true)
    setCandidateError(null)
    try {
      const res = await fetch('/api/optimize')
      const result = await res.json()
      if (result.scenarios) {
        setCandidates(result.scenarios)
        setTotalEvaluated(result.evaluatedCount || result.scenarios.length)
      } else if (result.error) {
        setCandidateError(result.error)
      }
    } catch (err: any) {
      setCandidateError(err.message)
    } finally {
      setIsLoadingCandidates(false)
    }
  }

  // Run What-If Simulation
  const handleRunSimulation = async () => {
    if (!simTaskId || !simTargetEmployeeId) return
    setIsSimulating(true)
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId: simTaskId, toAssigneeId: simTargetEmployeeId })
      })
      const result = await res.json()
      setSimulationResult(result)
    } catch (err: any) {
      console.error(err)
    } finally {
      setIsSimulating(false)
    }
  }

  // Create proposal from scenario or simulation
  const handleCreateProposal = async (scenarioId?: string) => {
    try {
      await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioId,
          explanation: 'Manager-triggered reallocation plan from Optimization Studio'
        })
      })
      onRefresh()
    } catch (err: any) {
      console.error(err)
    }
  }

  const pendingProposals = proposals?.filter((p: any) => p.status === 'PENDING') || []
  const pastProposals = proposals?.filter((p: any) => p.status !== 'PENDING') || []

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h2 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-indigo-400" />
            <span>Optimization Studio & Scenario Simulation</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Evaluate candidate reallocation scenarios, simulate what-if interventions, and approve state mutations.
          </p>
        </div>
        <Button
          onClick={handleGenerateScenarios}
          disabled={isLoadingCandidates}
          size="sm"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1.5"
        >
          <Cpu className="w-4 h-4" />
          <span>{isLoadingCandidates ? 'Evaluating Feasible Scenarios...' : 'Run Optimization Solver'}</span>
        </Button>
      </div>

      {/* 1. PENDING PROPOSALS SECTION (HUMAN-IN-THE-LOOP) */}
      {pendingProposals.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-neutral-100 uppercase tracking-wider">
              Pending Proposals Requiring Approval ({pendingProposals.length})
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {pendingProposals.map((proposal: any) => {
              const afterMetrics = JSON.parse(proposal.afterMetrics || '{}')
              const beforeMetrics = JSON.parse(proposal.beforeMetrics || '{}')

              return (
                <Card
                  key={proposal.id}
                  className="bg-neutral-900 border-emerald-800/60 shadow-xl shadow-emerald-950/20 overflow-hidden"
                >
                  <CardHeader className="bg-emerald-950/30 border-b border-emerald-900/40 p-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <div>
                          <CardTitle className="text-sm font-bold text-emerald-200">
                            Optimization Proposal #{proposal.id.slice(-6)}
                          </CardTitle>
                          <CardDescription className="text-xs text-neutral-400">
                            Generated at {new Date(proposal.createdAt).toLocaleTimeString()} • State Hash Verified
                          </CardDescription>
                        </div>
                      </div>
                      <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 text-xs">
                        PENDING APPROVAL
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="p-5 space-y-4">
                    <div className="text-xs text-neutral-300">
                      The AI agent and optimization solver have generated the following verified task reassignments:
                    </div>

                    {/* Changes list */}
                    <div className="space-y-2">
                      {proposal.changes.map((change: any) => {
                        const task = tasks.find((t: any) => t.id === change.taskId)
                        const from = workloads.find((w: any) => w.employeeId === change.fromAssignee)
                        const to = workloads.find((w: any) => w.employeeId === change.toAssignee)

                        return (
                          <div
                            key={change.id}
                            className="p-3 rounded-lg bg-neutral-950/80 border border-neutral-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-semibold text-neutral-100">{task?.title}</div>
                              <div className="text-neutral-500 text-[11px]">{task?.project?.name} • {task?.remainingHours}h remaining</div>
                            </div>
                            <div className="flex items-center gap-2 font-medium">
                              <span className="text-rose-400 bg-rose-950/40 px-2 py-1 rounded border border-rose-900/40">
                                {from?.name || 'Unassigned'}
                              </span>
                              <ArrowRight className="w-4 h-4 text-neutral-500" />
                              <span className="text-emerald-400 bg-emerald-950/40 px-2 py-1 rounded border border-emerald-900/40">
                                {to?.name}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* Impact Highlights */}
                    {afterMetrics.impactHighlights && (
                      <div className="p-3 bg-neutral-950/50 rounded-lg border border-neutral-800 text-xs space-y-1">
                        <div className="font-semibold text-neutral-300">Projected Outcome & Compliance:</div>
                        <ul className="list-disc list-inside space-y-0.5 text-neutral-400">
                          {afterMetrics.impactHighlights.map((h: string, idx: number) => (
                            <li key={idx}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Approval Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-2 border-t border-neutral-800">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onRejectProposal(proposal.id)}
                        className="text-xs border-neutral-700 text-neutral-400 hover:text-neutral-200"
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1 text-neutral-500" />
                        Reject Plan
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onApplyProposal(proposal.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold gap-1.5 shadow-lg shadow-emerald-900/30"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve & Apply Transaction
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* 2. MULTI-SCENARIO CANDIDATE EVALUATION MATRIX */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-neutral-100 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400" />
              <span>Multi-Scenario Optimization Matrix</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              {totalEvaluated > 0
                ? `${totalEvaluated} candidate reassignments evaluated against capacity, skills, and dependency ordering.`
                : 'Click "Run Optimization Solver" to discover and rank optimal workload reallocations.'}
            </p>
          </div>
        </div>

        {candidateError && (
          <div className="p-3 bg-rose-950/30 border border-rose-900/50 rounded-lg text-xs text-rose-300">
            {candidateError}
          </div>
        )}

        {candidates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {candidates.map((scenario) => (
              <Card
                key={scenario.id}
                className={`bg-neutral-900 border-neutral-800 flex flex-col justify-between hover:border-neutral-700 transition-all ${
                  scenario.isRecommended
                    ? 'border-indigo-500/80 shadow-xl shadow-indigo-950/30 ring-1 ring-indigo-500/50'
                    : ''
                }`}
              >
                <CardHeader className="pb-3 border-b border-neutral-800">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-neutral-100 text-sm">{scenario.title}</span>
                        {scenario.isRecommended && (
                          <Badge className="bg-indigo-600 text-white text-[10px] px-1.5 py-0">
                            ★ RECOMMENDED
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5">Scenario Rank #{scenario.rank} • Optimization Score: {scenario.score} pts</p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    {/* Before vs After Metric Comparison */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 space-y-1">
                        <div className="text-neutral-500 text-[10px] font-medium">Project Delivery Risk</div>
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-neutral-400">{scenario.beforeRiskScore}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-neutral-600" />
                          <span className="text-emerald-400">{scenario.afterRiskScore}</span>
                        </div>
                        <div className="text-[10px] text-emerald-500 font-semibold">
                          -{scenario.riskReduction} pts Risk Reduction
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 space-y-1">
                        <div className="text-neutral-500 text-[10px] font-medium">Max Team Utilization</div>
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-rose-400">{scenario.beforeMaxUtilization}%</span>
                          <ArrowRight className="w-3.5 h-3.5 text-neutral-600" />
                          <span className="text-emerald-400">{scenario.afterMaxUtilization}%</span>
                        </div>
                        <div className="text-[10px] text-emerald-500 font-semibold">
                          Balanced & Safe
                        </div>
                      </div>
                    </div>

                    {/* Constraint Verification Badges */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="outline" className="text-[9px] border-emerald-700/50 text-emerald-400 bg-emerald-950/20">
                        ✓ Skills: {scenario.skillCompliance}
                      </Badge>
                      <Badge variant="outline" className="text-[9px] border-emerald-700/50 text-emerald-400 bg-emerald-950/20">
                        ✓ Capacity: {scenario.capacityCompliance}
                      </Badge>
                      <Badge variant="outline" className="text-[9px] border-emerald-700/50 text-emerald-400 bg-emerald-950/20">
                        ✓ Dependencies: {scenario.dependencyCompliance}
                      </Badge>
                    </div>

                    {/* Rationale */}
                    <p className="text-xs text-neutral-300 bg-neutral-950/50 p-2.5 rounded-lg border border-neutral-800">
                      {scenario.explanation}
                    </p>
                  </div>

                  {/* Propose Button */}
                  <div className="pt-2 border-t border-neutral-800 flex justify-end">
                    <Button
                      size="sm"
                      onClick={() => handleCreateProposal(scenario.id)}
                      className={`text-xs gap-1.5 ${
                        scenario.isRecommended
                          ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
                          : 'border-neutral-700 text-neutral-300 hover:bg-neutral-800'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Stage as Proposal</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-xl border border-neutral-800 bg-neutral-900/50 text-center space-y-3">
            <Cpu className="w-8 h-8 text-neutral-600 mx-auto" />
            <div className="text-sm font-semibold text-neutral-300">Ready to Optimize Workload</div>
            <p className="text-xs text-neutral-500 max-w-md mx-auto">
              Run the deterministic optimization engine to evaluate qualified candidates, check skill matrices, and compute candidate scores.
            </p>
            <Button
              size="sm"
              onClick={handleGenerateScenarios}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
            >
              Run Optimization Solver
            </Button>
          </div>
        )}
      </div>

      {/* 3. INTERACTIVE WHAT-IF SIMULATION SANDBOX */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader className="border-b border-neutral-800 pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Play className="w-4 h-4 text-emerald-400" />
            <span>Interactive "What-If" Simulation Sandbox</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Test custom task reassignments in-memory without altering the database to verify skill compatibility and risk impact.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5 space-y-5">
          {/* Controls row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Select Movable Task:
              </label>
              <select
                value={simTaskId}
                onChange={(e) => setSimTaskId(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-md text-xs text-neutral-200 p-2.5 focus:outline-none focus:border-indigo-500"
              >
                {tasks.map((t: any) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.remainingHours}h) • Current: {t.assignee?.name || 'Unassigned'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                Select Target Candidate Assignee:
              </label>
              <select
                value={simTargetEmployeeId}
                onChange={(e) => setSimTargetEmployeeId(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-md text-xs text-neutral-200 p-2.5 focus:outline-none focus:border-indigo-500"
              >
                {workloads.map((w: any) => (
                  <option key={w.employeeId} value={w.employeeId}>
                    {w.name} ({w.role}) • {w.utilization}% load
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button
            onClick={handleRunSimulation}
            disabled={isSimulating}
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1.5"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isSimulating ? 'Simulating...' : 'Execute What-If Simulation'}</span>
          </Button>

          {/* Simulation Output Card */}
          {simulationResult && (
            <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-950/80 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                <h4 className="font-semibold text-xs text-neutral-200 flex items-center gap-2">
                  <span>Simulation Verdict:</span>
                  {simulationResult.isValid ? (
                    <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40 text-[10px]">
                      PASS - FEASIBLE REALLOCATION
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="text-[10px]">
                      CONSTRAINT VIOLATION
                    </Badge>
                  )}
                </h4>
              </div>

              {/* Checks */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-neutral-900 rounded-lg border border-neutral-800">
                  <div className="font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                    {simulationResult.skillCompatibility.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-400" />
                    )}
                    <span>Skill Match</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">{simulationResult.skillCompatibility.details}</p>
                </div>

                <div className="p-3 bg-neutral-900 rounded-lg border border-neutral-800">
                  <div className="font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                    {simulationResult.capacityCompatibility.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-400" />
                    )}
                    <span>Capacity Headroom</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">{simulationResult.capacityCompatibility.details}</p>
                </div>

                <div className="p-3 bg-neutral-900 rounded-lg border border-neutral-800">
                  <div className="font-semibold text-neutral-300 mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Project Risk Impact</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    Risk changes from {simulationResult.beforeMetrics.projectRiskScore} → {simulationResult.simulatedMetrics.projectRiskScore} (-{simulationResult.simulatedMetrics.riskReduction} pts)
                  </p>
                </div>
              </div>

              <div className="text-xs text-neutral-300 bg-neutral-900/60 p-3 rounded-lg border border-neutral-800">
                {simulationResult.summary}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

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
import { Button } from '@/components/ui/button'

interface OptimizationViewProps {
  data: any
  onRefresh: () => void
  onApplyProposal: (proposalId: string) => Promise<any>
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

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#5A716E] mb-1">
            OPTIMIZATION & SCENARIO PLANNING
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1A2E2B] tracking-tight">
            Solve delivery bottlenecks.
          </h1>
          <p className="text-xs sm:text-sm text-[#5A716E] mt-1.5">
            Evaluate candidate reallocation scenarios and simulate what-if interventions.
          </p>
        </div>

        <Button
          onClick={handleGenerateScenarios}
          disabled={isLoadingCandidates}
          className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2.5 rounded-xl gap-2 shadow-sm self-start sm:self-end transition-all"
        >
          <Cpu className="w-4 h-4" />
          <span>{isLoadingCandidates ? 'Evaluating Feasible Scenarios...' : 'Run Optimization Solver'}</span>
        </Button>
      </div>

      {/* 1. PENDING PROPOSALS (HUMAN-IN-THE-LOOP) */}
      {pendingProposals.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#5A716E]">
              Pending Proposals Requiring Approval ({pendingProposals.length})
            </h2>
          </div>

          <div className="space-y-4">
            {pendingProposals.map((proposal: any) => {
              const afterMetrics = JSON.parse(proposal.afterMetrics || '{}')

              return (
                <div
                  key={proposal.id}
                  className="bg-white rounded-2xl border border-[#C6E8E2] shadow-sm overflow-hidden"
                >
                  <div className="bg-[#E6F4F1] p-4 sm:p-5 border-b border-[#C6E8E2] flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-white border border-[#C6E8E2] flex items-center justify-center text-[#0F766E]">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-[#0F766E]">
                          Optimization Proposal #{proposal.id.slice(-6)}
                        </h3>
                        <p className="text-[11px] text-[#5A716E]">
                          Generated at {new Date(proposal.createdAt).toLocaleTimeString()} • State Hash Verified
                        </p>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white text-[#0F766E] border border-[#C6E8E2]">
                      PENDING APPROVAL
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 space-y-4">
                    <p className="text-xs text-[#5A716E]">
                      The AI agent and optimization solver have generated the following verified task reassignments:
                    </p>

                    {/* Changes list */}
                    <div className="space-y-2">
                      {proposal.changes.map((change: any) => {
                        const task = tasks.find((t: any) => t.id === change.taskId)
                        const from = workloads.find((w: any) => w.employeeId === change.fromAssignee)
                        const to = workloads.find((w: any) => w.employeeId === change.toAssignee)

                        return (
                          <div
                            key={change.id}
                            className="p-3 rounded-xl bg-[#F7F9F8] border border-[#E5ECE8] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-semibold text-[#1A2E2B]">{task?.title}</div>
                              <div className="text-[11px] text-[#809490]">
                                {task?.project?.name} • {task?.remainingHours}h remaining
                              </div>
                            </div>
                            <div className="flex items-center gap-2 font-medium">
                              <span className="text-[#D9383A] bg-[#FDF0ED] px-2 py-0.5 rounded-md border border-[#FADCD7]">
                                {from?.name || 'Unassigned'}
                              </span>
                              <ArrowRight className="w-4 h-4 text-[#809490]" />
                              <span className="text-[#0F766E] bg-[#E6F4F1] px-2 py-0.5 rounded-md border border-[#C6E8E2]">
                                {to?.name}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* Impact Highlights */}
                    {afterMetrics.impactHighlights && (
                      <div className="p-3.5 bg-[#F7F9F8] rounded-xl border border-[#E5ECE8] text-xs space-y-1">
                        <div className="font-semibold text-[#1A2E2B]">Projected Outcome & Compliance:</div>
                        <ul className="list-disc list-inside space-y-0.5 text-[#5A716E]">
                          {afterMetrics.impactHighlights.map((h: string, idx: number) => (
                            <li key={idx}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#F0F4F2]">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onRejectProposal(proposal.id)}
                        className="text-xs border-[#D1DCD6] text-[#5A716E] hover:bg-[#F7F9F8]"
                      >
                        Reject Plan
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onApplyProposal(proposal.id)}
                        className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2 rounded-xl gap-1.5 shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve & Apply Transaction</span>
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 2. CANDIDATE SCENARIOS MATRIX */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
              SOLVER EVALUATION
            </div>
            <h2 className="font-serif text-xl font-normal text-[#1A2E2B] mt-0.5">
              Candidate reallocation scenarios
            </h2>
          </div>
        </div>

        {candidateError && (
          <div className="p-3 bg-[#FDF0ED] border border-[#FADCD7] rounded-xl text-xs text-[#D9383A]">
            {candidateError}
          </div>
        )}

        {candidates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {candidates.map((scenario) => (
              <div
                key={scenario.id}
                className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4 transition-all ${
                  scenario.isRecommended
                    ? 'border-[#0A3B39] ring-2 ring-[#0A3B39]/20 shadow-md'
                    : 'border-[#E5ECE8]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#F0F4F2]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-[#1A2E2B]">{scenario.title}</h3>
                        {scenario.isRecommended && (
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#0A3B39] text-white">
                            ★ RECOMMENDED
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#5A716E] mt-0.5">
                        Scenario Rank #{scenario.rank} • Optimization Score: {scenario.score} pts
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3">
                    {/* Before vs After comparison */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-3 rounded-xl bg-[#F7F9F8] border border-[#E5ECE8] space-y-1">
                        <div className="text-[#809490] text-[10px] uppercase font-semibold">Project Risk</div>
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-[#5A716E]">{scenario.beforeRiskScore}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#809490]" />
                          <span className="text-[#0F766E]">{scenario.afterRiskScore}</span>
                        </div>
                        <div className="text-[10px] text-[#0F766E] font-semibold">
                          -{scenario.riskReduction} pts Risk Reduction
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#F7F9F8] border border-[#E5ECE8] space-y-1">
                        <div className="text-[#809490] text-[10px] uppercase font-semibold">Max Utilization</div>
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-[#D9383A]">{scenario.beforeMaxUtilization}%</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#809490]" />
                          <span className="text-[#0F766E]">{scenario.afterMaxUtilization}%</span>
                        </div>
                        <div className="text-[10px] text-[#0F766E] font-semibold">
                          Safe & Balanced
                        </div>
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] border border-[#C6E8E2]">
                        ✓ Skills: {scenario.skillCompliance}
                      </span>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] border border-[#C6E8E2]">
                        ✓ Capacity: {scenario.capacityCompliance}
                      </span>
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] border border-[#C6E8E2]">
                        ✓ Dependencies: {scenario.dependencyCompliance}
                      </span>
                    </div>

                    <p className="text-xs text-[#5A716E] bg-[#F7F9F8] p-3 rounded-xl border border-[#E5ECE8]">
                      {scenario.explanation}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F0F4F2] flex justify-end">
                  <Button
                    size="sm"
                    onClick={() => handleCreateProposal(scenario.id)}
                    className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2 rounded-xl gap-1.5 shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Stage as Proposal</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 rounded-2xl border border-[#E5ECE8] bg-white text-center space-y-3 shadow-sm">
            <Cpu className="w-8 h-8 text-[#809490] mx-auto" />
            <div className="text-sm font-semibold text-[#1A2E2B]">Ready to Run Optimization Solver</div>
            <p className="text-xs text-[#5A716E] max-w-md mx-auto">
              Run the deterministic solver to score and rank optimal workload reallocations against capacity, skills, and dependencies.
            </p>
            <Button
              size="sm"
              onClick={handleGenerateScenarios}
              className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2 rounded-xl"
            >
              Run Optimization Solver
            </Button>
          </div>
        )}
      </div>

      {/* 3. INTERACTIVE WHAT-IF SANDBOX */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-5">
        <div className="pb-3 border-b border-[#F0F4F2]">
          <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
            SANDBOX
          </div>
          <h2 className="font-serif text-xl font-normal text-[#1A2E2B] mt-0.5">
            Interactive "What-If" Simulation
          </h2>
          <p className="text-xs text-[#5A716E] mt-0.5">
            Test custom task reassignments in-memory without altering the database to verify constraints and risk impact.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#1A2E2B] mb-1.5">
              Select Movable Task:
            </label>
            <select
              value={simTaskId}
              onChange={(e) => setSimTaskId(e.target.value)}
              className="w-full bg-[#F7F9F8] border border-[#E5ECE8] rounded-xl text-xs text-[#1A2E2B] p-2.5 focus:outline-none focus:border-[#0A3B39]"
            >
              {tasks.map((t: any) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.remainingHours}h) • Current: {t.assignee?.name || 'Unassigned'}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1A2E2B] mb-1.5">
              Select Target Assignee:
            </label>
            <select
              value={simTargetEmployeeId}
              onChange={(e) => setSimTargetEmployeeId(e.target.value)}
              className="w-full bg-[#F7F9F8] border border-[#E5ECE8] rounded-xl text-xs text-[#1A2E2B] p-2.5 focus:outline-none focus:border-[#0A3B39]"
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
          className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2.5 rounded-xl gap-2 shadow-sm transition-all"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{isSimulating ? 'Simulating...' : 'Execute What-If Simulation'}</span>
        </Button>

        {/* Simulation Output Card */}
        {simulationResult && (
          <div className="p-4 rounded-xl border border-[#E5ECE8] bg-[#F7F9F8] space-y-3">
            <div className="flex items-center justify-between border-b border-[#E5ECE8] pb-2">
              <span className="font-semibold text-xs text-[#1A2E2B]">Simulation Result</span>
              {simulationResult.isValid ? (
                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] border border-[#C6E8E2]">
                  PASS — FEASIBLE
                </span>
              ) : (
                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#FDF0ED] text-[#D9383A] border border-[#FADCD7]">
                  CONSTRAINT VIOLATION
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-[#E5ECE8]">
                <div className="font-semibold text-[#1A2E2B] mb-1">Skill Match</div>
                <p className="text-[11px] text-[#5A716E]">{simulationResult.skillCompatibility.details}</p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-[#E5ECE8]">
                <div className="font-semibold text-[#1A2E2B] mb-1">Capacity Headroom</div>
                <p className="text-[11px] text-[#5A716E]">{simulationResult.capacityCompatibility.details}</p>
              </div>

              <div className="p-3 bg-white rounded-xl border border-[#E5ECE8]">
                <div className="font-semibold text-[#1A2E2B] mb-1">Risk Impact</div>
                <p className="text-[11px] text-[#5A716E]">
                  {simulationResult.beforeMetrics.projectRiskScore} → {simulationResult.simulatedMetrics.projectRiskScore} (-{simulationResult.simulatedMetrics.riskReduction} pts)
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

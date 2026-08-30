"use client"

import React from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calendar,
  Clock,
  FolderKanban,
  Layers,
  Plus,
  ShieldAlert,
  Edit2,
  CheckCircle2
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ProjectRiskReport } from '@/lib/risk'

interface ProjectsViewProps {
  risks: ProjectRiskReport[]
  onRefresh: () => void
  onOpenProjectModal: (project?: any) => void
  onTriggerAgentPrompt: (prompt: string) => void
}

export function ProjectsView({
  risks,
  onRefresh,
  onOpenProjectModal,
  onTriggerAgentPrompt
}: ProjectsViewProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h2 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-indigo-400" />
            <span>Project Delivery Intelligence & Risk Analysis</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Calculated from critical-path sequences, assignee workload overloads, and available working hours before deadlines.
          </p>
        </div>
        <Button
          onClick={() => onOpenProjectModal()}
          size="sm"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </Button>
      </div>

      {/* Projects Cards Grid */}
      <div className="space-y-6">
        {risks.map((project) => {
          const isCriticalRisk = project.riskScore >= 75
          const isHighRisk = project.riskScore >= 50
          const isMediumRisk = project.riskScore >= 25

          const completionPercent =
            project.totalTasks > 0
              ? Math.round((project.completedTasks / project.totalTasks) * 100)
              : 0

          return (
            <Card
              key={project.projectId}
              className={`bg-neutral-900 border-neutral-800 hover:border-neutral-700 transition-all ${
                isCriticalRisk
                  ? 'border-rose-900/60 shadow-lg shadow-rose-950/20'
                  : isHighRisk
                  ? 'border-amber-800/50'
                  : ''
              }`}
            >
              <CardHeader className="pb-3 border-b border-neutral-800">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-neutral-100">{project.projectName}</h3>
                      <button
                        onClick={() => onOpenProjectModal(project)}
                        className="text-neutral-500 hover:text-neutral-300 p-0.5"
                        title="Edit Project"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <Badge
                        variant="outline"
                        className="text-[10px] uppercase font-semibold border-neutral-700 text-neutral-300"
                      >
                        {project.priority} Priority
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-neutral-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                        Deadline: {new Date(project.deadline).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-medium text-neutral-300">
                        <Clock className="w-3.5 h-3.5 text-neutral-500" />
                        {project.daysUntilDeadline} calendar days ({project.businessDaysUntilDeadline} working days)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-neutral-400 font-medium">Delivery Risk Score</div>
                      <div
                        className={`text-xl font-black ${
                          isCriticalRisk
                            ? 'text-rose-400'
                            : isHighRisk
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                        }`}
                      >
                        {project.riskScore} / 100
                      </div>
                    </div>
                    <Badge
                      className={`text-xs px-2.5 py-1 ${
                        isCriticalRisk
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : isHighRisk
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      }`}
                    >
                      {project.riskLevel} RISK
                    </Badge>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-5 space-y-5">
                {/* Stats row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800">
                    <div className="text-[11px] text-neutral-400">Total Tasks</div>
                    <div className="text-base font-bold text-neutral-200">{project.totalTasks} tasks</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800">
                    <div className="text-[11px] text-neutral-400">Remaining Effort</div>
                    <div className="text-base font-bold text-neutral-200">{project.remainingHours} hours</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800">
                    <div className="text-[11px] text-neutral-400">Critical Path Length</div>
                    <div className="text-base font-bold text-amber-400">{project.criticalPathHours} hours</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800">
                    <div className="text-[11px] text-neutral-400">Blocked Tasks</div>
                    <div className={`text-base font-bold ${project.blockedTasks > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {project.blockedTasks} tasks
                    </div>
                  </div>
                </div>

                {/* Primary Bottleneck Notice */}
                {project.primaryBottleneck && (
                  <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-900/40 text-xs text-rose-200 space-y-1">
                    <div className="font-semibold text-rose-300 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-rose-400" />
                      <span>Primary Delivery Bottleneck: {project.primaryBottleneck.name}</span>
                    </div>
                    <p className="text-neutral-300 pl-5.5">{project.primaryBottleneck.reason}</p>
                  </div>
                )}

                {/* Critical Path Tasks Sequence */}
                {project.criticalPathTasks && project.criticalPathTasks.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-neutral-300 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400" />
                      <span>Critical-Path Sequential Dependency Chain:</span>
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto p-3 bg-neutral-950/70 rounded-xl border border-neutral-800">
                      {project.criticalPathTasks.map((t, idx) => (
                        <React.Fragment key={t.id}>
                          <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 min-w-[180px] shrink-0 text-xs space-y-1">
                            <div className="font-semibold text-neutral-100 truncate" title={t.title}>
                              {t.title}
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-neutral-400">
                              <span>{t.assigneeName}</span>
                              <span className="font-bold text-amber-400">{t.remainingHours}h</span>
                            </div>
                          </div>
                          {idx < project.criticalPathTasks.length - 1 && (
                            <ArrowRight className="w-4 h-4 text-neutral-600 shrink-0" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}

                {/* Risk Contributors List */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-neutral-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span>Explainable Risk Drivers ({project.reasons.length}):</span>
                  </div>
                  <div className="bg-neutral-950/50 rounded-xl p-3.5 border border-neutral-800 space-y-1.5 text-xs text-neutral-300">
                    {project.reasons.length === 0 ? (
                      <div className="text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Project is healthy with no delivery blockers detected.</span>
                      </div>
                    ) : (
                      project.reasons.map((r, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <span className="text-amber-400 mt-0.5">•</span>
                          <span>{r}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Agent Action Bar */}
                <div className="flex justify-end pt-2 border-t border-neutral-800">
                  <Button
                    size="sm"
                    onClick={() => onTriggerAgentPrompt(`Investigate why ${project.projectName} has a risk score of ${project.riskScore} and propose an optimal redistribution of work.`)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1.5"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>Ask Agent to Optimize This Project</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

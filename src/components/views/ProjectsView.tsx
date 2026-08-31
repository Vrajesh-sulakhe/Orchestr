"use client"

import React, { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calendar,
  Clock,
  Edit2,
  FolderKanban,
  Layers,
  Plus,
  ShieldAlert
} from 'lucide-react'
import { Button } from '@/components/ui/button'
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
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null)

  // Mapping lookup for project badges and owners
  const projectBadges: Record<string, { initials: string; bg: string; text: string; owner: string; desc: string; milestone: string; fallbackProgress: number }> = {
    'Project Phoenix': {
      initials: 'PH',
      bg: 'bg-[#FCE2DC]',
      text: 'text-[#D9383A]',
      owner: 'Arjun Mehta',
      desc: 'Customer portal',
      milestone: '02 Sep',
      fallbackProgress: 68
    },
    'Project Apollo': {
      initials: 'AP',
      bg: 'bg-[#DFF1EE]',
      text: 'text-[#0F766E]',
      owner: 'Elena Rostova',
      desc: 'Design system & mobile',
      milestone: '13 Sep',
      fallbackProgress: 54
    },
    'Project Titan': {
      initials: 'TI',
      bg: 'bg-[#E2F1F8]',
      text: 'text-[#1E6B8D]',
      owner: 'Lucas Silva',
      desc: 'Core API gateway',
      milestone: '06 Sep',
      fallbackProgress: 42
    },
    'Project Horizon': {
      initials: 'HO',
      bg: 'bg-[#FEF3C7]',
      text: 'text-[#B45309]',
      owner: 'Aisha Patel',
      desc: 'Data pipeline v3',
      milestone: '20 Sep',
      fallbackProgress: 31
    }
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#5A716E] mb-1">
            DELIVERY PORTFOLIO
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1A2E2B] tracking-tight">
            Programmes with momentum.
          </h1>
          <p className="text-xs sm:text-sm text-[#5A716E] mt-1.5">
            A grounded, current view for operational decision-making.
          </p>
        </div>

        <Button
          onClick={() => onOpenProjectModal()}
          className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2.5 rounded-xl gap-2 shadow-sm self-start sm:self-end transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </Button>
      </div>

      {/* Projects List: Wide Horizontal Cards */}
      <div className="space-y-4">
        {risks.map((project) => {
          const isCriticalRisk = project.riskScore >= 75
          const isWatch = project.riskScore >= 35 && project.riskScore < 75
          const meta = projectBadges[project.projectName] || {
            initials: project.projectName.slice(0, 2).toUpperCase(),
            bg: 'bg-[#EEF2F0]',
            text: 'text-[#1A2E2B]',
            owner: 'Arjun Mehta',
            desc: 'Platform initiative',
            milestone: '02 Sep',
            fallbackProgress: 50
          }

          const progressVal = project.totalTasks > 0
            ? Math.round((project.completedTasks / project.totalTasks) * 100)
            : meta.fallbackProgress

          const isExpanded = expandedProjectId === project.projectId

          return (
            <div
              key={project.projectId}
              className="bg-white rounded-2xl border border-[#E5ECE8] shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-[#CBDCD5] transition-all overflow-hidden"
            >
              {/* Main Summary Row */}
              <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                {/* Left: Avatar + Title + Owner */}
                <div className="flex items-center gap-4 flex-1">
                  <div className={`w-11 h-11 rounded-xl ${meta.bg} ${meta.text} flex items-center justify-center font-bold text-xs shrink-0`}>
                    {meta.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-bold text-sm text-[#1A2E2B]">
                        {project.projectName}
                      </h3>
                      {isCriticalRisk ? (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FDF0ED] text-[#D9383A] border border-[#FADCD7]">
                          CRITICAL
                        </span>
                      ) : isWatch ? (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]">
                          WATCH
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] border border-[#C6E8E2]">
                          ON TRACK
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5A716E] mt-1">
                      {meta.desc} • Executive owner: {meta.owner}
                    </p>
                  </div>
                </div>

                {/* Right: Metrics & Open Link */}
                <div className="flex items-center justify-between md:justify-end gap-6 sm:gap-10 border-t md:border-t-0 pt-3 md:pt-0 border-[#F0F4F2]">
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-[#809490] tracking-wider">
                      PROGRESS
                    </div>
                    <div className="text-sm font-bold text-[#1A2E2B] mt-0.5">
                      {progressVal}%
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] uppercase font-semibold text-[#809490] tracking-wider">
                      NEXT MILESTONE
                    </div>
                    <div className="text-sm font-bold text-[#1A2E2B] mt-0.5">
                      {meta.milestone}
                    </div>
                  </div>

                  <button
                    onClick={() => setExpandedProjectId(isExpanded ? null : project.projectId)}
                    className="text-xs font-semibold text-[#0A3B39] hover:text-[#072B29] flex items-center gap-1 group py-1"
                  >
                    <span>{isExpanded ? 'Hide details' : 'Open project'}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Expandable Project Details Drawer */}
              {isExpanded && (
                <div className="bg-[#F8FAF9] p-5 sm:p-6 border-t border-[#E5ECE8] space-y-5">
                  {/* Detailed Metric Pills */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 bg-white rounded-xl border border-[#E5ECE8]">
                      <div className="text-[10px] text-[#809490] uppercase font-semibold">Total Tasks</div>
                      <div className="text-sm font-bold text-[#1A2E2B] mt-0.5">{project.totalTasks} tasks</div>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-[#E5ECE8]">
                      <div className="text-[10px] text-[#809490] uppercase font-semibold">Remaining Effort</div>
                      <div className="text-sm font-bold text-[#1A2E2B] mt-0.5">{project.remainingHours} hours</div>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-[#E5ECE8]">
                      <div className="text-[10px] text-[#809490] uppercase font-semibold">Critical Path</div>
                      <div className="text-sm font-bold text-[#D97706] mt-0.5">{project.criticalPathHours} hours</div>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-[#E5ECE8]">
                      <div className="text-[10px] text-[#809490] uppercase font-semibold">Risk Score</div>
                      <div className={`text-sm font-bold mt-0.5 ${isCriticalRisk ? 'text-[#D9383A]' : 'text-[#0F766E]'}`}>
                        {project.riskScore} / 100
                      </div>
                    </div>
                  </div>

                  {/* Primary Bottleneck Alert if Present */}
                  {project.primaryBottleneck && (
                    <div className="p-3.5 rounded-xl bg-[#FDF0ED] border border-[#FADCD7] text-xs space-y-1">
                      <div className="font-bold text-[#D9383A] flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4" />
                        <span>Primary Delivery Bottleneck: {project.primaryBottleneck.name}</span>
                      </div>
                      <p className="text-[#6B2F30] pl-5.5 text-[11px]">{project.primaryBottleneck.reason}</p>
                    </div>
                  )}

                  {/* Critical Path Tasks Chain */}
                  {project.criticalPathTasks && project.criticalPathTasks.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[#1A2E2B] flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#0A3B39]" />
                        <span>Critical-Path Sequential Dependency Chain:</span>
                      </div>
                      <div className="flex items-center gap-2 overflow-x-auto p-3 bg-white rounded-xl border border-[#E5ECE8]">
                        {project.criticalPathTasks.map((t, idx) => (
                          <React.Fragment key={t.id}>
                            <div className="p-2.5 rounded-lg bg-[#F7F9F8] border border-[#E5ECE8] min-w-[170px] shrink-0 text-xs space-y-1">
                              <div className="font-semibold text-[#1A2E2B] truncate" title={t.title}>
                                {t.title}
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-[#5A716E]">
                                <span>{t.assigneeName}</span>
                                <span className="font-bold text-[#D97706]">{t.remainingHours}h</span>
                              </div>
                            </div>
                            {idx < project.criticalPathTasks.length - 1 && (
                              <ArrowRight className="w-3.5 h-3.5 text-[#809490] shrink-0" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions row */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#E5ECE8]">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenProjectModal(project)}
                      className="text-xs border-[#D1DCD6] text-[#1A2E2B] hover:bg-white"
                    >
                      <Edit2 className="w-3.5 h-3.5 mr-1" />
                      Edit Project
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onTriggerAgentPrompt(`Investigate why ${project.projectName} has a risk score of ${project.riskScore} and recommend a safe reallocation.`)}
                      className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2 rounded-xl gap-1.5"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Diagnose with Agent</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

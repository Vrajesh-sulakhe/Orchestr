"use client"

import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { RefreshCw, Download, Sparkles, FileText } from 'lucide-react'
import { Sidebar, NavTab } from './Sidebar'
import { OverviewView } from './views/OverviewView'
import { TeamView } from './views/TeamView'
import { ProjectsView } from './views/ProjectsView'
import { TasksView } from './views/TasksView'
import { OptimizationView } from './views/OptimizationView'
import { AgentView } from './views/AgentView'
import { ActivityView } from './views/ActivityView'

import { TaskModal } from './modals/TaskModal'
import { EmployeeModal } from './modals/EmployeeModal'
import { ProjectModal } from './modals/ProjectModal'
import { DependencyModal } from './modals/DependencyModal'
import { Button } from './ui/button'

export function CommandCenter() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview')
  const [isReseeding, setIsReseeding] = useState(false)

  // Modal States
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<any>(null)

  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null)

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<any>(null)

  const [isDependencyModalOpen, setIsDependencyModalOpen] = useState(false)

  // Agent trigger from other views
  const [initialAgentPrompt, setInitialAgentPrompt] = useState<string | null>(null)

  // Fetch live state from backend
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['teamState'],
    queryFn: async () => {
      const res = await fetch('/api/state')
      if (!res.ok) throw new Error('Failed to fetch operational state')
      return res.json()
    },
    refetchInterval: 4000 // Poll every 4 seconds for immediate reactivity
  })

  // Reseed / Reset Demo State
  const handleReseed = async () => {
    setIsReseeding(true)
    try {
      await fetch('/api/seed', { method: 'POST' })
      await refetch()
    } catch (err) {
      console.error('Failed to reset demo state:', err)
    } finally {
      setIsReseeding(false)
    }
  }

  const handleApplyProposal = async (proposalId: string) => {
    try {
      const res = await fetch(`/api/proposals/${proposalId}/apply`, { method: 'POST' })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || 'Failed to apply proposal')
      await refetch()
      return result
    } catch (err: any) {
      alert(`Error applying plan: ${err.message}`)
      throw err
    }
  }

  // Reject Proposal
  const handleRejectProposal = async (proposalId: string) => {
    try {
      await fetch(`/api/proposals/${proposalId}/reject`, { method: 'POST' })
      await refetch()
    } catch (err: any) {
      console.error(err)
    }
  }

  // Trigger agent shortcut
  const handleTriggerAgentPrompt = (prompt: string) => {
    setInitialAgentPrompt(prompt)
    setActiveTab('agent')
  }

  // Export report dummy trigger / preview
  const handleExportReport = () => {
    if (!data) return
    const reportStr = JSON.stringify(data, null, 2)
    const blob = new Blob([reportStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `orchestr-report-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }

  // Tab Title Header Mapping
  const tabTitles: Record<NavTab, string> = {
    overview: 'Overview',
    team: 'Workforce',
    projects: 'Projects',
    tasks: 'Tasks',
    agent: 'AI Agent',
    reports: 'Reports'
  }

  if (isLoading || !data) {
    return (
      <div className="min-h-screen bg-[#F7F9F8] flex flex-col items-center justify-center p-6 space-y-4">
        <div className="h-10 w-10 rounded-xl bg-[#E6F4F1] border border-[#C6E8E2] flex items-center justify-center animate-spin">
          <div className="h-4 w-4 rounded-full bg-[#0F766E]" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-sm font-semibold text-[#1A2E2B]">Orchestr Intelligence Engine Initializing...</p>
          <p className="text-xs text-[#5A716E]">Loading live workloads, critical paths, and project risk graphs.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#1A2E2B] flex flex-row">
      {/* Left Dark Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        taskCount={data?.tasks?.filter((t: any) => t.status !== 'DONE').length || 8}
        teamHealth={data.teamHealth}
      />

      {/* Main Content Area with Top Header */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto min-h-screen">
        {/* Top Header Bar */}
        <header className="px-6 sm:px-10 pt-6 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5ECE8] bg-white sticky top-0 z-20 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div>
            <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#809490]">
              NORTHSTAR GROUP • DELIVERY OPERATIONS
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-normal text-[#1A2E2B] tracking-tight">
              {tabTitles[activeTab]}
            </h1>
          </div>

          {/* Top Right Actions */}
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportReport}
              className="text-xs border-[#D1DCD6] text-[#1A2E2B] hover:bg-[#F7F9F8] px-3.5 py-2 rounded-xl font-semibold gap-1.5 shadow-sm"
            >
              <Download className="w-3.5 h-3.5 text-[#5A716E]" />
              <span>Export report</span>
            </Button>

            <Button
              size="sm"
              onClick={() => handleTriggerAgentPrompt('Generate an executive briefing on today\'s delivery health and recommend necessary interventions.')}
              className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2 rounded-xl gap-1.5 shadow-sm transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate brief</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleReseed}
              disabled={isReseeding}
              className="text-xs text-[#5A716E] hover:text-[#1A2E2B] hover:bg-[#F0F4F2] px-2.5 py-2 rounded-xl"
              title="Reset state to baseline dataset"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isReseeding ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </header>

        {/* View Canvas Body */}
        <main className="flex-1 p-6 sm:p-10">
          {activeTab === 'overview' && (
            <OverviewView
              data={data}
              onNavigateTab={setActiveTab}
              onTriggerAgentPrompt={handleTriggerAgentPrompt}
              onApplyProposal={handleApplyProposal}
            />
          )}

          {activeTab === 'team' && (
            <TeamView
              workloads={data.workloads || []}
              skills={data.skills || []}
              onRefresh={refetch}
              onOpenEmployeeModal={(emp) => {
                setSelectedEmployee(emp || null)
                setIsEmployeeModalOpen(true)
              }}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsView
              risks={data.risks || []}
              onRefresh={refetch}
              onOpenProjectModal={(proj) => {
                setSelectedProject(proj || null)
                setIsProjectModalOpen(true)
              }}
              onTriggerAgentPrompt={handleTriggerAgentPrompt}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              tasks={data.tasks || []}
              projects={data.projects || []}
              workloads={data.workloads || []}
              onRefresh={refetch}
              onOpenTaskModal={(task) => {
                setSelectedTask(task || null)
                setIsTaskModalOpen(true)
              }}
              onOpenDependencyModal={() => setIsDependencyModalOpen(true)}
            />
          )}

          {activeTab === 'agent' && (
            <AgentView
              data={data}
              onRefresh={refetch}
              onApplyProposal={handleApplyProposal}
              onRejectProposal={handleRejectProposal}
              initialPrompt={initialAgentPrompt}
              onClearInitialPrompt={() => setInitialAgentPrompt(null)}
            />
          )}

          {activeTab === 'reports' && (
            <div className="space-y-10 max-w-6xl mx-auto">
              <OptimizationView
                data={data}
                onRefresh={refetch}
                onApplyProposal={handleApplyProposal}
                onRejectProposal={handleRejectProposal}
              />
              <ActivityView auditLogs={data.auditLogs || []} />
            </div>
          )}
        </main>
      </div>

      {/* Interactive Modals */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false)
          setSelectedTask(null)
        }}
        task={selectedTask}
        projects={data.projects || []}
        workloads={data.workloads || []}
        skills={data.skills || []}
        onSuccess={refetch}
      />

      <EmployeeModal
        isOpen={isEmployeeModalOpen}
        onClose={() => {
          setIsEmployeeModalOpen(false)
          setSelectedEmployee(null)
        }}
        employee={selectedEmployee}
        skills={data.skills || []}
        onSuccess={refetch}
      />

      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => {
          setIsProjectModalOpen(false)
          setSelectedProject(null)
        }}
        project={selectedProject}
        onSuccess={refetch}
      />

      <DependencyModal
        isOpen={isDependencyModalOpen}
        onClose={() => setIsDependencyModalOpen(false)}
        tasks={data.tasks || []}
        onSuccess={refetch}
      />
    </div>
  )
}

"use client"

import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navbar, NavTab } from './Navbar'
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

  if (isLoading || !data) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-6 space-y-4">
        <div className="h-10 w-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center animate-spin">
          <div className="h-4 w-4 rounded-full bg-indigo-500" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-sm font-semibold text-neutral-200">Orchestr Intelligence Engine Initializing...</p>
          <p className="text-xs text-neutral-500">Loading live workloads, critical paths, and project risk graphs.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 flex flex-col">
      {/* Global Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        teamHealth={data.teamHealth}
        onReseed={handleReseed}
        isReseeding={isReseeding}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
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

        {activeTab === 'optimization' && (
          <OptimizationView
            data={data}
            onRefresh={refetch}
            onApplyProposal={handleApplyProposal}
            onRejectProposal={handleRejectProposal}
          />
        )}

        {activeTab === 'agent' && (
          <AgentView
            data={data}
            onRefresh={refetch}
            onApplyProposal={handleApplyProposal}
            onRejectProposal={handleRejectProposal}
          />
        )}

        {activeTab === 'activity' && (
          <ActivityView auditLogs={data.auditLogs || []} />
        )}
      </main>

      {/* Modals */}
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

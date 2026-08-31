"use client"

import React, { useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit2,
  Layers,
  Link2,
  Plus,
  Search,
  Trash2,
  User,
  Users
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface TasksViewProps {
  tasks: any[]
  projects: any[]
  workloads: any[]
  onRefresh: () => void
  onOpenTaskModal: (task?: any) => void
  onOpenDependencyModal: () => void
}

export function TasksView({
  tasks,
  projects,
  workloads,
  onRefresh,
  onOpenTaskModal,
  onOpenDependencyModal
}: TasksViewProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '')

  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0]

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.assignee?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.project?.name?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter
    const matchesProject = !selectedProjectId || task.projectId === selectedProjectId

    return matchesSearch && matchesStatus && matchesProject
  })

  // Quick Action: Shift Deadline
  const handleShiftDeadline = async (taskId: string, currentDeadline: string, daysDelta: number) => {
    const d = new Date(currentDeadline)
    d.setDate(d.getDate() + daysDelta)
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deadline: d.toISOString() })
    })
    onRefresh()
  }

  // Quick Action: Change Status
  const handleStatusChange = async (taskId: string, newStatus: string) => {
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
    onRefresh()
  }

  // Quick Action: Reassign
  const handleReassign = async (taskId: string, newAssigneeId: string) => {
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assigneeId: newAssigneeId === 'UNASSIGNED' ? null : newAssigneeId })
    })
    onRefresh()
  }

  // Delete Task
  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return
    await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' })
    onRefresh()
  }

  // Project meta dictionary
  const projectMeta: Record<string, { initials: string; initialsBg: string; initialsText: string; status: string; statusBg: string; statusText: string; desc: string; barColor: string }> = {
    'Project Phoenix': {
      initials: 'PH',
      initialsBg: 'bg-[#FDF0ED]',
      initialsText: 'text-[#D9383A]',
      status: 'CRITICAL',
      statusBg: 'bg-[#FDF0ED] border-[#FADCD7]',
      statusText: 'text-[#D9383A]',
      desc: 'Customer portal',
      barColor: 'bg-[#D9383A]'
    },
    'Project Apollo': {
      initials: 'AP',
      initialsBg: 'bg-[#E6F4F1]',
      initialsText: 'text-[#0F766E]',
      status: 'ON TRACK',
      statusBg: 'bg-[#E6F4F1] border-[#C6E8E2]',
      statusText: 'text-[#0F766E]',
      desc: 'Design system & mobile',
      barColor: 'bg-[#0F766E]'
    },
    'Project Titan': {
      initials: 'TI',
      initialsBg: 'bg-[#E6F4F1]',
      initialsText: 'text-[#0F766E]',
      status: 'ON TRACK',
      statusBg: 'bg-[#E6F4F1] border-[#C6E8E2]',
      statusText: 'text-[#0F766E]',
      desc: 'Core API gateway',
      barColor: 'bg-[#0F766E]'
    },
    'Project Horizon': {
      initials: 'HO',
      initialsBg: 'bg-[#FEF3C7]',
      initialsText: 'text-[#B45309]',
      status: 'WATCH',
      statusBg: 'bg-[#FEF3C7] border-[#FDE68A]',
      statusText: 'text-[#B45309]',
      desc: 'Data pipeline v3',
      barColor: 'bg-[#D97706]'
    }
  }

  // Get assignees for the currently selected project
  const projectTasks = tasks.filter((t) => t.projectId === activeProject?.id)
  const projectAssigneesMap = new Map<string, { employee: any; tasks: any[] }>()
  projectTasks.forEach((t) => {
    if (t.assignee) {
      if (!projectAssigneesMap.has(t.assignee.id)) {
        projectAssigneesMap.set(t.assignee.id, { employee: t.assignee, tasks: [] })
      }
      projectAssigneesMap.get(t.assignee.id)!.tasks.push(t)
    }
  })

  return (
    <div className="space-y-8 max-w-6xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#5A716E] mb-1">
            TASK MANAGEMENT
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1A2E2B] tracking-tight">
            A more dependable work queue.
          </h1>
          <p className="text-xs sm:text-sm text-[#5A716E] mt-1.5">
            A grounded, current view for operational decision-making.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-end">
          <Button
            onClick={onOpenDependencyModal}
            variant="outline"
            className="text-xs border-[#D1DCD6] text-[#1A2E2B] hover:bg-white px-3.5 py-2.5 rounded-xl gap-1.5 font-medium"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Link Dependency</span>
          </Button>
          <Button
            onClick={() => onOpenTaskModal()}
            className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2.5 rounded-xl gap-2 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create task</span>
          </Button>
        </div>
      </div>

      {/* SELECT A PROJECT Row of Cards */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
            SELECT A PROJECT
          </span>
          <span className="text-[11px] text-[#809490]">
            Open a project to see assigned work
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {projects.map((proj) => {
            const isSelected = proj.id === selectedProjectId
            const meta = projectMeta[proj.name] || {
              initials: proj.name.slice(0, 2).toUpperCase(),
              initialsBg: 'bg-[#EEF2F0]',
              initialsText: 'text-[#1A2E2B]',
              status: 'ON TRACK',
              statusBg: 'bg-[#E6F4F1] border-[#C6E8E2]',
              statusText: 'text-[#0F766E]',
              desc: 'Initiative',
              barColor: 'bg-[#0F766E]'
            }

            return (
              <div
                key={proj.id}
                onClick={() => setSelectedProjectId(proj.id)}
                className={`rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between space-y-4 ${
                  isSelected
                    ? 'bg-[#F6FAF8] border-2 border-[#1E4D4A] shadow-sm'
                    : 'bg-white border border-[#E5ECE8] hover:border-[#CBDCD5] shadow-[0_1px_3px_rgba(0,0,0,0.02)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className={`w-7 h-7 rounded-lg ${meta.initialsBg} ${meta.initialsText} flex items-center justify-center font-bold text-xs`}>
                      {meta.initials}
                    </div>
                    <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${meta.statusBg} ${meta.statusText}`}>
                      {meta.status}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#1A2E2B] mt-3 truncate">
                    {proj.name}
                  </h3>
                  <p className="text-xs text-[#5A716E] truncate mt-0.5">
                    {meta.desc}
                  </p>
                </div>

                <div className="w-full h-1 bg-[#EAEFEA] rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${meta.barColor} w-2/3`} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Main Content Split: Left (Task Table) & Right (Project Team Assignments) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Task Queue (2/3 width) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-5">
          {/* Search and Filter bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#809490]" />
              <Input
                placeholder="Search tasks, projects, or assignees"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-[#F7F9F8] border-[#E5ECE8] text-xs text-[#1A2E2B] rounded-xl h-10"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#F7F9F8] border border-[#E5ECE8] rounded-xl text-xs text-[#1A2E2B] px-3 py-2.5 focus:outline-none focus:border-[#0A3B39] w-full sm:w-auto font-medium"
            >
              <option value="ALL">All status</option>
              <option value="TODO">TODO</option>
              <option value="IN_PROGRESS">IN PROGRESS</option>
              <option value="BLOCKED">BLOCKED</option>
              <option value="DONE">DONE</option>
            </select>
          </div>

          {/* Section subtitle */}
          <div className="flex items-center gap-2 pb-2 border-b border-[#F0F4F2] text-xs font-semibold text-[#1A2E2B]">
            <span>{activeProject?.name?.replace('Project ', '')} tasks</span>
            <span className="text-[#809490] font-normal">
              {filteredTasks.length} assigned items
            </span>
          </div>

          {/* Task Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] uppercase font-bold text-[#809490] tracking-wider border-b border-[#F0F4F2]">
                  <th className="pb-3 pr-4 font-semibold">TASK</th>
                  <th className="pb-3 px-3 font-semibold">PROJECT</th>
                  <th className="pb-3 px-3 font-semibold">ASSIGNEE</th>
                  <th className="pb-3 px-3 font-semibold">DUE DATE</th>
                  <th className="pb-3 px-3 font-semibold">STATUS</th>
                  <th className="pb-3 pl-3 text-right font-semibold">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F4F2] text-[#1A2E2B]">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#809490] italic">
                      No tasks found.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => {
                    const isDone = task.status === 'DONE'
                    const isBlocked = task.status === 'BLOCKED'
                    const isInProgress = task.status === 'IN_PROGRESS'
                    const shortProjName = task.project?.name?.replace('Project ', '') || 'Project'

                    return (
                      <tr key={task.id} className="hover:bg-[#F9FBFA] transition-colors group">
                        {/* Task Title */}
                        <td className="py-3.5 pr-4">
                          <div className="font-semibold text-[#1A2E2B]">{task.title}</div>
                          <div className="text-[11px] text-[#809490] mt-0.5">
                            {task.remainingHours}h remaining
                          </div>
                        </td>

                        {/* Project */}
                        <td className="py-3.5 px-3 text-[#5A716E] font-medium">
                          {shortProjName}
                        </td>

                        {/* Assignee */}
                        <td className="py-3.5 px-3">
                          <span className="font-medium text-[#1A2E2B]">
                            {task.assignee?.name || 'Unassigned'}
                          </span>
                        </td>

                        {/* Due Date */}
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleShiftDeadline(task.id, task.deadline, -2)}
                              className="text-[10px] text-[#D9383A] hover:bg-[#FDF0ED] px-1 py-0.5 rounded border border-[#FADCD7]"
                              title="Shift -2 days"
                            >
                              -2d
                            </button>
                            <span className="font-medium text-[#1A2E2B] px-1">
                              {new Date(task.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                            <button
                              onClick={() => handleShiftDeadline(task.id, task.deadline, 3)}
                              className="text-[10px] text-[#0F766E] hover:bg-[#E6F4F1] px-1 py-0.5 rounded border border-[#C6E8E2]"
                              title="Shift +3 days"
                            >
                              +3d
                            </button>
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="py-3.5 px-3">
                          <span
                            className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                              isDone
                                ? 'bg-[#E6F4F1] text-[#0F766E] border-[#C6E8E2]'
                                : isBlocked
                                ? 'bg-[#FDF0ED] text-[#D9383A] border-[#FADCD7]'
                                : isInProgress
                                ? 'bg-[#EBF3FC] text-[#2563EB] border-[#D0E2FB]'
                                : 'bg-[#F0F4F2] text-[#5A716E] border-[#E2E8F0]'
                            }`}
                          >
                            {task.status.replace('_', ' ')}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 pl-3 text-right space-x-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onOpenTaskModal(task)}
                            className="h-7 w-7 p-0 text-[#809490] hover:text-[#1A2E2B]"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteTask(task.id)}
                            className="h-7 w-7 p-0 text-[#809490] hover:text-[#D9383A]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Project Team Assignments (1/3 width) */}
        <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-6">
          <div>
            <div className="pb-3 border-b border-[#F0F4F2]">
              <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
                PROJECT TEAM
              </div>
              <h2 className="font-serif text-lg font-normal text-[#1A2E2B] mt-0.5">
                {activeProject?.name?.replace('Project ', '')} assignments
              </h2>
            </div>

            {/* Team Members Working on this Project */}
            <div className="space-y-4 pt-4">
              {Array.from(projectAssigneesMap.values()).map(({ employee, tasks: empTasks }) => {
                const initials = employee.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)
                const totalRemHours = empTasks.reduce((acc, t) => acc + t.remainingHours, 0)
                const primaryTask = empTasks[0]?.title || 'Multiple tasks'

                return (
                  <div key={employee.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#EEF2F0] border border-[#DCE4E1] flex items-center justify-center font-bold text-xs text-[#1A2E2B] shrink-0 mt-0.5">
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-xs text-[#1A2E2B]">
                        {employee.name}
                      </div>
                      <p className="text-[11px] text-[#5A716E] truncate">
                        {primaryTask}
                      </p>
                      <div className="text-[10px] font-medium text-[#809490] mt-0.5">
                        {totalRemHours}h remaining
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => onOpenTaskModal()}
            className="w-full py-2.5 rounded-xl border-[#D1DCD6] text-[#1A2E2B] hover:bg-[#F7F9F8] text-xs font-semibold"
          >
            Manage project team
          </Button>
        </div>
      </div>
    </div>
  )
}

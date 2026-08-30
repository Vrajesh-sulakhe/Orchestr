"use client"

import React, { useState } from 'react'
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  Layers,
  Link2,
  Plus,
  Search,
  Trash2,
  User,
  AlertCircle,
  Edit2
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
  const [projectFilter, setProjectFilter] = useState('ALL')

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.assignee?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.project?.name?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter
    const matchesProject = projectFilter === 'ALL' || task.projectId === projectFilter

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h2 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <span>Task Management & Dependency Matrix</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Create, reassign, adjust deadlines, and wire blocking dependencies across {tasks.length} tasks.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            onClick={onOpenDependencyModal}
            size="sm"
            variant="outline"
            className="text-xs border-neutral-800 text-neutral-300 hover:bg-neutral-900 gap-1.5"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Link Dependency</span>
          </Button>
          <Button
            onClick={() => onOpenTaskModal()}
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <Input
            placeholder="Search tasks, assignees, or projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-neutral-900 border-neutral-800 text-xs text-neutral-200"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by task status"
            className="bg-neutral-900 border border-neutral-800 rounded-md text-xs text-neutral-300 px-2.5 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="TODO">TODO</option>
            <option value="IN_PROGRESS">IN PROGRESS</option>
            <option value="BLOCKED">BLOCKED</option>
            <option value="DONE">DONE</option>
          </select>

          {/* Project Filter */}
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            aria-label="Filter by project"
            className="bg-neutral-900 border border-neutral-800 rounded-md text-xs text-neutral-300 px-2.5 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Task Table */}
      <Card className="bg-neutral-900 border-neutral-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-950/70 border-b border-neutral-800 text-neutral-400">
              <tr>
                <th className="p-3.5 font-semibold">Task Title</th>
                <th className="p-3.5 font-semibold">Project</th>
                <th className="p-3.5 font-semibold">Assignee</th>
                <th className="p-3.5 font-semibold">Required Skills</th>
                <th className="p-3.5 font-semibold">Effort (Rem / Est)</th>
                <th className="p-3.5 font-semibold">Deadline (Quick Adjust)</th>
                <th className="p-3.5 font-semibold">Status</th>
                <th className="p-3.5 font-semibold">Dependencies</th>
                <th className="p-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-neutral-500 italic">
                    No tasks match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => {
                  const isBlocked = task.status === 'BLOCKED'
                  const isDone = task.status === 'DONE'

                  return (
                    <tr key={task.id} className="hover:bg-neutral-800/40 transition-colors">
                      {/* Title & Priority */}
                      <td className="p-3.5">
                        <div className="font-medium text-neutral-100">{task.title}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Badge
                            variant="outline"
                            className={`text-[9px] px-1 py-0 font-bold ${
                              task.priority === 'CRITICAL'
                                ? 'border-rose-500/40 text-rose-400 bg-rose-500/10'
                                : task.priority === 'HIGH'
                                ? 'border-amber-500/40 text-amber-400 bg-amber-500/10'
                                : 'border-neutral-700 text-neutral-400'
                            }`}
                          >
                            {task.priority}
                          </Badge>
                        </div>
                      </td>

                      {/* Project */}
                      <td className="p-3.5 text-neutral-400 max-w-[140px] truncate" title={task.project?.name}>
                        {task.project?.name}
                      </td>

                      {/* Assignee Selector */}
                      <td className="p-3.5">
                        <select
                          value={task.assigneeId || 'UNASSIGNED'}
                          onChange={(e) => handleReassign(task.id, e.target.value)}
                          aria-label={`Reassign ${task.title}`}
                          className="bg-neutral-950 border border-neutral-800 rounded text-xs text-neutral-200 px-2 py-1 focus:outline-none focus:border-indigo-500"
                        >
                          <option value="UNASSIGNED">Unassigned</option>
                          {workloads.map((w) => (
                            <option key={w.employeeId} value={w.employeeId}>
                              {w.name} ({w.utilization}%)
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Required Skills */}
                      <td className="p-3.5">
                        <div className="flex flex-wrap gap-1 max-w-[160px]">
                          {task.requiredSkills?.map((ts: any) => (
                            <span
                              key={ts.skillId}
                              className="text-[9px] px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 border border-neutral-700"
                            >
                              {ts.skill.name}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Effort */}
                      <td className="p-3.5 font-medium">
                        <span className="text-amber-400">{task.remainingHours}h</span>
                        <span className="text-neutral-500"> / {task.estimatedHours}h</span>
                      </td>

                      {/* Deadline Quick Adjust */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleShiftDeadline(task.id, task.deadline, -2)}
                            className="h-6 px-1.5 text-[10px] border-neutral-800 hover:bg-rose-950/40 text-rose-400"
                            title="Bring deadline 2 days closer (-2d) to test risk pressure"
                          >
                            -2d
                          </Button>
                          <span className="text-xs text-neutral-200 px-1 font-mono">
                            {new Date(task.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleShiftDeadline(task.id, task.deadline, 3)}
                            className="h-6 px-1.5 text-[10px] border-neutral-800 hover:bg-emerald-950/40 text-emerald-400"
                            title="Extend deadline by 3 days (+3d)"
                          >
                            +3d
                          </Button>
                        </div>
                      </td>

                      {/* Status Selector */}
                      <td className="p-3.5">
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value)}
                          aria-label={`Change status for ${task.title}`}
                          className={`rounded text-xs px-2 py-1 font-semibold focus:outline-none ${
                            isDone
                              ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800'
                              : isBlocked
                              ? 'bg-rose-950/60 text-rose-300 border border-rose-800'
                              : task.status === 'IN_PROGRESS'
                              ? 'bg-indigo-950/60 text-indigo-300 border border-indigo-800'
                              : 'bg-neutral-950 text-neutral-300 border border-neutral-800'
                          }`}
                        >
                          <option value="TODO">TODO</option>
                          <option value="IN_PROGRESS">IN PROGRESS</option>
                          <option value="BLOCKED">BLOCKED</option>
                          <option value="DONE">DONE</option>
                        </select>
                      </td>

                      {/* Dependencies */}
                      <td className="p-3.5 text-[11px] text-neutral-400">
                        {task.dependedBy?.length > 0 && (
                          <div className="text-amber-400">Blocks {task.dependedBy.length} task(s)</div>
                        )}
                        {task.dependsOn?.length > 0 && (
                          <div className="text-neutral-500">Depends on {task.dependsOn.length} task(s)</div>
                        )}
                        {(!task.dependedBy || task.dependedBy.length === 0) &&
                          (!task.dependsOn || task.dependsOn.length === 0) && (
                            <span className="text-neutral-600">None</span>
                          )}
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-right space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onOpenTaskModal(task)}
                          className="h-7 w-7 p-0 text-neutral-400 hover:text-neutral-100"
                          title="Edit Task"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteTask(task.id)}
                          className="h-7 w-7 p-0 text-neutral-400 hover:text-rose-400"
                          title="Delete Task"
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
      </Card>
    </div>
  )
}

"use client"

import React, { useState, useEffect } from 'react'
import { X, Layers, Plus, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  task?: any
  projects: any[]
  workloads: any[]
  skills: any[]
  onSuccess: () => void
}

export function TaskModal({
  isOpen,
  onClose,
  task,
  projects,
  workloads,
  skills,
  onSuccess
}: TaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [projectId, setProjectId] = useState('')
  const [assigneeId, setAssigneeId] = useState('')
  const [estimatedHours, setEstimatedHours] = useState(16)
  const [remainingHours, setRemainingHours] = useState(16)
  const [priority, setPriority] = useState('NORMAL')
  const [deadline, setDeadline] = useState('')
  const [status, setStatus] = useState('TODO')
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (task) {
      setTitle(task.title || '')
      setDescription(task.description || '')
      setProjectId(task.projectId || projects[0]?.id || '')
      setAssigneeId(task.assigneeId || '')
      setEstimatedHours(task.estimatedHours || 16)
      setRemainingHours(task.remainingHours !== undefined ? task.remainingHours : 16)
      setPriority(task.priority || 'NORMAL')
      setDeadline(task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '')
      setStatus(task.status || 'TODO')
      setSelectedSkillIds(task.requiredSkills ? task.requiredSkills.map((ts: any) => ts.skillId) : [])
    } else {
      setTitle('')
      setDescription('')
      setProjectId(projects[0]?.id || '')
      setAssigneeId('')
      setEstimatedHours(16)
      setRemainingHours(16)
      setPriority('NORMAL')
      const d = new Date()
      d.setDate(d.getDate() + 5)
      setDeadline(d.toISOString().split('T')[0])
      setStatus('TODO')
      setSelectedSkillIds([])
    }
  }, [task, projects, isOpen])

  if (!isOpen) return null

  const toggleSkill = (skillId: string) => {
    setSelectedSkillIds((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !projectId || !deadline) {
      setError('Title, project, and deadline are required.')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const payload = {
        title,
        description,
        projectId,
        assigneeId: assigneeId || null,
        estimatedHours: Number(estimatedHours),
        remainingHours: Number(remainingHours),
        priority,
        deadline: new Date(deadline).toISOString(),
        status,
        requiredSkillIds: selectedSkillIds
      }

      const url = task ? `/api/tasks/${task.id}` : '/api/tasks'
      const method = task ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save task')

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between p-4 border-b border-neutral-800 bg-neutral-950/50">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-neutral-100 text-sm">{task ? 'Edit Task' : 'Create New Task'}</h3>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-900/60 text-rose-300">{error}</div>}

          <div>
            <label className="block text-neutral-300 font-semibold mb-1">Task Title *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement WebSocket gateway"
              className="bg-neutral-950 border-neutral-800 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Project *</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-md p-2 text-neutral-200"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Assignee</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-md p-2 text-neutral-200"
              >
                <option value="">Unassigned</option>
                {workloads.map((w) => (
                  <option key={w.employeeId} value={w.employeeId}>
                    {w.name} ({w.utilization}%)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Est. Hours</label>
              <Input
                type="number"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="bg-neutral-950 border-neutral-800 text-xs"
              />
            </div>
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Rem. Hours</label>
              <Input
                type="number"
                value={remainingHours}
                onChange={(e) => setRemainingHours(Number(e.target.value))}
                className="bg-neutral-950 border-neutral-800 text-xs"
              />
            </div>
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-md p-2 text-neutral-200"
              >
                <option value="LOW">LOW</option>
                <option value="NORMAL">NORMAL</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Deadline Date *</label>
              <Input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="bg-neutral-950 border-neutral-800 text-xs"
              />
            </div>
            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-md p-2 text-neutral-200"
              >
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="BLOCKED">BLOCKED</option>
                <option value="DONE">DONE</option>
              </select>
            </div>
          </div>

          {/* Required Skills Selection */}
          <div>
            <label className="block text-neutral-300 font-semibold mb-1.5">Required Skills</label>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 bg-neutral-950 rounded-lg border border-neutral-800">
              {skills.map((s) => {
                const isSelected = selectedSkillIds.includes(s.id)
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => toggleSkill(s.id)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                    }`}
                  >
                    {s.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-800">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="border-neutral-800 text-neutral-400">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
              {isLoading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

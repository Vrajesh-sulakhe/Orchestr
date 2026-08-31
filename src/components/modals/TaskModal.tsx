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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white border border-[#E5ECE8] rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 text-[#1A2E2B]">
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#F0F4F2] bg-[#F7F9F8]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#E6F4F1] border border-[#C6E8E2] flex items-center justify-center text-[#0F766E]">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-lg font-normal text-[#1A2E2B]">{task ? 'Edit Task' : 'Create New Task'}</h3>
          </div>
          <button onClick={onClose} className="text-[#809490] hover:text-[#1A2E2B] p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 text-xs">
          {error && <div className="p-3 rounded-xl bg-[#FDF0ED] border border-[#FADCD7] text-[#D9383A]">{error}</div>}

          <div>
            <label className="block text-[#1A2E2B] font-semibold mb-1">Task Title *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement WebSocket gateway"
              className="bg-[#F7F9F8] border-[#E5ECE8] text-xs text-[#1A2E2B] rounded-xl h-10"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#1A2E2B] font-semibold mb-1">Project *</label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full bg-[#F7F9F8] border border-[#E5ECE8] rounded-xl p-2.5 text-[#1A2E2B]"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#1A2E2B] font-semibold mb-1">Assignee</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full bg-[#F7F9F8] border border-[#E5ECE8] rounded-xl p-2.5 text-[#1A2E2B]"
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
              <label className="block text-[#1A2E2B] font-semibold mb-1">Est. Hours</label>
              <Input
                type="number"
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(Number(e.target.value))}
                className="bg-[#F7F9F8] border-[#E5ECE8] text-xs text-[#1A2E2B] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[#1A2E2B] font-semibold mb-1">Rem. Hours</label>
              <Input
                type="number"
                value={remainingHours}
                onChange={(e) => setRemainingHours(Number(e.target.value))}
                className="bg-[#F7F9F8] border-[#E5ECE8] text-xs text-[#1A2E2B] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[#1A2E2B] font-semibold mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-[#F7F9F8] border border-[#E5ECE8] rounded-xl p-2.5 text-[#1A2E2B]"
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
              <label className="block text-[#1A2E2B] font-semibold mb-1">Deadline Date *</label>
              <Input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="bg-[#F7F9F8] border-[#E5ECE8] text-xs text-[#1A2E2B] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[#1A2E2B] font-semibold mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#F7F9F8] border border-[#E5ECE8] rounded-xl p-2.5 text-[#1A2E2B]"
              >
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="BLOCKED">BLOCKED</option>
                <option value="DONE">DONE</option>
              </select>
            </div>
          </div>

          {/* Required Skills */}
          <div>
            <label className="block text-[#1A2E2B] font-semibold mb-1.5">Required Skills</label>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2.5 bg-[#F7F9F8] rounded-xl border border-[#E5ECE8]">
              {skills.map((s) => {
                const isSelected = selectedSkillIds.includes(s.id)
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => toggleSkill(s.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                      isSelected
                        ? 'bg-[#0A3B39] text-white'
                        : 'bg-white text-[#5A716E] border border-[#E5ECE8] hover:bg-[#EEF2F0]'
                    }`}
                  >
                    {s.name}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F0F4F2]">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="border-[#D1DCD6] text-[#5A716E] rounded-xl">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} size="sm" className="bg-[#0A3B39] hover:bg-[#072B29] text-white font-semibold rounded-xl px-4">
              {isLoading ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

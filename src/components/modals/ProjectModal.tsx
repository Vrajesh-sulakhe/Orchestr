"use client"

import React, { useState, useEffect } from 'react'
import { X, FolderKanban, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface ProjectModalProps {
  isOpen: boolean
  onClose: () => void
  project?: any
  onSuccess: () => void
}

export function ProjectModal({
  isOpen,
  onClose,
  project,
  onSuccess
}: ProjectModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('NORMAL')
  const [deadline, setDeadline] = useState('')
  const [status, setStatus] = useState('ACTIVE')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (project) {
      setName(project.name || project.projectName || '')
      setDescription(project.description || '')
      setPriority(project.priority || 'NORMAL')
      setDeadline(project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : '')
      setStatus(project.status || 'ACTIVE')
    } else {
      setName('')
      setDescription('')
      setPriority('NORMAL')
      const d = new Date()
      d.setDate(d.getDate() + 10)
      setDeadline(d.toISOString().split('T')[0])
      setStatus('ACTIVE')
    }
  }, [project, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !deadline) {
      setError('Project name and deadline are required.')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const payload = {
        name,
        description,
        priority,
        deadline: new Date(deadline).toISOString(),
        status
      }

      const id = project?.projectId || project?.id
      const url = project ? `/api/projects/${id}` : '/api/projects'
      const method = project ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save project')

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this project and all associated tasks?')) return
    const id = project.projectId || project.id
    await fetch(`/api/projects/${id}`, { method: 'DELETE' })
    onSuccess()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between p-4 border-b border-neutral-800 bg-neutral-950/50">
          <div className="flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-neutral-100 text-sm">
              {project ? 'Edit Project' : 'Create New Project'}
            </h3>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-900/60 text-rose-300">{error}</div>}

          <div>
            <label className="block text-neutral-300 font-semibold mb-1">Project Name *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Project Orion (Mobile v2)"
              className="bg-neutral-950 border-neutral-800 text-xs"
            />
          </div>

          <div>
            <label className="block text-neutral-300 font-semibold mb-1">Description</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief context on scope & deliverables"
              className="bg-neutral-950 border-neutral-800 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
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

            <div>
              <label className="block text-neutral-300 font-semibold mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-md p-2 text-neutral-200"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="AT_RISK">AT RISK</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-neutral-300 font-semibold mb-1">Milestone Deadline *</label>
            <Input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="bg-neutral-950 border-neutral-800 text-xs"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
            {project ? (
              <Button type="button" variant="ghost" size="sm" onClick={handleDelete} className="text-rose-400 hover:text-rose-300 p-0 text-xs">
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                Delete
              </Button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} className="border-neutral-800 text-neutral-400">
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading} size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
                {isLoading ? 'Saving...' : project ? 'Update Project' : 'Create Project'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

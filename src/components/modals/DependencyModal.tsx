"use client"

import React, { useState } from 'react'
import { X, Link2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface DependencyModalProps {
  isOpen: boolean
  onClose: () => void
  tasks: any[]
  onSuccess: () => void
}

export function DependencyModal({
  isOpen,
  onClose,
  tasks,
  onSuccess
}: DependencyModalProps) {
  const [sourceTaskId, setSourceTaskId] = useState(tasks[0]?.id || '')
  const [dependentTaskId, setDependentTaskId] = useState(tasks[1]?.id || '')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sourceTaskId || !dependentTaskId) {
      setError('Both upstream and downstream tasks must be selected.')
      return
    }

    if (sourceTaskId === dependentTaskId) {
      setError('A task cannot depend on itself.')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/dependencies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceTaskId, dependentTaskId })
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to create dependency link')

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
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between p-4 border-b border-neutral-800 bg-neutral-950/50">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-neutral-100 text-sm">Link Task Dependency</h3>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-900/60 text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-neutral-300 font-semibold mb-1">
              Upstream Task (Blocks downstream work):
            </label>
            <select
              value={sourceTaskId}
              onChange={(e) => setSourceTaskId(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-md p-2.5 text-neutral-200"
            >
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.project?.name}) • Assignee: {t.assignee?.name || 'Unassigned'}
                </option>
              ))}
            </select>
          </div>

          <div className="text-center text-neutral-500 font-bold">↓ BLOCKS ↓</div>

          <div>
            <label className="block text-neutral-300 font-semibold mb-1">
              Downstream Dependent Task (Cannot start until upstream is done):
            </label>
            <select
              value={dependentTaskId}
              onChange={(e) => setDependentTaskId(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-md p-2.5 text-neutral-200"
            >
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.project?.name}) • Assignee: {t.assignee?.name || 'Unassigned'}
                </option>
              ))}
            </select>
          </div>

          <div className="p-2.5 rounded-lg bg-neutral-950/60 border border-neutral-800 text-[11px] text-neutral-400">
            Note: The backend algorithm will check for circular dependency loops and enforce DAG integrity before saving.
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-800">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="border-neutral-800 text-neutral-400">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
              {isLoading ? 'Verifying...' : 'Establish Dependency Link'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

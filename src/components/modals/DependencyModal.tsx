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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-white border border-[#E5ECE8] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 text-[#1A2E2B]">
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#F0F4F2] bg-[#F7F9F8]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#E6F4F1] border border-[#C6E8E2] flex items-center justify-center text-[#0F766E]">
              <Link2 className="w-4 h-4" />
            </div>
            <h3 className="font-serif text-lg font-normal text-[#1A2E2B]">Link Task Dependency</h3>
          </div>
          <button onClick={onClose} className="text-[#809490] hover:text-[#1A2E2B] p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-[#FDF0ED] border border-[#FADCD7] text-[#D9383A] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#D9383A] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-[#1A2E2B] font-semibold mb-1">
              Upstream Task (Blocks downstream work):
            </label>
            <select
              value={sourceTaskId}
              onChange={(e) => setSourceTaskId(e.target.value)}
              className="w-full bg-[#F7F9F8] border border-[#E5ECE8] rounded-xl p-2.5 text-[#1A2E2B]"
            >
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.project?.name}) • Assignee: {t.assignee?.name || 'Unassigned'}
                </option>
              ))}
            </select>
          </div>

          <div className="text-center text-[#809490] font-bold">↓ BLOCKS ↓</div>

          <div>
            <label className="block text-[#1A2E2B] font-semibold mb-1">
              Downstream Dependent Task (Cannot start until upstream is done):
            </label>
            <select
              value={dependentTaskId}
              onChange={(e) => setDependentTaskId(e.target.value)}
              className="w-full bg-[#F7F9F8] border border-[#E5ECE8] rounded-xl p-2.5 text-[#1A2E2B]"
            >
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.project?.name}) • Assignee: {t.assignee?.name || 'Unassigned'}
                </option>
              ))}
            </select>
          </div>

          <div className="p-3 rounded-xl bg-[#F7F9F8] border border-[#E5ECE8] text-[11px] text-[#5A716E]">
            Note: The backend graph solver checks for cycle loops (DFS reachability) and enforces DAG integrity before saving.
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#F0F4F2]">
            <Button type="button" variant="outline" size="sm" onClick={onClose} className="border-[#D1DCD6] text-[#5A716E] rounded-xl">
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading} size="sm" className="bg-[#0A3B39] hover:bg-[#072B29] text-white font-semibold rounded-xl px-4">
              {isLoading ? 'Verifying...' : 'Establish Dependency Link'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

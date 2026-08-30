"use client"

import React, { useState, useEffect } from 'react'
import { X, UserPlus, Users, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface EmployeeModalProps {
  isOpen: boolean
  onClose: () => void
  employee?: any
  skills: any[]
  onSuccess: () => void
}

export function EmployeeModal({
  isOpen,
  onClose,
  employee,
  skills,
  onSuccess
}: EmployeeModalProps) {
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [weeklyCapacityHours, setWeeklyCapacityHours] = useState(40)
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (employee) {
      setName(employee.name || '')
      setRole(employee.role || '')
      setWeeklyCapacityHours(employee.weeklyCapacityHours || 40)
      // find skill IDs from employee.skills
      if (employee.skills && Array.isArray(employee.skills)) {
        if (typeof employee.skills[0] === 'string') {
          const matchedIds = skills.filter((s) => employee.skills.includes(s.name)).map((s) => s.id)
          setSelectedSkillIds(matchedIds)
        } else {
          setSelectedSkillIds(employee.skills.map((es: any) => es.skillId || es.id))
        }
      }
    } else {
      setName('')
      setRole('')
      setWeeklyCapacityHours(40)
      setSelectedSkillIds([])
    }
  }, [employee, skills, isOpen])

  if (!isOpen) return null

  const toggleSkill = (skillId: string) => {
    setSelectedSkillIds((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !role) {
      setError('Name and role are required.')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const payload = {
        name,
        role,
        weeklyCapacityHours: Number(weeklyCapacityHours),
        skillIds: selectedSkillIds
      }

      const url = employee ? `/api/employees/${employee.employeeId || employee.id}` : '/api/employees'
      const method = employee ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save employee')

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to remove this employee?')) return
    const id = employee.employeeId || employee.id
    await fetch(`/api/employees/${id}`, { method: 'DELETE' })
    onSuccess()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/80 backdrop-blur-sm">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between p-4 border-b border-neutral-800 bg-neutral-950/50">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            <h3 className="font-bold text-neutral-100 text-sm">
              {employee ? 'Edit Team Member' : 'Add Team Member'}
            </h3>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-900/60 text-rose-300">{error}</div>}

          <div>
            <label className="block text-neutral-300 font-semibold mb-1">Full Name *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Maya Lin"
              className="bg-neutral-950 border-neutral-800 text-xs"
            />
          </div>

          <div>
            <label className="block text-neutral-300 font-semibold mb-1">Role / Specialization *</label>
            <Input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Senior Frontend Engineer"
              className="bg-neutral-950 border-neutral-800 text-xs"
            />
          </div>

          <div>
            <label className="block text-neutral-300 font-semibold mb-1">Weekly Capacity (Hours)</label>
            <Input
              type="number"
              value={weeklyCapacityHours}
              onChange={(e) => setWeeklyCapacityHours(Number(e.target.value))}
              className="bg-neutral-950 border-neutral-800 text-xs"
            />
          </div>

          <div>
            <label className="block text-neutral-300 font-semibold mb-1.5">Skills & Qualifications</label>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 bg-neutral-950 rounded-lg border border-neutral-800">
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

          <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
            {employee ? (
              <Button type="button" variant="ghost" size="sm" onClick={handleDelete} className="text-rose-400 hover:text-rose-300 p-0 text-xs">
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                Remove
              </Button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} className="border-neutral-800 text-neutral-400">
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading} size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
                {isLoading ? 'Saving...' : employee ? 'Update Member' : 'Add Member'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

"use client"

import React, { useState } from 'react'
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Clock,
  Flame,
  Layers,
  Plus,
  ShieldAlert,
  UserCheck,
  UserPlus,
  Users,
  Edit2,
  Trash2
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { EmployeeWorkload } from '@/lib/workload'

interface TeamViewProps {
  workloads: EmployeeWorkload[]
  skills: any[]
  onRefresh: () => void
  onOpenEmployeeModal: (employee?: any) => void
}

export function TeamView({
  workloads,
  skills,
  onRefresh,
  onOpenEmployeeModal
}: TeamViewProps) {
  const [filterRole, setFilterRole] = useState<string>('ALL')

  const roles = ['ALL', ...Array.from(new Set(workloads.map((w) => w.role)))]
  const filtered = filterRole === 'ALL' ? workloads : workloads.filter((w) => w.role === filterRole)

  return (
    <div className="space-y-6">
      {/* Header with Title and Add Employee Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h2 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <span>Team Workload & Capacity Intelligence</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Real-time utilization, critical-path impact, and skill matching across {workloads.length} team members.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => onOpenEmployeeModal()}
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Team Member</span>
          </Button>
        </div>
      </div>

      {/* Role Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {roles.map((role) => (
          <button
            key={role}
            onClick={() => setFilterRole(role)}
            className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-colors ${
              filterRole === role
                ? 'bg-neutral-800 text-neutral-100 border-neutral-700'
                : 'text-neutral-400 border-neutral-800/80 hover:bg-neutral-900 hover:text-neutral-200'
            }`}
          >
            {role}
          </button>
        ))}
      </div>

      {/* Employee Workload Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((emp) => {
          const isCritical = emp.status === 'CRITICAL'
          const isOverloaded = emp.status === 'OVERLOADED'
          const isNear = emp.status === 'NEAR_CAPACITY'

          return (
            <Card
              key={emp.employeeId}
              className={`bg-neutral-900 border-neutral-800 flex flex-col justify-between hover:border-neutral-700 transition-all ${
                isCritical
                  ? 'border-rose-900/60 shadow-lg shadow-rose-950/20'
                  : isOverloaded
                  ? 'border-rose-800/40'
                  : isNear
                  ? 'border-amber-800/40'
                  : ''
              }`}
            >
              <CardHeader className="pb-3 border-b border-neutral-800/60">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-neutral-100 text-sm">{emp.name}</h3>
                      <button
                        onClick={() => onOpenEmployeeModal(emp)}
                        className="text-neutral-500 hover:text-neutral-300 p-0.5"
                        title="Edit employee"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="text-xs text-neutral-400 flex items-center gap-1.5 mt-0.5">
                      <Briefcase className="w-3 h-3 text-neutral-500" />
                      <span>{emp.role}</span>
                    </p>
                  </div>

                  <Badge
                    variant={isCritical || isOverloaded ? 'destructive' : isNear ? 'secondary' : 'outline'}
                    className={`text-[10px] px-2 py-0.5 ${
                      isCritical
                        ? 'bg-rose-600 text-white animate-pulse'
                        : isOverloaded
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : isNear
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    }`}
                  >
                    {emp.status.replace('_', ' ')}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-4 space-y-4 flex-1 flex flex-col justify-between">
                {/* Utilization Progress & Capacity */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-400 font-medium">7-Day Utilization</span>
                    <span
                      className={`font-bold ${
                        isCritical || isOverloaded
                          ? 'text-rose-400'
                          : isNear
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {emp.utilization}% ({emp.allocatedHours}h / {emp.horizonCapacityHours}h)
                    </span>
                  </div>
                  <Progress
                    value={Math.min(100, emp.utilization)}
                    className={`h-2 bg-neutral-800 ${
                      isCritical || isOverloaded
                        ? '[&>div]:bg-rose-500'
                        : isNear
                        ? '[&>div]:bg-amber-500'
                        : '[&>div]:bg-emerald-500'
                    }`}
                  />
                  <div className="flex items-center justify-between text-[11px] text-neutral-500">
                    <span>Available Capacity: {emp.availableCapacity}h</span>
                    <span>Weekly Limit: {emp.weeklyCapacityHours}h/wk</span>
                  </div>
                </div>

                {/* Critical Path Impact Warning */}
                {emp.blockingTasksCount > 0 && (
                  <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-900/40 text-amber-300 text-xs flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Critical-Path Impact:</span> Holds {emp.blockingTasksCount} task(s) blocking downstream work.
                    </div>
                  </div>
                )}

                {/* Skills Tags */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-neutral-400">Verified Skills:</div>
                  <div className="flex flex-wrap gap-1">
                    {emp.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-neutral-800 text-neutral-300 border border-neutral-700/80"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Active Assigned Tasks */}
                <div className="space-y-1.5 pt-2 border-t border-neutral-800">
                  <div className="text-[11px] font-medium text-neutral-400 flex items-center justify-between">
                    <span>Active Tasks ({emp.activeTasks.length}):</span>
                  </div>
                  <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
                    {emp.activeTasks.length === 0 ? (
                      <p className="text-[11px] text-neutral-500 italic">No tasks currently assigned.</p>
                    ) : (
                      emp.activeTasks.map((t) => (
                        <div
                          key={t.id}
                          className="p-1.5 rounded bg-neutral-950/60 border border-neutral-800 text-xs flex items-center justify-between"
                        >
                          <div className="truncate max-w-[170px]" title={t.title}>
                            <span className="font-medium text-neutral-200">{t.title}</span>
                            <span className="text-[10px] text-neutral-500 block truncate">{t.projectName}</span>
                          </div>
                          <span className="text-[10px] font-semibold text-neutral-400 bg-neutral-900 px-1.5 py-0.5 rounded border border-neutral-800">
                            {t.remainingHours}h
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

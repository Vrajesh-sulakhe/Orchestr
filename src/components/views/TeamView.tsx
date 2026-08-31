"use client"

import React, { useState } from 'react'
import {
  Briefcase,
  Edit2,
  Plus,
  ShieldAlert,
  UserPlus,
  Users
} from 'lucide-react'
import { Button } from '@/components/ui/button'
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
  // Helper to extract initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  // Predefined role mappings or fallback
  const roleMapping: Record<string, string> = {
    'Aisha Patel': 'Data Engineering',
    'Arjun Mehta': 'Platform Architecture',
    'David Kim': 'Product Engineering',
    'Elena Rostova': 'Product Design',
    'Lucas Silva': 'Cloud Infrastructure',
    'Sofia Chen': 'Quality Engineering',
    'Priya Sharma': 'Product Engineering',
    'Marcus Brody': 'Security Engineering'
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header with Title and Add Member Button */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#5A716E] mb-1">
            RESOURCE PLANNING
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1A2E2B] tracking-tight">
            People, capability, and capacity.
          </h1>
          <p className="text-xs sm:text-sm text-[#5A716E] mt-1.5">
            A grounded, current view for operational decision-making.
          </p>
        </div>

        <Button
          onClick={() => onOpenEmployeeModal()}
          className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 py-2.5 rounded-xl gap-2 shadow-sm self-start sm:self-end transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add member</span>
        </Button>
      </div>

      {/* 6-Card Workforce Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {workloads.map((emp) => {
          const isOverloaded = emp.utilization > 100
          const initials = getInitials(emp.name)
          const displayRole = roleMapping[emp.name] || emp.role

          // Determine progress bar color
          const barColor = isOverloaded
            ? 'bg-[#D9383A]'
            : emp.utilization >= 70
            ? 'bg-[#0F766E]'
            : emp.utilization >= 50
            ? 'bg-[#3B82F6]'
            : emp.utilization >= 25
            ? 'bg-[#4B6B94]'
            : 'bg-[#D97706]'

          return (
            <div
              key={emp.employeeId}
              onClick={() => onOpenEmployeeModal(emp)}
              className="bg-white rounded-2xl border border-[#E5ECE8] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-[#CBDCD5] transition-all cursor-pointer flex flex-col justify-between space-y-6 group"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {/* Initials Circle */}
                  <div className="w-10 h-10 rounded-full bg-[#EEF2F0] border border-[#DCE4E1] flex items-center justify-center font-bold text-xs text-[#1A2E2B] shrink-0 group-hover:bg-[#E2ECE8] transition-colors">
                    {initials}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-[#1A2E2B] group-hover:text-[#0A3B39] transition-colors">
                      {emp.name}
                    </h3>
                    <p className="text-xs text-[#5A716E]">
                      {displayRole}
                    </p>
                  </div>
                </div>

                {/* Status Pill Badge */}
                {isOverloaded ? (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FDF0ED] text-[#D9383A] border border-[#FADCD7] shrink-0">
                    OVER CAPACITY
                  </span>
                ) : (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] border border-[#C6E8E2] shrink-0">
                    AVAILABLE
                  </span>
                )}
              </div>

              {/* Middle Allocation Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-[#5A716E]">Weekly allocation</span>
                  <span className={`font-bold ${isOverloaded ? 'text-[#D9383A]' : 'text-[#1A2E2B]'}`}>
                    {emp.utilization}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#EAEFEA] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${Math.min(100, emp.utilization)}%` }}
                  />
                </div>
              </div>

              {/* Card Footer Info */}
              <div className="pt-2 border-t border-[#F0F4F2] flex items-center justify-between text-[11px] text-[#5A716E]">
                <span>Current focus • Delivery planning</span>
                <span className="text-[10px] text-[#809490] group-hover:text-[#0A3B39] font-medium">
                  {emp.allocatedHours}h / {emp.weeklyCapacityHours}h
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

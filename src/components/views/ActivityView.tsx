"use client"

import React from 'react'
import {
  Activity,
  CheckCircle2,
  Clock,
  Code2,
  FileCode,
  Flame,
  Layers,
  Sparkles,
  User,
  XCircle
} from 'lucide-react'

interface ActivityViewProps {
  auditLogs: any[]
}

export function ActivityView({ auditLogs }: ActivityViewProps) {
  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#5A716E] mb-1">
            GOVERNANCE & AUDIT
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1A2E2B] tracking-tight">
            Audit trail & operations stream.
          </h1>
          <p className="text-xs sm:text-sm text-[#5A716E] mt-1.5">
            Chronological record of all agent detections, optimization proposals, and approved database transitions.
          </p>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0F4F2]">
          <h2 className="font-serif text-lg font-normal text-[#1A2E2B]">
            System Activity Log ({auditLogs?.length || 0} events)
          </h2>
          <span className="text-[11px] text-[#809490]">Live synchronized</span>
        </div>

        {(!auditLogs || auditLogs.length === 0) ? (
          <div className="text-center py-10 text-xs text-[#809490] italic">
            No audit logs recorded yet.
          </div>
        ) : (
          <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E5ECE8]">
            {auditLogs.map((log: any) => {
              let parsedDetails: any = null
              try {
                parsedDetails = JSON.parse(log.details)
              } catch {
                parsedDetails = log.details
              }

              const isApplied = log.action.includes('APPLIED')
              const isProposal = log.action.includes('PROPOSAL')
              const isRiskAlert = log.action.includes('RISK_DETECTED')

              return (
                <div key={log.id} className="relative group">
                  {/* Circle point */}
                  <div
                    className={`absolute -left-[27px] top-1.5 h-4 w-4 rounded-full border flex items-center justify-center bg-white ${
                      isApplied
                        ? 'border-[#0F766E] text-[#0F766E]'
                        : isProposal
                        ? 'border-[#0A3B39] text-[#0A3B39]'
                        : isRiskAlert
                        ? 'border-[#D9383A] text-[#D9383A]'
                        : 'border-[#809490] text-[#809490]'
                    }`}
                  >
                    <div
                      className={`h-1.5 w-1.5 rounded-full ${
                        isApplied
                          ? 'bg-[#0F766E]'
                          : isProposal
                          ? 'bg-[#0A3B39]'
                          : isRiskAlert
                          ? 'bg-[#D9383A]'
                          : 'bg-[#809490]'
                      }`}
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-[#F7F9F8] border border-[#E5ECE8] space-y-2 hover:border-[#CBDCD5] transition-colors">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                          isApplied
                            ? 'bg-[#E6F4F1] text-[#0F766E] border-[#C6E8E2]'
                            : isProposal
                            ? 'bg-[#E6F4F1] text-[#0A3B39] border-[#C6E8E2]'
                            : isRiskAlert
                            ? 'bg-[#FDF0ED] text-[#D9383A] border-[#FADCD7]'
                            : 'bg-white text-[#5A716E] border-[#E5ECE8]'
                        }`}
                      >
                        {log.action}
                      </span>
                      <span className="text-[11px] text-[#809490] font-mono">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>

                    {parsedDetails && (
                      <div className="bg-white rounded-lg p-3 border border-[#E5ECE8] font-mono text-[11px] text-[#1A2E2B] overflow-x-auto">
                        <pre className="whitespace-pre-wrap">{JSON.stringify(parsedDetails, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface ActivityViewProps {
  auditLogs: any[]
}

export function ActivityView({ auditLogs }: ActivityViewProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h2 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" />
            <span>Agent Operations & Mutation Audit Trail</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Immutable log of all AI agent detections, scenario proposals, manager approvals, and database state transitions.
          </p>
        </div>
      </div>

      {/* Activity Timeline */}
      <Card className="bg-neutral-900 border-neutral-800">
        <CardHeader className="pb-3 border-b border-neutral-800">
          <CardTitle className="text-sm font-semibold text-neutral-200">System Activity Stream</CardTitle>
          <CardDescription className="text-xs">
            Showing the last {auditLogs?.length || 0} recorded audit events.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          {(!auditLogs || auditLogs.length === 0) ? (
            <div className="text-center p-8 text-xs text-neutral-500 italic">
              No audit logs recorded yet.
            </div>
          ) : (
            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-800">
              {auditLogs.map((log: any) => {
                let parsedDetails: any = null
                try {
                  parsedDetails = JSON.parse(log.details)
                } catch {
                  parsedDetails = log.details
                }

                const isApplied = log.action.includes('APPLIED')
                const isProposal = log.action.includes('PROPOSAL')
                const isTask = log.action.includes('TASK')

                return (
                  <div key={log.id} className="relative group">
                    {/* Circle icon */}
                    <div
                      className={`absolute -left-[27px] top-1 h-5 w-5 rounded-full border flex items-center justify-center bg-neutral-950 ${
                        isApplied
                          ? 'border-emerald-500 text-emerald-400'
                          : isProposal
                          ? 'border-indigo-500 text-indigo-400'
                          : 'border-neutral-700 text-neutral-400'
                      }`}
                    >
                      {isApplied ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : isProposal ? (
                        <Sparkles className="w-3 h-3" />
                      ) : (
                        <Clock className="w-3 h-3" />
                      )}
                    </div>

                    <div className="p-4 rounded-xl bg-neutral-950/70 border border-neutral-800/80 space-y-2 hover:border-neutral-700 transition-colors">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={`text-[10px] font-bold ${
                              isApplied
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : isProposal
                                ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                                : 'bg-neutral-800 text-neutral-300 border-neutral-700'
                            }`}
                          >
                            {log.action}
                          </Badge>
                        </div>
                        <span className="text-[11px] text-neutral-500 font-mono">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>

                      {/* Details renderer */}
                      {parsedDetails && (
                        <div className="bg-neutral-900 rounded-lg p-3 border border-neutral-800/60 font-mono text-[11px] text-neutral-300 overflow-x-auto">
                          <pre className="whitespace-pre-wrap">{JSON.stringify(parsedDetails, null, 2)}</pre>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

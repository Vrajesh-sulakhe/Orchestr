import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getTeamWorkload, findBottlenecks } from '@/lib/workload'
import { getAllProjectsRisk } from '@/lib/risk'

const prisma = new PrismaClient()

export async function GET() {
  try {
    const [workloads, bottlenecks, risks, projects, tasks, skills, proposals, auditLogs] =
      await Promise.all([
        getTeamWorkload(),
        findBottlenecks(),
        getAllProjectsRisk(),
        prisma.project.findMany({
          include: { tasks: true },
          orderBy: { priority: 'desc' }
        }),
        prisma.task.findMany({
          include: {
            assignee: true,
            project: true,
            requiredSkills: { include: { skill: true } },
            dependsOn: { include: { sourceTask: true } },
            dependedBy: { include: { dependentTask: true } }
          },
          orderBy: [{ priority: 'desc' }, { deadline: 'asc' }]
        }),
        prisma.skill.findMany({ orderBy: { name: 'asc' } }),
        prisma.optimizationProposal.findMany({
          include: { changes: true },
          orderBy: { createdAt: 'desc' }
        }),
        prisma.auditLog.findMany({
          orderBy: { timestamp: 'desc' },
          take: 30
        })
      ])

    // Overall team health metrics
    const totalEmployees = workloads.length
    const totalActiveTasks = tasks.filter((t) => t.status !== 'DONE').length
    const totalCapacity = workloads.reduce((s, w) => s + w.horizonCapacityHours, 0)
    const totalAllocated = workloads.reduce((s, w) => s + w.allocatedHours, 0)
    const overallUtilization = totalCapacity > 0 ? Math.round((totalAllocated / totalCapacity) * 1000) / 10 : 0

    const overloadedMembers = workloads.filter((w) => w.isOverloaded)
    const underutilizedMembers = workloads.filter((w) => w.utilization < 40)
    const projectsAtRisk = risks.filter((r) => r.riskScore >= 50)

    let teamHealthStatus: 'OPTIMAL' | 'MODERATE_RISK' | 'CRITICAL_RISK' = 'OPTIMAL'
    if (overloadedMembers.length > 0 || projectsAtRisk.length > 0) {
      teamHealthStatus = overloadedMembers.length > 1 || projectsAtRisk.some((r) => r.riskScore >= 75)
        ? 'CRITICAL_RISK'
        : 'MODERATE_RISK'
    }

    return NextResponse.json({
      teamHealth: {
        totalEmployees,
        totalActiveTasks,
        totalCapacity,
        totalAllocated,
        overallUtilization,
        overloadedCount: overloadedMembers.length,
        underutilizedCount: underutilizedMembers.length,
        atRiskProjectsCount: projectsAtRisk.length,
        status: teamHealthStatus
      },
      workloads,
      bottlenecks,
      risks,
      projects,
      tasks,
      skills,
      proposals,
      auditLogs,
      timestamp: new Date().toISOString()
    })
  } catch (error: any) {
    console.error('State API Error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

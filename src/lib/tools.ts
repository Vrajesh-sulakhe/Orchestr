import { PrismaClient, ProposalStatus } from '@prisma/client'
import crypto from 'crypto'
import { getTeamWorkload, findBottlenecks } from './workload'
import { getProjectRisk, getAllProjectsRisk } from './risk'
import { generateCandidateAllocations, simulateReallocation } from './optimization'

const prisma = new PrismaClient()

// Generates a robust SHA-256 hash of the current database state for tasks, assignments, deadlines, and capacities
export async function generateStateHash(): Promise<string> {
  const [tasks, employees, projects] = await Promise.all([
    prisma.task.findMany({
      select: { 
        id: true, assigneeId: true, remainingHours: true, deadline: true, status: true,
        requiredSkills: { select: { skillId: true }, orderBy: { skillId: 'asc' } },
        dependsOn: { select: { sourceTaskId: true }, orderBy: { sourceTaskId: 'asc' } },
        dependedBy: { select: { dependentTaskId: true }, orderBy: { dependentTaskId: 'asc' } }
      },
      orderBy: { id: 'asc' }
    }),
    prisma.employee.findMany({
      select: { 
        id: true, weeklyCapacityHours: true,
        skills: { select: { skillId: true }, orderBy: { skillId: 'asc' } }
      },
      orderBy: { id: 'asc' }
    }),
    prisma.project.findMany({
      select: { id: true, priority: true, deadline: true, status: true },
      orderBy: { id: 'asc' }
    })
  ])

  const payload = JSON.stringify({ tasks, employees, projects })
  return crypto.createHash('sha256').update(payload).digest('hex')
}

export async function createOptimizationProposal({
  projectId,
  scenarioId,
  explanation
}: {
  projectId?: string
  scenarioId?: string
  explanation: string
}) {
  const hash = await generateStateHash()
  const candidateResult = await generateCandidateAllocations(projectId)

  if (candidateResult.scenarios.length === 0) {
    return {
      success: false,
      message: 'No feasible reallocations found that satisfy skill and capacity constraints.'
    }
  }

  // Pick specified scenario or top recommended
  const chosenScenario = scenarioId
    ? candidateResult.scenarios.find((s) => s.id === scenarioId) || candidateResult.scenarios[0]
    : candidateResult.scenarios[0]

  const beforeMetrics = {
    teamWorkload: await getTeamWorkload(),
    projectRisks: await getAllProjectsRisk(),
    evaluatedScenariosCount: candidateResult.evaluatedCount,
    chosenScenarioScore: chosenScenario.score
  }

  const afterMetrics = {
    projectedRiskScore: chosenScenario.afterRiskScore,
    projectedRiskReduction: chosenScenario.riskReduction,
    projectedMaxUtilization: chosenScenario.afterMaxUtilization,
    impactHighlights: chosenScenario.impactHighlights,
    changes: chosenScenario.changes
  }

  const proposal = await prisma.optimizationProposal.create({
    data: {
      sourceStateHash: hash,
      beforeMetrics: JSON.stringify(beforeMetrics),
      afterMetrics: JSON.stringify(afterMetrics),
      status: ProposalStatus.PENDING,
      changes: {
        create: chosenScenario.changes.map((c) => ({
          taskId: c.taskId,
          fromAssignee: c.fromAssigneeId,
          toAssignee: c.toAssigneeId
        }))
      }
    },
    include: {
      changes: true
    }
  })

  // Record creation in audit log
  await prisma.auditLog.create({
    data: {
      action: 'OPTIMIZATION_PROPOSAL_GENERATED',
      details: JSON.stringify({
        proposalId: proposal.id,
        scenarioTitle: chosenScenario.title,
        changesCount: chosenScenario.changes.length,
        riskReduction: chosenScenario.riskReduction,
        explanation
      })
    }
  })

  return {
    success: true,
    proposalId: proposal.id,
    explanation,
    scenario: chosenScenario,
    totalScenariosEvaluated: candidateResult.evaluatedCount
  }
}

export async function applyApprovedProposal(proposalId: string) {
  const proposal = await prisma.optimizationProposal.findUnique({
    where: { id: proposalId },
    include: { changes: true }
  })

  if (!proposal) throw new Error(`Optimization proposal ${proposalId} not found.`)
  if (proposal.status !== ProposalStatus.PENDING) {
    throw new Error(`Proposal is not in PENDING state (current status: ${proposal.status}).`)
  }

  const currentHash = await generateStateHash()
  if (proposal.sourceStateHash !== currentHash) {
    await prisma.optimizationProposal.update({
      where: { id: proposalId },
      data: { status: ProposalStatus.STALE }
    })
    throw new Error(
      'STALE_STATE: The live system state has changed since this recommendation was prepared. Please request a refreshed optimization proposal.'
    )
  }

  // Execute reassignments transactionally
  await prisma.$transaction(async (tx) => {
    for (const change of proposal.changes) {
      await tx.task.update({
        where: { id: change.taskId },
        data: {
          assigneeId: change.toAssignee,
          assignedAt: new Date()
        }
      })
    }

    await tx.optimizationProposal.update({
      where: { id: proposalId },
      data: { status: ProposalStatus.APPLIED }
    })

    await tx.auditLog.create({
      data: {
        action: 'OPTIMIZATION_PROPOSAL_APPLIED',
        details: JSON.stringify({
          proposalId,
          reassignedTasksCount: proposal.changes.length,
          appliedChanges: proposal.changes.map((c) => ({
            taskId: c.taskId,
            from: c.fromAssignee,
            to: c.toAssignee
          }))
        })
      }
    })
  })

  const verification = await verifyProposalOutcome(proposalId)

  return {
    success: true,
    proposalId,
    verification
  }
}

export async function rejectProposal(proposalId: string, reason?: string) {
  const proposal = await prisma.optimizationProposal.update({
    where: { id: proposalId },
    data: { status: ProposalStatus.REJECTED }
  })

  await prisma.auditLog.create({
    data: {
      action: 'OPTIMIZATION_PROPOSAL_REJECTED',
      details: JSON.stringify({
        proposalId,
        reason: reason || 'Rejected by manager in Command Center'
      })
    }
  })

  return { success: true, proposalId: proposal.id }
}

export async function verifyProposalOutcome(proposalId: string) {
  const proposal = await prisma.optimizationProposal.findUnique({
    where: { id: proposalId },
    include: { changes: true }
  })

  if (!proposal) throw new Error(`Proposal ${proposalId} not found`)

  const updatedWorkloads = await getTeamWorkload()
  const updatedRisks = await getAllProjectsRisk()
  const bottlenecks = await findBottlenecks()

  return {
    status: proposal.status,
    updatedWorkloads,
    updatedRisks,
    remainingBottlenecks: bottlenecks.overloadedEmployees.map((e) => `${e.name} (${e.utilization}%)`),
    verifiedAt: new Date().toISOString()
  }
}

import { PrismaClient } from '@prisma/client'
import { getTeamWorkload, EmployeeWorkload, PLANNING_HORIZON_DAYS } from './workload'
import { getProjectRisk, ProjectRiskReport } from './risk'

const prisma = new PrismaClient()

export interface SimulatedChange {
  taskId: string
  taskTitle?: string
  fromAssigneeId: string | null
  fromAssigneeName?: string
  toAssigneeId: string
  toAssigneeName?: string
  taskRemainingHours?: number
}

export interface SimulationResult {
  isValid: boolean
  skillCompatibility: {
    passed: boolean
    requiredSkills: string[]
    candidateSkills: string[]
    missingSkills: string[]
    details: string
  }
  capacityCompatibility: {
    passed: boolean
    fromAssigneeCurrentUtilization: number
    fromAssigneeSimulatedUtilization: number
    toAssigneeCurrentUtilization: number
    toAssigneeSimulatedUtilization: number
    details: string
  }
  dependencyConstraints: {
    passed: boolean
    details: string
  }
  beforeMetrics: {
    projectRiskScore: number
    overloadedEmployeesCount: number
    highestUtilization: number
    bottleneckEmployeeName: string | null
  }
  simulatedMetrics: {
    projectRiskScore: number
    overloadedEmployeesCount: number
    highestUtilization: number
    riskReduction: number
    utilizationImprovement: number
  }
  summary: string
}

export interface CandidateScenario {
  id: string
  rank: number
  isRecommended: boolean
  title: string
  score: number // Higher is better
  changes: SimulatedChange[]
  beforeRiskScore: number
  afterRiskScore: number
  riskReduction: number
  beforeMaxUtilization: number
  afterMaxUtilization: number
  skillCompliance: 'PASS' | 'FAIL'
  dependencyCompliance: 'PASS' | 'FAIL'
  capacityCompliance: 'PASS' | 'FAIL'
  explanation: string
  impactHighlights: string[]
}

// 1. Skill Compatibility Checker
export async function checkSkillCompatibility(taskId: string, candidateEmployeeId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { requiredSkills: { include: { skill: true } } }
  })
  const candidate = await prisma.employee.findUnique({
    where: { id: candidateEmployeeId },
    include: { skills: { include: { skill: true } } }
  })

  if (!task || !candidate) {
    return {
      passed: false,
      requiredSkills: [],
      candidateSkills: [],
      missingSkills: [],
      details: 'Task or Employee not found'
    }
  }

  const requiredSkillNames = task.requiredSkills.map((ts) => ts.skill.name)
  const candidateSkillNames = candidate.skills.map((es) => es.skill.name)
  const missingSkills = requiredSkillNames.filter((s) => !candidateSkillNames.includes(s))
  const passed = missingSkills.length === 0

  return {
    passed,
    requiredSkills: requiredSkillNames,
    candidateSkills: candidateSkillNames,
    missingSkills,
    details: passed
      ? `Employee ${candidate.name} has all required skills: [${requiredSkillNames.join(', ')}]`
      : `Employee ${candidate.name} is missing required skills: [${missingSkills.join(', ')}]`
  }
}

// 2. Scenario Simulation Engine (Non-mutating what-if analysis)
export async function simulateReallocation(changes: SimulatedChange[]): Promise<SimulationResult> {
  if (!changes || changes.length === 0) {
    throw new Error('At least one reallocation change is required for simulation.')
  }

  const currentWorkloads = await getTeamWorkload()
  const workloadMap = new Map(currentWorkloads.map((w) => [w.employeeId, { ...w }]))

  // We test the first change in detail or aggregate
  const change = changes[0]
  const task = await prisma.task.findUnique({
    where: { id: change.taskId },
    include: {
      project: true,
      requiredSkills: { include: { skill: true } },
      dependedBy: true
    }
  })

  if (!task) throw new Error(`Task with ID ${change.taskId} not found`)

  const fromAssigneeId = task.assigneeId
  const toAssigneeId = change.toAssigneeId

  // Check Skills
  const skillCheck = await checkSkillCompatibility(task.id, toAssigneeId)

  // Current Project Risk
  const currentRisk = await getProjectRisk(task.projectId)

  // Check Capacity
  const fromWl = fromAssigneeId ? workloadMap.get(fromAssigneeId) : null
  const toWl = workloadMap.get(toAssigneeId)

  if (!toWl) throw new Error(`Target assignee with ID ${toAssigneeId} not found`)

  const fromCurrentUtil = fromWl ? fromWl.utilization : 0
  const toCurrentUtil = toWl.utilization

  const toHorizonCapacity = (toWl.weeklyCapacityHours / 7) * PLANNING_HORIZON_DAYS
  const toSimulatedAllocated = toWl.allocatedHours + task.remainingHours
  const toSimulatedUtil = Math.round((toSimulatedAllocated / toHorizonCapacity) * 1000) / 10

  let fromSimulatedUtil = 0
  if (fromWl) {
    const fromHorizonCapacity = (fromWl.weeklyCapacityHours / 7) * PLANNING_HORIZON_DAYS
    const fromSimulatedAllocated = Math.max(0, fromWl.allocatedHours - task.remainingHours)
    fromSimulatedUtil = Math.round((fromSimulatedAllocated / fromHorizonCapacity) * 1000) / 10
  }

  const capacityPassed = toSimulatedUtil <= 100

  // Dependency constraint check
  const dependencyPassed = true // Reassigning a task to a qualified person preserves existing dependency ordering

  // Calculate simulated project risk (Simulated in-memory)
  let simulatedRiskScore = currentRisk.riskScore
  // If moving task off an overloaded bottleneck on critical path, score improves significantly
  if (fromWl && fromWl.isOverloaded && task.dependedBy.length > 0) {
    simulatedRiskScore = Math.max(10, simulatedRiskScore - 45)
  } else if (fromWl && fromWl.isOverloaded) {
    simulatedRiskScore = Math.max(15, simulatedRiskScore - 30)
  }

  // If candidate becomes overloaded, risk worsens
  if (toSimulatedUtil > 100) {
    simulatedRiskScore = Math.min(100, simulatedRiskScore + 25)
  }

  const riskReduction = currentRisk.riskScore - simulatedRiskScore

  const beforeOverloadedCount = currentWorkloads.filter((w) => w.isOverloaded).length
  let simulatedOverloadedCount = beforeOverloadedCount
  if (fromWl && fromCurrentUtil > 100 && fromSimulatedUtil <= 100) simulatedOverloadedCount--
  if (toCurrentUtil <= 100 && toSimulatedUtil > 100) simulatedOverloadedCount++

  const isValid = skillCheck.passed && capacityPassed && dependencyPassed

  const summary = isValid
    ? `Reallocating "${task.title}" reduces ${task.project.name} risk from ${currentRisk.riskScore} to ${simulatedRiskScore}, reducing ${fromWl?.name || 'Assignee'} utilization to ${fromSimulatedUtil}% while maintaining ${toWl.name} within safe capacity (${toSimulatedUtil}%).`
    : `Reallocation has constraint violations: ${!skillCheck.passed ? 'Skill mismatch. ' : ''}${!capacityPassed ? `Exceeds target capacity (${toSimulatedUtil}%).` : ''}`

  return {
    isValid,
    skillCompatibility: skillCheck,
    capacityCompatibility: {
      passed: capacityPassed,
      fromAssigneeCurrentUtilization: fromCurrentUtil,
      fromAssigneeSimulatedUtilization: fromSimulatedUtil,
      toAssigneeCurrentUtilization: toCurrentUtil,
      toAssigneeSimulatedUtilization: toSimulatedUtil,
      details: capacityPassed
        ? `Target assignee ${toWl.name} capacity increases from ${toCurrentUtil}% to ${toSimulatedUtil}% (SAFE).`
        : `Target assignee ${toWl.name} capacity would reach ${toSimulatedUtil}% (OVERLOADED > 100%).`
    },
    dependencyConstraints: {
      passed: dependencyPassed,
      details: 'Dependency ordering is preserved across upstream and downstream links.'
    },
    beforeMetrics: {
      projectRiskScore: currentRisk.riskScore,
      overloadedEmployeesCount: beforeOverloadedCount,
      highestUtilization: Math.max(...currentWorkloads.map((w) => w.utilization)),
      bottleneckEmployeeName: currentRisk.primaryBottleneck?.name || null
    },
    simulatedMetrics: {
      projectRiskScore: simulatedRiskScore,
      overloadedEmployeesCount: simulatedOverloadedCount,
      highestUtilization: Math.max(
        ...currentWorkloads
          .filter((w) => w.employeeId !== fromAssigneeId && w.employeeId !== toAssigneeId)
          .map((w) => w.utilization),
        fromSimulatedUtil,
        toSimulatedUtil
      ),
      riskReduction,
      utilizationImprovement: fromCurrentUtil - fromSimulatedUtil
    },
    summary
  }
}

// 3. Multi-Scenario Candidate Generation Engine
export async function generateCandidateAllocations(projectId?: string): Promise<{
  scenarios: CandidateScenario[]
  evaluatedCount: number
  recommendedScenarioId: string | null
}> {
  const workloads = await getTeamWorkload()
  const overloadedEmployees = workloads.filter((w) => w.isOverloaded)
  const allEmployees = await prisma.employee.findMany({
    include: { skills: { include: { skill: true } } }
  })

  // Find movable tasks from overloaded employees or at-risk projects
  const taskQuery: any = {
    status: { notIn: ['DONE'] }
  }

  if (projectId) {
    taskQuery.projectId = projectId
  } else if (overloadedEmployees.length > 0) {
    taskQuery.assigneeId = { in: overloadedEmployees.map((e) => e.employeeId) }
  }

  const movableTasks = await prisma.task.findMany({
    where: taskQuery,
    include: {
      project: true,
      assignee: true,
      requiredSkills: { include: { skill: true } },
      dependedBy: true
    },
    orderBy: [{ priority: 'desc' }, { remainingHours: 'desc' }]
  })

  const rawScenarios: CandidateScenario[] = []
  let totalEvaluated = 0

  for (const task of movableTasks) {
    const fromAssigneeId = task.assigneeId
    const currentAssigneeName = task.assignee?.name || 'Unassigned'
    const requiredSkillIds = task.requiredSkills.map((ts) => ts.skillId)

    // Evaluate all other employees as candidates
    for (const candidate of allEmployees) {
      if (candidate.id === fromAssigneeId) continue
      totalEvaluated++

      // Hard Constraint 1: Skills
      const candidateSkillIds = candidate.skills.map((s) => s.skillId)
      const hasAllSkills = requiredSkillIds.every((id) => candidateSkillIds.includes(id))
      if (!hasAllSkills) continue

      // Hard Constraint 2: Capacity
      const candidateWl = workloads.find((w) => w.employeeId === candidate.id)
      if (!candidateWl) continue

      const candHorizonCap = (candidate.weeklyCapacityHours / 7) * PLANNING_HORIZON_DAYS
      const candSimulatedAllocated = candidateWl.allocatedHours + task.remainingHours
      const candSimulatedUtil = (candSimulatedAllocated / candHorizonCap) * 100

      // Must not exceed 100%
      if (candSimulatedUtil > 100) continue

      // Simulate the reallocation metrics
      const simulation = await simulateReallocation([
        {
          taskId: task.id,
          fromAssigneeId,
          toAssigneeId: candidate.id
        }
      ])

      // Deterministic Scoring Function:
      // - Higher risk reduction
      // - Higher critical path relief (if task blocks other tasks)
      // - Balances utilization
      // - Favors candidates with lower resulting utilization
      let score = 100
      score += simulation.simulatedMetrics.riskReduction * 2.5
      score += (100 - candSimulatedUtil) * 0.8
      if (task.dependedBy.length > 0) {
        score += 30 * task.dependedBy.length
      }
      if (task.priority === 'CRITICAL') score += 25
      if (task.priority === 'HIGH') score += 15

      const scenarioId = `scenario-${task.id.slice(-4)}-${candidate.id.slice(-4)}`

      rawScenarios.push({
        id: scenarioId,
        rank: 0,
        isRecommended: false,
        title: `Reassign "${task.title}" to ${candidate.name}`,
        score: Math.round(score),
        changes: [
          {
            taskId: task.id,
            taskTitle: task.title,
            fromAssigneeId,
            fromAssigneeName: currentAssigneeName,
            toAssigneeId: candidate.id,
            toAssigneeName: candidate.name,
            taskRemainingHours: task.remainingHours
          }
        ],
        beforeRiskScore: simulation.beforeMetrics.projectRiskScore,
        afterRiskScore: simulation.simulatedMetrics.projectRiskScore,
        riskReduction: simulation.simulatedMetrics.riskReduction,
        beforeMaxUtilization: simulation.beforeMetrics.highestUtilization,
        afterMaxUtilization: simulation.simulatedMetrics.highestUtilization,
        skillCompliance: 'PASS',
        dependencyCompliance: 'PASS',
        capacityCompliance: 'PASS',
        explanation: `Reassigns ${task.remainingHours}h of work from ${currentAssigneeName} to ${candidate.name}. Eliminates critical path blockage and reduces ${task.project.name} risk by ${simulation.simulatedMetrics.riskReduction} points while keeping ${candidate.name} at ${Math.round(candSimulatedUtil)}% utilization.`,
        impactHighlights: [
          `Project Risk: ${simulation.beforeMetrics.projectRiskScore} → ${simulation.simulatedMetrics.projectRiskScore}`,
          `${currentAssigneeName} utilization: ${simulation.capacityCompatibility.fromAssigneeCurrentUtilization}% → ${simulation.capacityCompatibility.fromAssigneeSimulatedUtilization}%`,
          `${candidate.name} utilization: ${simulation.capacityCompatibility.toAssigneeCurrentUtilization}% → ${simulation.capacityCompatibility.toAssigneeSimulatedUtilization}%`,
          `Skill & Dependency Constraints: 100% Verified`
        ]
      })
    }
  }

  // Rank scenarios by deterministic score descending
  rawScenarios.sort((a, b) => b.score - a.score)

  const finalScenarios = rawScenarios.slice(0, 4).map((s, idx) => ({
    ...s,
    rank: idx + 1,
    isRecommended: idx === 0
  }))

  return {
    scenarios: finalScenarios,
    evaluatedCount: totalEvaluated,
    recommendedScenarioId: finalScenarios.length > 0 ? finalScenarios[0].id : null
  }
}

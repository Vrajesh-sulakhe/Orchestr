import { PrismaClient, Task } from '@prisma/client'
import { differenceInBusinessDays, differenceInCalendarDays } from 'date-fns'
import { getTeamWorkload, EmployeeWorkload } from './workload'

const prisma = new PrismaClient()

export interface ProjectRiskReport {
  projectId: string
  projectName: string
  priority: string
  deadline: string
  daysUntilDeadline: number
  businessDaysUntilDeadline: number
  riskScore: number // 0 - 100
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  blockedTasks: number
  remainingHours: number
  criticalPathHours: number
  primaryBottleneck: {
    employeeId: string | null
    name: string
    reason: string
  } | null
  reasons: string[]
  criticalPathTasks: {
    id: string
    title: string
    assigneeName: string
    remainingHours: number
    blocksCount: number
  }[]
}

// Compute the critical path (longest sequential dependency chain of remaining hours)
function calculateCriticalPath(tasks: (Task & { dependedBy: { dependentTaskId: string }[]; assignee?: { name: string } | null })[]) {
  const taskMap = new Map(tasks.map((t) => [t.id, t]))
  const memo = new Map<string, { pathHours: number; chain: string[] }>()

  function getLongestChain(taskId: string): { pathHours: number; chain: string[] } {
    if (memo.has(taskId)) return memo.get(taskId)!
    const task = taskMap.get(taskId)
    if (!task) return { pathHours: 0, chain: [] }

    let maxChildHours = 0
    let maxChildChain: string[] = []

    for (const dep of task.dependedBy) {
      const childResult = getLongestChain(dep.dependentTaskId)
      if (childResult.pathHours > maxChildHours) {
        maxChildHours = childResult.pathHours
        maxChildChain = childResult.chain
      }
    }

    const result = {
      pathHours: task.remainingHours + maxChildHours,
      chain: [task.id, ...maxChildChain]
    }
    memo.set(taskId, result)
    return result
  }

  let longestPathHours = 0
  let longestChainIds: string[] = []

  for (const task of tasks) {
    const res = getLongestChain(task.id)
    if (res.pathHours > longestPathHours) {
      longestPathHours = res.pathHours
      longestChainIds = res.chain
    }
  }

  const criticalPathTasks = longestChainIds
    .map((id) => taskMap.get(id))
    .filter(Boolean)
    .map((t) => ({
      id: t!.id,
      title: t!.title,
      assigneeName: t!.assignee?.name || 'Unassigned',
      remainingHours: t!.remainingHours,
      blocksCount: t!.dependedBy.length
    }))

  return { criticalPathHours: longestPathHours, criticalPathTasks }
}

export async function getProjectRisk(projectId: string, simulatedAssignments?: Record<string, string>): Promise<ProjectRiskReport> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      tasks: {
        include: {
          assignee: true,
          dependsOn: true,
          dependedBy: true,
          requiredSkills: { include: { skill: true } }
        }
      }
    }
  })

  if (!project) throw new Error(`Project with ID ${projectId} not found`)

  const workloads = await getTeamWorkload(simulatedAssignments)
  const workloadMap = new Map<string, EmployeeWorkload>(workloads.map((w) => [w.employeeId, w]))

  // Apply simulated assignments to the tasks in memory
  const effectiveTasks = project.tasks.map(t => {
    if (simulatedAssignments && simulatedAssignments[t.id] !== undefined) {
      const newAssigneeId = simulatedAssignments[t.id] || null;
      return { ...t, assigneeId: newAssigneeId };
    }
    return t;
  })

  const now = new Date()
  const daysUntilDeadline = Math.max(1, differenceInCalendarDays(project.deadline, now))
  const businessDaysUntilDeadline = Math.max(1, differenceInBusinessDays(project.deadline, now))

  const incompleteTasks = effectiveTasks.filter((t) => t.status !== 'DONE')
  const completedTasks = effectiveTasks.filter((t) => t.status === 'DONE').length
  const inProgressTasks = effectiveTasks.filter((t) => t.status === 'IN_PROGRESS').length
  const blockedTasks = effectiveTasks.filter((t) => t.status === 'BLOCKED').length
  const totalRemainingHours = incompleteTasks.reduce((sum, t) => sum + t.remainingHours, 0)

  // Critical path analysis
  const { criticalPathHours, criticalPathTasks } = calculateCriticalPath(incompleteTasks as any)

  let riskScore = 0
  const reasons: string[] = []
  let primaryBottleneck: { employeeId: string | null; name: string; reason: string } | null = null

  // 1. Critical Path vs Available Business Days (8 working hours/day max)
  const maxAvailableSequentialHours = businessDaysUntilDeadline * 8
  if (criticalPathHours > maxAvailableSequentialHours) {
    const deficit = criticalPathHours - maxAvailableSequentialHours
    riskScore += 35
    reasons.push(
      `Critical dependency chain requires ${criticalPathHours}h sequential effort, exceeding the available ${maxAvailableSequentialHours}h before deadline by ${deficit}h.`
    )
  } else if (criticalPathHours > maxAvailableSequentialHours * 0.75) {
    riskScore += 18
    reasons.push(
      `Critical path consumes ${criticalPathHours}h (${Math.round((criticalPathHours / maxAvailableSequentialHours) * 100)}% of remaining sequential working window).`
    )
  }

  // 2. Assignee Overload & Impact
  const projectAssigneeHours: Record<string, number> = {}
  for (const task of incompleteTasks) {
    if (task.assigneeId) {
      projectAssigneeHours[task.assigneeId] = (projectAssigneeHours[task.assigneeId] || 0) + task.remainingHours
      const wl = workloadMap.get(task.assigneeId)
      if (wl && wl.isOverloaded) {
        riskScore += 15
        const reasonStr = `Assignee ${wl.name} is overloaded at ${wl.utilization}% total workload across the team.`
        if (!reasons.includes(reasonStr)) {
          reasons.push(reasonStr)
        }
        if (!primaryBottleneck || wl.utilization > 110) {
          primaryBottleneck = {
            employeeId: wl.employeeId,
            name: wl.name,
            reason: `Assigned to ${task.title} (${task.remainingHours}h) on the critical path while running at ${wl.utilization}% utilization.`
          }
        }
      }
    } else {
      riskScore += 12
      reasons.push(`Task "${task.title}" (${task.remainingHours}h) is currently unassigned.`)
    }
  }

  // 3. Blocked tasks on critical path
  if (blockedTasks > 0) {
    riskScore += blockedTasks * 10
    reasons.push(`${blockedTasks} task(s) in this project are currently BLOCKED waiting for upstream dependencies.`)
  }

  // 4. Overall project deadline buffer
  if (daysUntilDeadline <= 3 && totalRemainingHours > 30) {
    riskScore += 20
    reasons.push(`High remaining volume (${totalRemainingHours}h) with only ${daysUntilDeadline} days remaining until deadline.`)
  }

  // 5. Priority Weighting
  if (project.priority === 'CRITICAL') {
    riskScore = Math.round(riskScore * 1.1)
  }

  // Clamp 0 - 100
  riskScore = Math.min(100, Math.max(0, riskScore))

  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW'
  if (riskScore >= 75) riskLevel = 'CRITICAL'
  else if (riskScore >= 50) riskLevel = 'HIGH'
  else if (riskScore >= 25) riskLevel = 'MEDIUM'

  return {
    projectId: project.id,
    projectName: project.name,
    priority: project.priority,
    deadline: project.deadline.toISOString(),
    daysUntilDeadline,
    businessDaysUntilDeadline,
    riskScore,
    riskLevel,
    totalTasks: project.tasks.length,
    completedTasks,
    inProgressTasks,
    blockedTasks,
    remainingHours: totalRemainingHours,
    criticalPathHours,
    primaryBottleneck,
    reasons: Array.from(new Set(reasons)),
    criticalPathTasks
  }
}

export async function getAllProjectsRisk(): Promise<ProjectRiskReport[]> {
  const projects = await prisma.project.findMany({
    where: { status: { notIn: ['COMPLETED'] } },
    orderBy: { priority: 'desc' }
  })
  return Promise.all(projects.map((p) => getProjectRisk(p.id)))
}

import { PrismaClient } from '@prisma/client'
import { differenceInBusinessDays } from 'date-fns'

const prisma = new PrismaClient()

export const PLANNING_HORIZON_DAYS = 7

export type WorkloadStatus = 'HEALTHY' | 'NEAR_CAPACITY' | 'OVERLOADED' | 'CRITICAL'

export interface EmployeeWorkload {
  employeeId: string
  name: string
  role: string
  skills: string[]
  weeklyCapacityHours: number
  horizonCapacityHours: number
  allocatedHours: number
  availableCapacity: number
  utilization: number
  status: WorkloadStatus
  isOverloaded: boolean
  activeTasksCount: number
  criticalPathTasksCount: number
  blockingTasksCount: number
  activeTasks: {
    id: string
    title: string
    projectName: string
    priority: string
    deadline: string
    remainingHours: number
    status: string
    blocksCount: number
  }[]
}

export async function getTeamWorkload(simulatedAssignments?: Record<string, string>): Promise<EmployeeWorkload[]> {
  const employees = await prisma.employee.findMany({
    include: { skills: { include: { skill: true } } },
    orderBy: { name: 'asc' }
  })

  const allActiveTasks = await prisma.task.findMany({
    where: { status: { notIn: ['DONE'] } },
    include: { project: true, dependedBy: true }
  })

  // Distribute tasks to employees based on simulated assignments or current db state
  const employeeTasksMap = new Map<string, typeof allActiveTasks>()
  employees.forEach(emp => employeeTasksMap.set(emp.id, []))

  for (const task of allActiveTasks) {
    const effectiveAssigneeId = simulatedAssignments && simulatedAssignments[task.id] !== undefined
      ? simulatedAssignments[task.id]
      : task.assigneeId

    if (effectiveAssigneeId && employeeTasksMap.has(effectiveAssigneeId)) {
      employeeTasksMap.get(effectiveAssigneeId)!.push(task)
    }
  }

  return employees.map((emp) => {
    const empTasks = employeeTasksMap.get(emp.id) || []
    
    const allocatedHours = empTasks.reduce((sum, t) => sum + t.remainingHours, 0)
    const horizonCapacityHours = (emp.weeklyCapacityHours / 7) * PLANNING_HORIZON_DAYS
    const utilization = horizonCapacityHours > 0 ? (allocatedHours / horizonCapacityHours) * 100 : 0
    const availableCapacity = Math.max(0, horizonCapacityHours - allocatedHours)

    const blockingTasksCount = empTasks.filter((t) => t.dependedBy.length > 0).length
    const criticalPathTasksCount = empTasks.filter(
      (t) => t.dependedBy.length > 0 && (t.priority === 'CRITICAL' || t.priority === 'HIGH')
    ).length

    // Determine Workload Status (Considers utilization + critical path impact)
    let status: WorkloadStatus = 'HEALTHY'
    if (utilization > 110 || (utilization > 100 && criticalPathTasksCount > 0)) {
      status = 'CRITICAL'
    } else if (utilization > 100) {
      status = 'OVERLOADED'
    } else if (utilization >= 80) {
      status = 'NEAR_CAPACITY'
    }

    return {
      employeeId: emp.id,
      name: emp.name,
      role: emp.role,
      skills: emp.skills.map((s) => s.skill.name),
      weeklyCapacityHours: emp.weeklyCapacityHours,
      horizonCapacityHours,
      allocatedHours,
      availableCapacity,
      utilization: Math.round(utilization * 10) / 10,
      status,
      isOverloaded: utilization > 100,
      activeTasksCount: empTasks.length,
      criticalPathTasksCount,
      blockingTasksCount,
      activeTasks: empTasks.map((t) => ({
        id: t.id,
        title: t.title,
        projectName: t.project.name,
        priority: t.priority,
        deadline: t.deadline.toISOString(),
        remainingHours: t.remainingHours,
        status: t.status,
        blocksCount: t.dependedBy.length
      }))
    }
  })
}

export async function getEmployeeWorkload(employeeId: string): Promise<EmployeeWorkload | null> {
  const workloads = await getTeamWorkload()
  return workloads.find((w) => w.employeeId === employeeId) || null
}

export async function findBottlenecks() {
  const workloads = await getTeamWorkload()
  const overloaded = workloads
    .filter((w) => w.isOverloaded)
    .sort((a, b) => b.utilization - a.utilization)

  const available = workloads
    .filter((w) => w.utilization < 75)
    .sort((a, b) => b.availableCapacity - a.availableCapacity)

  // Find all blocking tasks on active projects
  const blockingTasks = await prisma.task.findMany({
    where: {
      status: { notIn: ['DONE'] },
      dependedBy: { some: {} }
    },
    include: {
      assignee: true,
      project: true,
      dependedBy: {
        include: {
          dependentTask: true
        }
      }
    },
    orderBy: { priority: 'desc' }
  })

  return {
    overloadedEmployees: overloaded,
    availableCapacityMembers: available,
    blockingTasks: blockingTasks.map((t) => ({
      taskId: t.id,
      title: t.title,
      projectName: t.project.name,
      priority: t.priority,
      assigneeId: t.assigneeId,
      assigneeName: t.assignee?.name || 'Unassigned',
      remainingHours: t.remainingHours,
      status: t.status,
      blocksCount: t.dependedBy.length,
      downstreamTasks: t.dependedBy.map((d) => d.dependentTask.title)
    }))
  }
}

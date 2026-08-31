import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, Priority, TaskStatus } from '@prisma/client'
import { triggerAgentMonitor } from '@/lib/monitor'

const prisma = new PrismaClient()

export async function GET() {
  const tasks = await prisma.task.findMany({
    include: {
      assignee: true,
      project: true,
      requiredSkills: { include: { skill: true } },
      dependsOn: { include: { sourceTask: true } },
      dependedBy: { include: { dependentTask: true } }
    },
    orderBy: { id: 'desc' }
  })
  return NextResponse.json(tasks)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      title,
      description,
      projectId,
      assigneeId,
      estimatedHours,
      remainingHours,
      priority,
      deadline,
      status,
      requiredSkillIds
    } = body

    if (!title || !projectId || !deadline) {
      return NextResponse.json({ error: 'Title, project, and deadline are required.' }, { status: 400 })
    }

    const task = await prisma.task.create({
      data: {
        title,
        description: description || null,
        projectId,
        assigneeId: assigneeId || null,
        estimatedHours: Number(estimatedHours) || 8,
        remainingHours: Number(remainingHours !== undefined ? remainingHours : estimatedHours) || 8,
        priority: (priority as Priority) || Priority.NORMAL,
        deadline: new Date(deadline),
        status: (status as TaskStatus) || TaskStatus.TODO,
        assignedAt: assigneeId ? new Date() : null,
        requiredSkills: requiredSkillIds && requiredSkillIds.length > 0
          ? {
              create: requiredSkillIds.map((skillId: string) => ({ skillId }))
            }
          : undefined
      },
      include: {
        assignee: true,
        project: true,
        requiredSkills: { include: { skill: true } }
      }
    })

    await prisma.auditLog.create({
      data: {
        action: 'TASK_CREATED',
        details: JSON.stringify({ taskId: task.id, title: task.title, projectId: task.projectId })
      }
    })

    // Trigger Proactive Agent Monitor
    triggerAgentMonitor()

    return NextResponse.json(task)
  } catch (error: any) {
    console.error('Task creation error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

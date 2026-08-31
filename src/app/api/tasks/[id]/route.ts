import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, Priority, TaskStatus } from '@prisma/client'
import { triggerAgentMonitor } from '@/lib/monitor'
import { checkSkillCompatibility, simulateReallocation } from '@/lib/optimization'

const prisma = new PrismaClient()

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      assignee: true,
      project: true,
      requiredSkills: { include: { skill: true } },
      dependsOn: { include: { sourceTask: true } },
      dependedBy: { include: { dependentTask: true } }
    }
  })
  if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 })
  return NextResponse.json(task)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()

    const currentTask = await prisma.task.findUnique({ where: { id } })
    if (!currentTask) return NextResponse.json({ error: 'Task not found' }, { status: 404 })

    const updateData: any = {}
    if (body.title !== undefined) updateData.title = body.title
    if (body.description !== undefined) updateData.description = body.description
    if (body.projectId !== undefined) updateData.projectId = body.projectId
    if (body.assigneeId !== undefined) {
      const newAssigneeId = body.assigneeId || null
      
      // Constraint Validation for Reassignment
      if (newAssigneeId && newAssigneeId !== currentTask.assigneeId) {
        if (!body.forceOverride) {
          const skillCheck = await checkSkillCompatibility(id, newAssigneeId)
          if (!skillCheck.passed) {
            return NextResponse.json({ error: `CONSTRAINT_FAILED: ${skillCheck.details}` }, { status: 400 })
          }

          const simulation = await simulateReallocation([{
            taskId: id,
            fromAssigneeId: currentTask.assigneeId,
            toAssigneeId: newAssigneeId
          }])

          if (!simulation.capacityCompatibility.passed) {
            return NextResponse.json({ error: `CONSTRAINT_FAILED: ${simulation.capacityCompatibility.details}` }, { status: 400 })
          }
        } else {
          // Log manual override
          await prisma.auditLog.create({
            data: {
              action: 'MANUAL_CONSTRAINT_OVERRIDE',
              details: JSON.stringify({ taskId: id, targetAssignee: newAssigneeId })
            }
          })
        }
      }

      updateData.assigneeId = newAssigneeId
      if (newAssigneeId !== currentTask.assigneeId) {
        updateData.assignedAt = newAssigneeId ? new Date() : null
      }
    }
    if (body.estimatedHours !== undefined) updateData.estimatedHours = Number(body.estimatedHours)
    if (body.remainingHours !== undefined) updateData.remainingHours = Number(body.remainingHours)
    if (body.priority !== undefined) updateData.priority = body.priority as Priority
    if (body.deadline !== undefined) updateData.deadline = new Date(body.deadline)
    if (body.status !== undefined) updateData.status = body.status as TaskStatus

    // Update skills if provided
    if (body.requiredSkillIds) {
      await prisma.taskSkill.deleteMany({ where: { taskId: id } })
      if (body.requiredSkillIds.length > 0) {
        await prisma.taskSkill.createMany({
          data: body.requiredSkillIds.map((skillId: string) => ({ taskId: id, skillId }))
        })
      }
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
      include: {
        assignee: true,
        project: true,
        requiredSkills: { include: { skill: true } }
      }
    })

    // Log the update
    await prisma.auditLog.create({
      data: {
        action: 'TASK_UPDATED',
        details: JSON.stringify({
          taskId: id,
          title: updatedTask.title,
          changes: body
        })
      }
    })

    // Trigger Proactive Agent Monitor in background
    triggerAgentMonitor()

    return NextResponse.json(updatedTask)
  } catch (error: any) {
    console.error('Task update error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await prisma.task.delete({ where: { id } })
    await prisma.auditLog.create({
      data: {
        action: 'TASK_DELETED',
        details: JSON.stringify({ taskId: id })
      }
    })

    // Trigger Proactive Agent Monitor
    triggerAgentMonitor()

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

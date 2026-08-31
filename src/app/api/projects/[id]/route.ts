import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, Priority, ProjectStatus } from '@prisma/client'
import { triggerAgentMonitor } from '@/lib/monitor'

const prisma = new PrismaClient()

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()

    const updateData: any = {}
    if (body.name !== undefined) updateData.name = body.name
    if (body.description !== undefined) updateData.description = body.description
    if (body.priority !== undefined) updateData.priority = body.priority as Priority
    if (body.deadline !== undefined) updateData.deadline = new Date(body.deadline)
    if (body.status !== undefined) updateData.status = body.status as ProjectStatus

    const updatedProject = await prisma.project.update({
      where: { id },
      data: updateData
    })

    await prisma.auditLog.create({
      data: {
        action: 'PROJECT_UPDATED',
        details: JSON.stringify({
          projectId: id,
          name: updatedProject.name,
          changes: body
        })
      }
    })

    // Trigger Proactive Agent Monitor in background
    triggerAgentMonitor()

    return NextResponse.json(updatedProject)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await prisma.project.delete({ where: { id } })
    await prisma.auditLog.create({
      data: {
        action: 'PROJECT_DELETED',
        details: JSON.stringify({ projectId: id })
      }
    })

    // Trigger Proactive Agent Monitor
    triggerAgentMonitor()

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

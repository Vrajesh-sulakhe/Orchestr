import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, Priority, ProjectStatus } from '@prisma/client'
import { triggerAgentMonitor } from '@/lib/monitor'

const prisma = new PrismaClient()

export async function GET() {
  const projects = await prisma.project.findMany({
    include: { tasks: true },
    orderBy: { priority: 'desc' }
  })
  return NextResponse.json(projects)
}

export async function POST(req: NextRequest) {
  try {
    const { name, description, priority, deadline, status } = await req.json()
    if (!name || !deadline) {
      return NextResponse.json({ error: 'Name and deadline are required.' }, { status: 400 })
    }

    const project = await prisma.project.create({
      data: {
        name,
        description: description || null,
        priority: (priority as Priority) || Priority.NORMAL,
        deadline: new Date(deadline),
        status: (status as ProjectStatus) || ProjectStatus.ACTIVE
      }
    })

    await prisma.auditLog.create({
      data: {
        action: 'PROJECT_CREATED',
        details: JSON.stringify({ projectId: project.id, name: project.name })
      }
    })

    // Trigger Proactive Agent Monitor
    triggerAgentMonitor()

    return NextResponse.json(project)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

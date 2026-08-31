import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { triggerAgentMonitor } from '@/lib/monitor'

const prisma = new PrismaClient()

export async function GET() {
  const employees = await prisma.employee.findMany({
    include: {
      skills: { include: { skill: true } },
      tasks: true
    },
    orderBy: { name: 'asc' }
  })
  return NextResponse.json(employees)
}

export async function POST(req: NextRequest) {
  try {
    const { name, role, weeklyCapacityHours, skillIds } = await req.json()
    if (!name || !role) {
      return NextResponse.json({ error: 'Name and role are required.' }, { status: 400 })
    }

    const employee = await prisma.employee.create({
      data: {
        name,
        role,
        weeklyCapacityHours: Number(weeklyCapacityHours) || 40,
        skills: skillIds && skillIds.length > 0
          ? {
              create: skillIds.map((skillId: string) => ({ skillId }))
            }
          : undefined
      },
      include: {
        skills: { include: { skill: true } }
      }
    })

    await prisma.auditLog.create({
      data: {
        action: 'EMPLOYEE_CREATED',
        details: JSON.stringify({ employeeId: employee.id, name: employee.name, role: employee.role })
      }
    })

    // Trigger Proactive Agent Monitor
    triggerAgentMonitor()

    return NextResponse.json(employee)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

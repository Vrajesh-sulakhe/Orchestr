import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { triggerAgentMonitor } from '@/lib/monitor'

const prisma = new PrismaClient()

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { name, role, weeklyCapacityHours, skillIds } = await req.json()

    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (role !== undefined) updateData.role = role
    if (weeklyCapacityHours !== undefined) updateData.weeklyCapacityHours = Number(weeklyCapacityHours)

    if (skillIds) {
      await prisma.employeeSkill.deleteMany({ where: { employeeId: id } })
      if (skillIds.length > 0) {
        await prisma.employeeSkill.createMany({
          data: skillIds.map((skillId: string) => ({ employeeId: id, skillId }))
        })
      }
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: updateData,
      include: { skills: { include: { skill: true } } }
    })

    await prisma.auditLog.create({
      data: {
        action: 'EMPLOYEE_UPDATED',
        details: JSON.stringify({ employeeId: id, name: updatedEmployee.name })
      }
    })

    // Trigger Proactive Agent Monitor in background
    triggerAgentMonitor()

    return NextResponse.json(updatedEmployee)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await prisma.employee.delete({ where: { id } })
    await prisma.auditLog.create({
      data: {
        action: 'EMPLOYEE_DELETED',
        details: JSON.stringify({ employeeId: id })
      }
    })

    // Trigger Proactive Agent Monitor
    triggerAgentMonitor()

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

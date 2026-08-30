import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient, DependencyType } from '@prisma/client'
import { triggerAgentMonitor } from '@/lib/monitor'

const prisma = new PrismaClient()

// Cycle detection function using DFS reachability
async function wouldCreateCycle(sourceTaskId: string, dependentTaskId: string): Promise<boolean> {
  if (sourceTaskId === dependentTaskId) return true

  // Check if dependentTaskId can reach sourceTaskId
  const allDependencies = await prisma.dependency.findMany()
  const adj = new Map<string, string[]>()

  for (const dep of allDependencies) {
    if (!adj.has(dep.sourceTaskId)) adj.set(dep.sourceTaskId, [])
    adj.get(dep.sourceTaskId)!.push(dep.dependentTaskId)
  }

  const visited = new Set<string>()
  const queue = [dependentTaskId]

  while (queue.length > 0) {
    const curr = queue.shift()!
    if (curr === sourceTaskId) return true
    if (visited.has(curr)) continue
    visited.add(curr)

    const neighbors = adj.get(curr) || []
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        queue.push(neighbor)
      }
    }
  }

  return false
}

export async function POST(req: NextRequest) {
  try {
    const { sourceTaskId, dependentTaskId } = await req.json()

    if (!sourceTaskId || !dependentTaskId) {
      return NextResponse.json(
        { error: 'sourceTaskId and dependentTaskId are required' },
        { status: 400 }
      )
    }

    if (sourceTaskId === dependentTaskId) {
      return NextResponse.json(
        { error: 'Self-dependency is not allowed (a task cannot depend on itself).' },
        { status: 400 }
      )
    }

    const hasCycle = await wouldCreateCycle(sourceTaskId, dependentTaskId)
    if (hasCycle) {
      return NextResponse.json(
        { error: 'Circular dependency detected. This dependency would create an infinite blocking cycle.' },
        { status: 400 }
      )
    }

    const existing = await prisma.dependency.findUnique({
      where: {
        sourceTaskId_dependentTaskId: {
          sourceTaskId,
          dependentTaskId
        }
      }
    })

    if (existing) {
      return NextResponse.json({ error: 'This dependency already exists.' }, { status: 400 })
    }

    const dependency = await prisma.dependency.create({
      data: {
        sourceTaskId,
        dependentTaskId,
        type: DependencyType.BLOCKING
      }
    })

    await prisma.auditLog.create({
      data: {
        action: 'DEPENDENCY_CREATED',
        details: JSON.stringify({ sourceTaskId, dependentTaskId })
      }
    })

    // Trigger Proactive Agent Monitor in background
    triggerAgentMonitor()

    return NextResponse.json(dependency)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Dependency ID is required' }, { status: 400 })

    await prisma.dependency.delete({ where: { id } })
    await prisma.auditLog.create({
      data: {
        action: 'DEPENDENCY_DELETED',
        details: JSON.stringify({ dependencyId: id })
      }
    })

    // Trigger Proactive Agent Monitor in background
    triggerAgentMonitor()

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

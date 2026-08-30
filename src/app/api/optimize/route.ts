import { NextRequest, NextResponse } from 'next/server'
import { generateCandidateAllocations } from '@/lib/optimization'
import { createOptimizationProposal } from '@/lib/tools'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const projectId = searchParams.get('projectId') || undefined
    const result = await generateCandidateAllocations(projectId)
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const { projectId, scenarioId, explanation } = await req.json()
    const result = await createOptimizationProposal({
      projectId,
      scenarioId,
      explanation: explanation || 'Manager-triggered optimization proposal from UI'
    })
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

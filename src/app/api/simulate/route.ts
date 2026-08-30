import { NextRequest, NextResponse } from 'next/server'
import { simulateReallocation } from '@/lib/optimization'

export async function POST(req: NextRequest) {
  try {
    const { taskId, toAssigneeId } = await req.json()
    if (!taskId || !toAssigneeId) {
      return NextResponse.json({ error: 'taskId and toAssigneeId are required' }, { status: 400 })
    }

    const result = await simulateReallocation([
      {
        taskId,
        fromAssigneeId: null,
        toAssigneeId
      }
    ])

    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { rejectProposal } from '@/lib/tools'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json().catch(() => ({}))
    const result = await rejectProposal(id, body.reason)
    return NextResponse.json(result)
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}

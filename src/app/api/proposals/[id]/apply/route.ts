import { NextRequest, NextResponse } from 'next/server'
import { applyApprovedProposal } from '@/lib/tools'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const result = await applyApprovedProposal(id)
    return NextResponse.json(result)
  } catch (err: any) {
    console.error('Apply Proposal Error:', err)
    return NextResponse.json({ error: err.message }, { status: 400 })
  }
}

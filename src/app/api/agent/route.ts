import { NextRequest, NextResponse } from 'next/server'
import { runAgentCycle } from '@/lib/agent'

export async function POST(req: NextRequest) {
  try {
    const { prompt, history } = await req.json()
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error: 'GEMINI_API_KEY is not set in .env. Please set your API key to interact with the agent.'
        },
        { status: 400 }
      )
    }

    const result = await runAgentCycle(prompt, history || [])
    return NextResponse.json(result)
  } catch (err: any) {
    console.error('Agent route error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

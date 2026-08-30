import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  const skills = await prisma.skill.findMany({ orderBy: { name: 'asc' } })
  return NextResponse.json(skills)
}

export async function POST(req: NextRequest) {
  try {
    const { name } = await req.json()
    if (!name) return NextResponse.json({ error: 'Skill name is required' }, { status: 400 })

    const skill = await prisma.skill.create({
      data: { name }
    })
    return NextResponse.json(skill)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

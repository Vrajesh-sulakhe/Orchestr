import { NextResponse } from 'next/server'
import { seedDatabase } from '../../../../prisma/seed'

export async function POST() {
  try {
    await seedDatabase()
    return NextResponse.json({ success: true, message: 'Database reset and re-seeded with realistic baseline.' })
  } catch (error: any) {
    console.error('Seed API error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

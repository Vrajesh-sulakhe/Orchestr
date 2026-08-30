import { PrismaClient } from '@prisma/client'
import { findBottlenecks } from './workload'
import { getAllProjectsRisk } from './risk'

const prisma = new PrismaClient()

// Prevents spamming the audit log if multiple mutations happen rapidly
const COOLDOWN_MINUTES = 2

export async function triggerAgentMonitor() {
  try {
    // 1. Evaluate current state
    const bottlenecks = await findBottlenecks()
    const risks = await getAllProjectsRisk()

    const hasOverloaded = bottlenecks.overloadedEmployees.length > 0
    const highRiskProjects = risks.filter(r => r.riskScore >= 50)

    if (!hasOverloaded && highRiskProjects.length === 0) {
      return // System is healthy, no agent intervention needed
    }

    // 2. Check if we already alerted recently to avoid spam
    const recentAlert = await prisma.auditLog.findFirst({
      where: {
        action: 'AGENT_RISK_DETECTED',
        createdAt: {
          gte: new Date(Date.now() - COOLDOWN_MINUTES * 60000)
        }
      }
    })

    if (recentAlert) {
      return // On cooldown
    }

    // 3. Create a proactive alert
    let reason = ''
    if (highRiskProjects.length > 0) {
      reason += `${highRiskProjects.length} project(s) are at HIGH/CRITICAL risk. `
    }
    if (hasOverloaded) {
      reason += `${bottlenecks.overloadedEmployees.length} employee(s) are currently overloaded.`
    }

    await prisma.auditLog.create({
      data: {
        action: 'AGENT_RISK_DETECTED',
        details: JSON.stringify({
          message: 'Orchestr detected a new delivery risk. Recommend investigating the current bottlenecks.',
          reason,
          timestamp: new Date().toISOString()
        })
      }
    })
  } catch (err) {
    console.error('Agent Monitor Error:', err)
  }
}

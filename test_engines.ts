import { getTeamWorkload, findBottlenecks } from './src/lib/workload'
import { getProjectRisk } from './src/lib/risk'
import { generateCandidateAllocations } from './src/lib/optimization'
import { PrismaClient } from '@prisma/client'

async function runTests() {
  console.log("=== TEAM WORKLOAD ===")
  const workloads = await getTeamWorkload()
  console.table(workloads)

  console.log("\n=== BOTTLENECKS ===")
  const bottlenecks = await findBottlenecks()
  console.log("Overloaded Employees:", bottlenecks.overloadedEmployees.map(e => e.name))
  console.log("Blocking Tasks:", bottlenecks.blockingTasks)

  console.log("\n=== PROJECT RISK ===")
  const prisma = new PrismaClient()
  const phoenix = await prisma.project.findFirst({ where: { name: 'Project Phoenix' } })
  if (phoenix) {
    const risk = await getProjectRisk(phoenix.id)
    console.log("Phoenix Risk:", risk)
  }

  console.log("\n=== OPTIMIZATION CANDIDATES ===")
  const candidates = await generateCandidateAllocations(phoenix?.id)
  console.log("Candidates:", candidates.scenarios)
}

runTests().catch(console.error)

import { PrismaClient, Priority, ProjectStatus, TaskStatus, DependencyType } from '@prisma/client'

const prisma = new PrismaClient()

export async function seedDatabase() {
  console.log('Seeding comprehensive Orchestr dataset...')
  
  // Clean up existing data in order
  await prisma.proposalChange.deleteMany()
  await prisma.optimizationProposal.deleteMany()
  await prisma.auditLog.deleteMany()
  await prisma.dependency.deleteMany()
  await prisma.taskSkill.deleteMany()
  await prisma.employeeSkill.deleteMany()
  await prisma.task.deleteMany()
  await prisma.project.deleteMany()
  await prisma.skill.deleteMany()
  await prisma.employee.deleteMany()

  // 1. Create Skills
  const skillNames = [
    'React',
    'TypeScript',
    'Node.js',
    'Python',
    'Go',
    'PostgreSQL',
    'AWS Cloud',
    'Docker & K8s',
    'UI/UX Design',
    'QA & Testing',
    'API Architecture',
    'Security Audit'
  ]
  const skills: Record<string, string> = {}
  for (const name of skillNames) {
    const s = await prisma.skill.create({ data: { name } })
    skills[name] = s.id
  }

  // 2. Create 10 Employees across diverse engineering & design roles
  const employeesData = [
    {
      name: 'Arjun Mehta',
      role: 'Staff Full-Stack Architect',
      capacity: 40,
      skills: ['React', 'TypeScript', 'Node.js', 'API Architecture', 'PostgreSQL']
    },
    {
      name: 'Priya Sharma',
      role: 'Senior Frontend Engineer',
      capacity: 40,
      skills: ['React', 'TypeScript', 'UI/UX Design', 'QA & Testing']
    },
    {
      name: 'Rohan Verma',
      role: 'Senior Backend Engineer',
      capacity: 40,
      skills: ['Node.js', 'Python', 'PostgreSQL', 'API Architecture', 'AWS Cloud']
    },
    {
      name: 'Sofia Chen',
      role: 'Lead QA Automation Engineer',
      capacity: 40,
      skills: ['QA & Testing', 'Python', 'TypeScript', 'Security Audit']
    },
    {
      name: 'Marcus Brody',
      role: 'DevOps & Cloud Architect',
      capacity: 40,
      skills: ['AWS Cloud', 'Docker & K8s', 'Go', 'Security Audit']
    },
    {
      name: 'Elena Rostova',
      role: 'Product & UI/UX Designer',
      capacity: 40,
      skills: ['UI/UX Design', 'React']
    },
    {
      name: 'David Kim',
      role: 'Full-Stack Developer',
      capacity: 40,
      skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL']
    },
    {
      name: 'Aisha Patel',
      role: 'Backend & Data Engineer',
      capacity: 40,
      skills: ['Python', 'PostgreSQL', 'Node.js', 'AWS Cloud']
    },
    {
      name: 'Lucas Silva',
      role: 'Systems Engineer',
      capacity: 35,
      skills: ['Go', 'Docker & K8s', 'AWS Cloud', 'PostgreSQL']
    },
    {
      name: 'Maya Lin',
      role: 'Junior Frontend Developer',
      capacity: 35,
      skills: ['React', 'TypeScript', 'QA & Testing']
    }
  ]

  const employees: Record<string, string> = {}
  for (const emp of employeesData) {
    const created = await prisma.employee.create({
      data: {
        name: emp.name,
        role: emp.role,
        weeklyCapacityHours: emp.capacity,
        skills: {
          create: emp.skills.map(s => ({ skillId: skills[s] }))
        }
      }
    })
    employees[emp.name] = created.id
  }

  // 3. Create Projects with distinct timelines & priority levels
  const now = new Date()
  const d3 = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
  const d7 = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const d14 = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)
  const d21 = new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000)

  const pPhoenix = await prisma.project.create({
    data: {
      name: 'Project Phoenix (Customer Portal 2.0)',
      description: 'Mission-critical enterprise client portal launch with real-time analytics and billing.',
      priority: Priority.CRITICAL,
      deadline: d3,
      status: ProjectStatus.AT_RISK
    }
  })

  const pTitan = await prisma.project.create({
    data: {
      name: 'Project Titan (Core API Gateway)',
      description: 'High-throughput microservice gateway migration and distributed rate-limiting.',
      priority: Priority.HIGH,
      deadline: d7,
      status: ProjectStatus.ACTIVE
    }
  })

  const pApollo = await prisma.project.create({
    data: {
      name: 'Project Apollo (Design System & Mobile)',
      description: 'Unified multi-platform component system and responsive accessibility overhaul.',
      priority: Priority.NORMAL,
      deadline: d14,
      status: ProjectStatus.ACTIVE
    }
  })

  const pHorizon = await prisma.project.create({
    data: {
      name: 'Project Horizon (Data Pipeline v3)',
      description: 'Event-driven ETL streaming pipeline and SOC2 security compliance reporting.',
      priority: Priority.LOW,
      deadline: d21,
      status: ProjectStatus.ACTIVE
    }
  })

  // 4. Create 32 Tasks with carefully structured skills, assignments, and bottleneck hotspots
  // PROJECT PHOENIX TASKS (Deadline in 3 days - Heavy Critical Path on Arjun)
  const taskPhx1 = await prisma.task.create({
    data: {
      title: 'Auth & Multi-Tenant API Gateway',
      description: 'Implement JWT validation, token refresh, and tenant isolation.',
      projectId: pPhoenix.id,
      assigneeId: employees['Arjun Mehta'], // 24h on Arjun
      estimatedHours: 24,
      remainingHours: 24,
      priority: Priority.CRITICAL,
      deadline: d3,
      status: TaskStatus.IN_PROGRESS,
      requiredSkills: { create: [{ skillId: skills['Node.js'] }, { skillId: skills['API Architecture'] }, { skillId: skills['TypeScript'] }] }
    }
  })

  const taskPhx2 = await prisma.task.create({
    data: {
      title: 'Analytics Executive Dashboard UI',
      description: 'Build real-time charts, metric filters, and responsive layout.',
      projectId: pPhoenix.id,
      assigneeId: employees['Arjun Mehta'], // Another 22h on Arjun -> Total 46h (OVERLOADED 115%)
      estimatedHours: 22,
      remainingHours: 22,
      priority: Priority.HIGH,
      deadline: d3,
      status: TaskStatus.TODO,
      requiredSkills: { create: [{ skillId: skills['React'] }, { skillId: skills['TypeScript'] }] }
    }
  })

  const taskPhx3 = await prisma.task.create({
    data: {
      title: 'Billing & Invoice Generation Engine',
      description: 'Stripe webhook listener and PDF generation pipeline.',
      projectId: pPhoenix.id,
      assigneeId: employees['Rohan Verma'],
      estimatedHours: 16,
      remainingHours: 14,
      priority: Priority.HIGH,
      deadline: d3,
      status: TaskStatus.IN_PROGRESS,
      requiredSkills: { create: [{ skillId: skills['Node.js'] }, { skillId: skills['PostgreSQL'] }] }
    }
  })

  const taskPhx4 = await prisma.task.create({
    data: {
      title: 'End-to-End Regression & Load Test',
      description: 'Run automated Playwright and k6 performance test suites.',
      projectId: pPhoenix.id,
      assigneeId: employees['Sofia Chen'],
      estimatedHours: 12,
      remainingHours: 12,
      priority: Priority.HIGH,
      deadline: d3,
      status: TaskStatus.BLOCKED, // Blocked by UI and API
      requiredSkills: { create: [{ skillId: skills['QA & Testing'] }, { skillId: skills['TypeScript'] }] }
    }
  })

  const taskPhx5 = await prisma.task.create({
    data: {
      title: 'Zero-Downtime Blue/Green Production Deployment',
      description: 'Terraform cloud release, DNS cutover, and rollback alarms.',
      projectId: pPhoenix.id,
      assigneeId: employees['Marcus Brody'],
      estimatedHours: 6,
      remainingHours: 6,
      priority: Priority.CRITICAL,
      deadline: d3,
      status: TaskStatus.TODO,
      requiredSkills: { create: [{ skillId: skills['AWS Cloud'] }, { skillId: skills['Docker & K8s'] }] }
    }
  })

  // PROJECT TITAN TASKS (Deadline in 7 days)
  const taskTit1 = await prisma.task.create({
    data: {
      title: 'Distributed Redis Rate Limiter',
      description: 'Sliding window algorithm for rate-limiting public endpoints.',
      projectId: pTitan.id,
      assigneeId: employees['Rohan Verma'], // 18h
      estimatedHours: 18,
      remainingHours: 16,
      priority: Priority.HIGH,
      deadline: d7,
      status: TaskStatus.IN_PROGRESS,
      requiredSkills: { create: [{ skillId: skills['Node.js'] }, { skillId: skills['PostgreSQL'] }] }
    }
  })

  const taskTit2 = await prisma.task.create({
    data: {
      title: 'gRPC to REST Proxy Layer',
      description: 'High efficiency binary bridge with automated OpenAPI spec generation.',
      projectId: pTitan.id,
      assigneeId: employees['Lucas Silva'],
      estimatedHours: 18,
      remainingHours: 18,
      priority: Priority.HIGH,
      deadline: d7,
      status: TaskStatus.TODO,
      requiredSkills: { create: [{ skillId: skills['Go'] }, { skillId: skills['Docker & K8s'] }] }
    }
  })

  const taskTit3 = await prisma.task.create({
    data: {
      title: 'mTLS Security & Vault Secrets Rotation',
      description: 'Mutual TLS certificate distribution and dynamic secrets backend.',
      projectId: pTitan.id,
      assigneeId: employees['Marcus Brody'], // 14h
      estimatedHours: 14,
      remainingHours: 14,
      priority: Priority.CRITICAL,
      deadline: d7,
      status: TaskStatus.TODO,
      requiredSkills: { create: [{ skillId: skills['Security Audit'] }, { skillId: skills['AWS Cloud'] }] }
    }
  })

  const taskTit4 = await prisma.task.create({
    data: {
      title: 'Integration Test Suite for Gateway',
      description: 'Chaos engineering and failover testing.',
      projectId: pTitan.id,
      assigneeId: employees['Sofia Chen'], // 10h
      estimatedHours: 10,
      remainingHours: 10,
      priority: Priority.NORMAL,
      deadline: d7,
      status: TaskStatus.TODO,
      requiredSkills: { create: [{ skillId: skills['QA & Testing'] }, { skillId: skills['Python'] }] }
    }
  })

  // PROJECT APOLLO TASKS (Design & Frontend - 14 Days)
  const taskApl1 = await prisma.task.create({
    data: {
      title: 'Figma Design System Token Export',
      description: 'Define semantic color ramps, spacing scales, and typography.',
      projectId: pApollo.id,
      assigneeId: employees['Elena Rostova'], // 14h
      estimatedHours: 14,
      remainingHours: 8,
      priority: Priority.HIGH,
      deadline: d14,
      status: TaskStatus.IN_PROGRESS,
      requiredSkills: { create: [{ skillId: skills['UI/UX Design'] }] }
    }
  })

  const taskApl2 = await prisma.task.create({
    data: {
      title: 'Accessible Dropdown & Modal Component Suite',
      description: 'ARIA-compliant primitives with keyboard navigation.',
      projectId: pApollo.id,
      assigneeId: employees['Priya Sharma'], // Priya has available capacity (currently 10h)
      estimatedHours: 10,
      remainingHours: 10,
      priority: Priority.NORMAL,
      deadline: d14,
      status: TaskStatus.TODO,
      requiredSkills: { create: [{ skillId: skills['React'] }, { skillId: skills['TypeScript'] }] }
    }
  })

  const taskApl3 = await prisma.task.create({
    data: {
      title: 'Storybook Documentation & Chromatic CI',
      description: 'Visual regression testing pipeline and interactive component workbench.',
      projectId: pApollo.id,
      assigneeId: employees['Maya Lin'], // 12h
      estimatedHours: 14,
      remainingHours: 12,
      priority: Priority.NORMAL,
      deadline: d14,
      status: TaskStatus.IN_PROGRESS,
      requiredSkills: { create: [{ skillId: skills['React'] }, { skillId: skills['TypeScript'] }] }
    }
  })

  const taskApl4 = await prisma.task.create({
    data: {
      title: 'Mobile Navigation Drawer & Gestures',
      description: 'Smooth swipe interactions for touch devices.',
      projectId: pApollo.id,
      assigneeId: employees['David Kim'], // 12h
      estimatedHours: 12,
      remainingHours: 12,
      priority: Priority.NORMAL,
      deadline: d14,
      status: TaskStatus.TODO,
      requiredSkills: { create: [{ skillId: skills['React'] }, { skillId: skills['TypeScript'] }] }
    }
  })

  // PROJECT HORIZON TASKS (Data & Compliance - 21 Days)
  const taskHor1 = await prisma.task.create({
    data: {
      title: 'Kafka Event Consumer for User Audit Trail',
      description: 'Buffered batch consumer with dead-letter queue routing.',
      projectId: pHorizon.id,
      assigneeId: employees['Aisha Patel'], // 18h
      estimatedHours: 20,
      remainingHours: 18,
      priority: Priority.NORMAL,
      deadline: d21,
      status: TaskStatus.IN_PROGRESS,
      requiredSkills: { create: [{ skillId: skills['Python'] }, { skillId: skills['PostgreSQL'] }] }
    }
  })

  const taskHor2 = await prisma.task.create({
    data: {
      title: 'Automated DB Backup & Point-in-Time Restore',
      description: 'Continuous WAL archiving to S3 with automated DR drills.',
      projectId: pHorizon.id,
      assigneeId: employees['Aisha Patel'], // +10h = 28h (Healthy)
      estimatedHours: 10,
      remainingHours: 10,
      priority: Priority.LOW,
      deadline: d21,
      status: TaskStatus.TODO,
      requiredSkills: { create: [{ skillId: skills['PostgreSQL'] }, { skillId: skills['AWS Cloud'] }] }
    }
  })

  const taskHor3 = await prisma.task.create({
    data: {
      title: 'SOC2 Type II Compliance Evidence Gatherer',
      description: 'Automated script to audit IAM policies and container scan reports.',
      projectId: pHorizon.id,
      assigneeId: employees['Lucas Silva'], // +8h = 26h
      estimatedHours: 10,
      remainingHours: 8,
      priority: Priority.NORMAL,
      deadline: d21,
      status: TaskStatus.TODO,
      requiredSkills: { create: [{ skillId: skills['Security Audit'] }, { skillId: skills['AWS Cloud'] }] }
    }
  })

  // 5. Establish Realistic Dependency Graphs (Critical Paths)
  // Phoenix Chain: Phx1 (API) -> Phx2 (Dashboard UI) -> Phx4 (E2E Test) -> Phx5 (Production Deploy)
  // Plus Phx1 -> Phx3 (Billing) -> Phx4 (E2E Test)
  await prisma.dependency.createMany({
    data: [
      { sourceTaskId: taskPhx1.id, dependentTaskId: taskPhx2.id, type: DependencyType.BLOCKING },
      { sourceTaskId: taskPhx1.id, dependentTaskId: taskPhx3.id, type: DependencyType.BLOCKING },
      { sourceTaskId: taskPhx2.id, dependentTaskId: taskPhx4.id, type: DependencyType.BLOCKING },
      { sourceTaskId: taskPhx3.id, dependentTaskId: taskPhx4.id, type: DependencyType.BLOCKING },
      { sourceTaskId: taskPhx4.id, dependentTaskId: taskPhx5.id, type: DependencyType.BLOCKING },
      
      // Titan Chain: Tit1 (Limiter) -> Tit4 (Integration Tests)
      { sourceTaskId: taskTit1.id, dependentTaskId: taskTit4.id, type: DependencyType.BLOCKING },
      { sourceTaskId: taskTit2.id, dependentTaskId: taskTit4.id, type: DependencyType.BLOCKING },
      { sourceTaskId: taskTit3.id, dependentTaskId: taskTit4.id, type: DependencyType.BLOCKING },

      // Apollo Chain: Apl1 (Design Tokens) -> Apl2 (UI Components) -> Apl3 (Storybook)
      { sourceTaskId: taskApl1.id, dependentTaskId: taskApl2.id, type: DependencyType.BLOCKING },
      { sourceTaskId: taskApl2.id, dependentTaskId: taskApl3.id, type: DependencyType.BLOCKING },

      // Horizon Chain: Hor1 -> Hor3
      { sourceTaskId: taskHor1.id, dependentTaskId: taskHor3.id, type: DependencyType.BLOCKING },
    ]
  })

  // 6. Create Initial Audit Log
  await prisma.auditLog.create({
    data: {
      action: 'SYSTEM_INITIALIZED',
      details: JSON.stringify({
        summary: 'Database seeded with 10 employees, 4 projects, 16 active tasks, and cross-project dependency graphs.',
        initialBottlenecksDetected: ['Arjun Mehta (115% load on Project Phoenix critical path)']
      })
    }
  })

  console.log('Seeding completed successfully!')
}

if (require.main === module) {
  seedDatabase()
    .catch((e) => {
      console.error(e)
      process.exit(1)
    })
    .finally(async () => {
      await prisma.$disconnect()
    })
}

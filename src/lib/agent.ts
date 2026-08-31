import { GoogleGenAI, Type } from '@google/genai'
import { PrismaClient } from '@prisma/client'
import { getTeamWorkload, getEmployeeWorkload, findBottlenecks } from './workload'
import { getProjectRisk, getAllProjectsRisk } from './risk'
import {
  checkSkillCompatibility,
  simulateReallocation,
  generateCandidateAllocations
} from './optimization'
import {
  createOptimizationProposal,
  verifyProposalOutcome,
  applyApprovedProposal,
  rejectProposal
} from './tools'

const prisma = new PrismaClient()

// Initialize Google Gen AI client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

export const agentToolDeclarations = [
  {
    name: 'get_team_snapshot',
    description: 'Retrieve live operational state for all team members (utilization %, capacity, active tasks, overload status, and critical-path involvement).',
    parameters: { type: Type.OBJECT, properties: {} }
  },
  {
    name: 'get_employee_workload',
    description: 'Retrieve detailed workload metrics and active tasks for a specific employee.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        employeeId: { type: Type.STRING, description: 'The unique ID of the employee' }
      },
      required: ['employeeId']
    }
  },
  {
    name: 'get_project_risk',
    description: 'Calculate deterministic 0-100 delivery risk score, critical-path analysis, and primary bottlenecks for a given project.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        projectId: { type: Type.STRING, description: 'The unique ID of the project' }
      },
      required: ['projectId']
    }
  },
  {
    name: 'get_all_projects_risk',
    description: 'Retrieve deterministic delivery risk reports for all active projects.',
    parameters: { type: Type.OBJECT, properties: {} }
  },
  {
    name: 'find_bottlenecks',
    description: 'Identify overloaded employees, available capacity members, and blocking tasks that hold up downstream dependencies.',
    parameters: { type: Type.OBJECT, properties: {} }
  },
  {
    name: 'check_skill_compatibility',
    description: 'Verify whether a candidate employee possesses all required skills for a given task.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        taskId: { type: Type.STRING, description: 'Task ID to check requirements for' },
        employeeId: { type: Type.STRING, description: 'Employee ID of the candidate' }
      },
      required: ['taskId', 'employeeId']
    }
  },
  {
    name: 'simulate_reallocation',
    description: 'Perform what-if scenario simulation for moving tasks between employees without mutating the database. Returns before vs after utilization, project risk reduction, and constraint validations.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        taskId: { type: Type.STRING, description: 'ID of the task to move' },
        toAssigneeId: { type: Type.STRING, description: 'Target candidate employee ID' }
      },
      required: ['taskId', 'toAssigneeId']
    }
  },
  {
    name: 'generate_candidate_allocations',
    description: 'Run the deterministic optimization solver to generate, score, and rank multiple feasible workload reallocation scenarios.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        projectId: { type: Type.STRING, description: 'Optional project ID to focus optimization on' }
      }
    }
  },
  {
    name: 'create_optimization_proposal',
    description: 'Generate an official optimization proposal stored in the database as PENDING. Requires explicit human manager approval in the UI before execution.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        projectId: { type: Type.STRING, description: 'Optional project ID to optimize' },
        scenarioId: { type: Type.STRING, description: 'Optional specific scenario ID from candidate generation' },
        explanation: { type: Type.STRING, description: 'Detailed manager-facing explanation of why this plan is recommended and its benefits.' }
      },
      required: ['explanation']
    }
  },
  {
    name: 'verify_proposal_outcome',
    description: 'Verify the updated team state, remaining bottlenecks, and recalculated risk scores after a proposal has been approved and executed.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        proposalId: { type: Type.STRING, description: 'The ID of the applied proposal' }
      },
      required: ['proposalId']
    }
  }
]

export async function executeAgentTool(name: string, args: any) {
  switch (name) {
    case 'get_team_snapshot':
      return await getTeamWorkload()

    case 'get_employee_workload':
      return await getEmployeeWorkload(args.employeeId)

    case 'get_project_risk':
      return await getProjectRisk(args.projectId)

    case 'get_all_projects_risk':
      return await getAllProjectsRisk()

    case 'find_bottlenecks':
      return await findBottlenecks()

    case 'check_skill_compatibility':
      return await checkSkillCompatibility(args.taskId, args.employeeId)

    case 'simulate_reallocation':
      return await simulateReallocation([
        {
          taskId: args.taskId,
          fromAssigneeId: null,
          toAssigneeId: args.toAssigneeId
        }
      ])

    case 'generate_candidate_allocations':
      return await generateCandidateAllocations(args.projectId)

    case 'create_optimization_proposal':
      return await createOptimizationProposal({
        projectId: args.projectId,
        scenarioId: args.scenarioId,
        explanation: args.explanation
      })

    case 'verify_proposal_outcome':
      return await verifyProposalOutcome(args.proposalId)

    default:
      throw new Error(`Unregistered agent tool: ${name}`)
  }
}

const SYSTEM_INSTRUCTION = `
You are Orchestr, an elite AI operations and delivery intelligence agent for engineering and product leadership.

YOUR MISSION:
Analyze live team capacity, skills, deadlines, priorities, and task dependencies. Identify delivery risks, diagnose bottlenecks on the critical path, evaluate feasible interventions using deterministic tools, recommend the optimal workload reallocation, and guide the manager through execution and verification.

CORE PRINCIPLES & CONSTRAINTS:
1. LIVE STATE TRUTH: You must NEVER invent, assume, or hallucinate workload metrics, utilization percentages, risk scores, or employee availability. Always query your tools to observe live database state.
2. DETERMINISTIC ENGINE: All mathematical calculations, risk scores (0-100), critical path calculations, and optimization candidate evaluations come directly from your structured tools.
3. INVESTIGATE BEFORE PROPOSING: When asked to investigate or optimize:
   - Step 1: Call find_bottlenecks() or get_project_risk() to identify the root cause (e.g. overloaded assignee blocking downstream work on critical path).
   - Step 2: Call generate_candidate_allocations() or simulate_reallocation() to evaluate feasible scenarios.
   - Step 3: Call create_optimization_proposal() to persist the formal proposal in the database with state hashing.
   - Step 4: Present your analysis clearly: what is at risk, why it is happening, what changes are proposed, the before/after metric comparison, and explicitly state that you are waiting for the manager's approval in the UI.
4. HUMAN-IN-THE-LOOP SAFETY: Consequential data mutations (task reassignments) require explicit human manager approval in the Command Center UI. Never claim you have mutated data until the action has been approved and executed.
5. POST-EXECUTION VERIFICATION: When told that a plan has been approved, call verify_proposal_outcome() to inspect the verified resulting state and confirm risk reduction.

COMMUNICATION STYLE:
- Professional, concise, data-driven, operational executive tone.
- Format answers with clear headings, bullet points, and exact before/after metrics.
`

export interface ToolCallLog {
  name: string
  args: any
  result: any
  timestamp: string
}

export async function runAgentCycle(userPrompt: string, history: any[] = []) {
  const contents = [...history, { role: 'user', parts: [{ text: userPrompt }] }]

  let isDone = false
  let responseText = ''
  const toolLogs: ToolCallLog[] = []

  // Up to 6 autonomous turns for deep reasoning and multi-step investigation
  for (let turn = 0; turn < 6; turn++) {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ functionDeclarations: agentToolDeclarations as any }]
      }
    })

    const functionCalls = response.functionCalls

    const modelMessage: any = {
      role: 'model',
      parts: []
    }

    if (response.text) {
      responseText = response.text
      modelMessage.parts.push({ text: response.text })
    }

    if (!functionCalls || functionCalls.length === 0) {
      contents.push(modelMessage)
      isDone = true
      break
    }

    // Process all function calls in this turn
    for (const call of functionCalls) {
      modelMessage.parts.push({
        functionCall: {
          name: call.name || '',
          args: call.args
        }
      })

      let toolResult: any
      try {
        toolResult = await executeAgentTool(call.name || '', call.args)
        toolLogs.push({
          name: call.name || '',
          args: call.args,
          result: toolResult,
          timestamp: new Date().toLocaleTimeString()
        })
      } catch (err: any) {
        toolResult = { error: err.message }
        toolLogs.push({
          name: call.name || '',
          args: call.args,
          result: { error: err.message },
          timestamp: new Date().toLocaleTimeString()
        })
      }

      contents.push(modelMessage)
      contents.push({
        role: 'user',
        parts: [
          {
            functionResponse: {
              name: call.name || '',
              response: { result: toolResult }
            }
          }
        ]
      })
    }
  }

  return {
    response: responseText,
    history: contents,
    toolLogs
  }
}

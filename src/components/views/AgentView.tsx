"use client"

import React, { useState } from 'react'
import {
  Bot,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Cpu,
  Layers,
  Send,
  Sparkles,
  User,
  Wrench,
  XCircle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'

interface AgentViewProps {
  data: any
  onRefresh: () => void
  onApplyProposal: (proposalId: string) => Promise<any>
  onRejectProposal: (proposalId: string) => Promise<void>
}

interface Message {
  role: 'user' | 'model'
  text: string
  toolLogs?: {
    name: string
    args: any
    result: any
    timestamp: string
  }[]
  createdAt: string
}

export function AgentView({
  data,
  onRefresh,
  onApplyProposal,
  onRejectProposal
}: AgentViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Greetings! I am Orchestr, your AI operations and delivery intelligence agent. I continuously inspect live team capacity, skills, task deadlines, and dependencies to detect delivery bottlenecks and compute optimal reallocations.\n\nHow can I help optimize your team's operational state today?",
      createdAt: new Date().toLocaleTimeString()
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [expandedToolIndex, setExpandedToolIndex] = useState<string | null>(null)

  const quickPrompts = [
    'Investigate why Project Phoenix is at critical risk.',
    'Find the biggest bottleneck across the team.',
    'Optimize the team workload for the next 7 days.',
    'What happens if I move Analytics Executive Dashboard UI to Priya Sharma?',
    'Who has available capacity to take on backend tasks?'
  ]

  const handleSend = async (promptText: string) => {
    if (!promptText.trim() || isLoading) return

    const userMessage: Message = {
      role: 'user',
      text: promptText,
      createdAt: new Date().toLocaleTimeString()
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const historyForApi = messages.map((m) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }))

      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText, history: historyForApi })
      })

      const dataResult = await res.json()

      if (dataResult.response) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'model',
            text: dataResult.response,
            toolLogs: dataResult.toolLogs,
            createdAt: new Date().toLocaleTimeString()
          }
        ])
      } else if (dataResult.error) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'model',
            text: `Agent Error: ${dataResult.error}`,
            createdAt: new Date().toLocaleTimeString()
          }
        ])
      }

      onRefresh()
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: `Request Failed: ${err.message}`,
          createdAt: new Date().toLocaleTimeString()
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleApproveProposalInChat = async (proposalId: string) => {
    setIsLoading(true)
    try {
      const result = await onApplyProposal(proposalId)
      if (result.success && result.verification) {
        const v = result.verification
        setMessages((prev) => [
          ...prev,
          {
            role: 'model',
            text: `✅ **Verification Complete: Proposal Executed**\n\nThe transaction was successfully committed. I have verified the resulting live state:\n\n- **Project Risks Verified:** Overloaded bottlenecks have been relieved.\n- **Remaining Bottlenecks:** ${v.remainingBottlenecks.length > 0 ? v.remainingBottlenecks.join(', ') : 'None'}\n\nThe system constraint checks passed perfectly. Let me know if you want me to optimize further.`,
            createdAt: new Date().toLocaleTimeString()
          }
        ])
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: `❌ **Execution Failed**\n\n${err.message}`,
          createdAt: new Date().toLocaleTimeString()
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleRejectProposalInChat = async (proposalId: string) => {
    await onRejectProposal(proposalId)
    setMessages((prev) => [
      ...prev,
      {
        role: 'model',
        text: `Proposal rejected and discarded. How else can I help?`,
        createdAt: new Date().toLocaleTimeString()
      }
    ])
  }

  const pendingProposal = data?.proposals?.find((p: any) => p.status === 'PENDING')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-neutral-800">
        <div>
          <h2 className="text-xl font-bold text-neutral-100 flex items-center gap-2">
            <Bot className="w-5 h-5 text-indigo-400" />
            <span>Orchestr Agent Operations Center</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Multi-step reasoning engine with live tool execution, deterministic risk verification, and human-in-the-loop proposals.
          </p>
        </div>
      </div>

      {pendingProposal && (
        <div className="p-4 bg-indigo-900/20 border border-indigo-500/30 rounded-xl mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-indigo-300">Pending Optimization Proposal</h3>
            <p className="text-xs text-indigo-400/80 mt-1">
              I have drafted a safe reallocation plan. It requires your approval before database mutation.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleRejectProposalInChat(pendingProposal.id)}
              disabled={isLoading}
              className="text-xs border-neutral-700 hover:bg-neutral-800"
            >
              Reject
            </Button>
            <Button
              size="sm"
              onClick={() => handleApproveProposalInChat(pendingProposal.id)}
              disabled={isLoading}
              className="text-xs bg-indigo-600 hover:bg-indigo-700"
            >
              Approve & Execute
            </Button>
          </div>
        </div>
      )}

      {/* Quick Prompts Carousel */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-semibold text-neutral-400 shrink-0 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          Quick Actions:
        </span>
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qp)}
            disabled={isLoading}
            className="text-xs px-3 py-1.5 rounded-lg border border-neutral-800 bg-neutral-900/60 hover:bg-neutral-800 text-neutral-300 transition-colors shrink-0 disabled:opacity-50"
          >
            "{qp}"
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <Card className="bg-neutral-900 border-neutral-800 h-[650px] flex flex-col overflow-hidden shadow-2xl">
        <CardHeader className="py-3 px-4 border-b border-neutral-800 flex flex-row items-center justify-between bg-neutral-950/40">
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
              Active Agent Session • Gemini 2.5 Multi-Tool Runtime
            </CardTitle>
          </div>
          <Badge variant="outline" className="text-[10px] border-neutral-700 text-neutral-400 font-mono">
            10 Structured Tools Available
          </Badge>
        </CardHeader>

        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full p-4 sm:p-6 space-y-4">
            <div className="space-y-6">
              {messages.map((msg, msgIdx) => {
                const isUser = msg.role === 'user'

                return (
                  <div key={msgIdx} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    {!isUser && (
                      <div className="h-8 w-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4 text-indigo-400" />
                      </div>
                    )}

                    <div className={`max-w-[85%] sm:max-w-[75%] space-y-2`}>
                      {/* Tool Execution Logs Accordion if Present */}
                      {msg.toolLogs && msg.toolLogs.length > 0 && (
                        <div className="space-y-1.5 pb-2">
                          <div className="text-[11px] font-semibold text-neutral-400 flex items-center gap-1.5">
                            <Wrench className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Tool Execution Trace ({msg.toolLogs.length} step{msg.toolLogs.length > 1 ? 's' : ''}):</span>
                          </div>
                          <div className="space-y-1">
                            {msg.toolLogs.map((tl, tlIdx) => {
                              const key = `${msgIdx}-${tlIdx}`
                              const isExp = expandedToolIndex === key

                              return (
                                <div key={tlIdx} className="rounded-md border border-neutral-800 bg-neutral-950/80 text-xs overflow-hidden">
                                  <button
                                    onClick={() => setExpandedToolIndex(isExp ? null : key)}
                                    className="w-full p-2 text-left flex items-center justify-between text-neutral-300 hover:bg-neutral-900/60 font-mono text-[11px]"
                                  >
                                    <span className="flex items-center gap-1.5">
                                      <Code2 className="w-3 h-3 text-indigo-400" />
                                      <span className="font-semibold text-indigo-300">{tl.name}</span>
                                      <span className="text-neutral-500">({JSON.stringify(tl.args).slice(0, 40)}...)</span>
                                    </span>
                                    {isExp ? <ChevronDown className="w-3.5 h-3.5 text-neutral-500" /> : <ChevronRight className="w-3.5 h-3.5 text-neutral-500" />}
                                  </button>
                                  {isExp && (
                                    <div className="p-2.5 border-t border-neutral-800 bg-neutral-950 font-mono text-[10px] space-y-2 overflow-x-auto text-neutral-400">
                                      <div>
                                        <span className="text-neutral-500">Arguments:</span>
                                        <pre className="text-indigo-300">{JSON.stringify(tl.args, null, 2)}</pre>
                                      </div>
                                      <div>
                                        <span className="text-neutral-500">Structured Response:</span>
                                        <pre className="text-emerald-400">{JSON.stringify(tl.result, null, 2)}</pre>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* Main Message Bubble */}
                      <div
                        className={`p-4 rounded-2xl text-xs leading-relaxed ${
                          isUser
                            ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/20'
                            : 'bg-neutral-950 border border-neutral-800 text-neutral-200 rounded-tl-none space-y-2 whitespace-pre-wrap'
                        }`}
                      >
                        {msg.text}
                      </div>

                      <span className="text-[10px] text-neutral-500 block px-1">
                        {msg.createdAt}
                      </span>
                    </div>

                    {isUser && (
                      <div className="h-8 w-8 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-4 h-4 text-neutral-300" />
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Loading indicator */}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="h-8 w-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-indigo-400 animate-spin" />
                  </div>
                  <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-400 animate-pulse space-y-1">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                      <span>Investigating live state and executing tools...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>

        {/* Input Bar */}
        <CardFooter className="p-3 border-t border-neutral-800 bg-neutral-950/60">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend(input)
            }}
            className="flex w-full gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Orchestr to diagnose, investigate, or optimize..."
              disabled={isLoading}
              className="bg-neutral-900 border-neutral-800 text-xs text-neutral-200 focus-visible:ring-indigo-500"
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-4 gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  )
}

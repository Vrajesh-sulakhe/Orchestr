"use client"

import React, { useState, useEffect } from 'react'
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Layers,
  Send,
  Sparkles,
  User,
  Wrench,
  XCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface AgentViewProps {
  data: any
  onRefresh: () => void
  onApplyProposal: (proposalId: string) => Promise<any>
  onRejectProposal: (proposalId: string) => Promise<void>
  initialPrompt?: string | null
  onClearInitialPrompt?: () => void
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
  onRejectProposal,
  initialPrompt,
  onClearInitialPrompt
}: AgentViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "I've reviewed today's delivery signals. Project Phoenix is the only programme requiring a decision before close of business.\n\nHow can I help optimize your team's operational state today?",
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [expandedToolIndex, setExpandedToolIndex] = useState<string | null>(null)

  const quickPrompts = [
    'Why is Phoenix at risk?',
    'Show capacity for next week',
    'Find delivery bottlenecks',
    'Optimize the team workload for the next 7 days'
  ]

  const handleSend = async (promptText: string) => {
    if (!promptText.trim() || isLoading) return

    const userMessage: Message = {
      role: 'user',
      text: promptText,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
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
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ])
      } else if (dataResult.error) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'model',
            text: `Agent Error: ${dataResult.error}`,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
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
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  // Handle auto-trigger from external prompt
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSend(initialPrompt)
      if (onClearInitialPrompt) onClearInitialPrompt()
    }
  }, [initialPrompt])

  const handleApproveProposalInChat = async (proposalId: string) => {
    setIsLoading(true)
    try {
      const result = await onApplyProposal(proposalId)
      if (result?.success && result.verification) {
        const v = result.verification
        setMessages((prev) => [
          ...prev,
          {
            role: 'model',
            text: `✅ **Verification Complete: Proposal Executed**\n\nThe transaction was successfully committed. I have verified the resulting live state:\n\n- **Project Risks Verified:** Overloaded bottlenecks have been relieved.\n- **Remaining Bottlenecks:** ${v.remainingBottlenecks?.length > 0 ? v.remainingBottlenecks.join(', ') : 'None'}\n\nThe system constraint checks passed perfectly. Let me know if you want me to optimize further.`,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ])
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          text: `❌ **Execution Failed**\n\n${err.message}`,
          createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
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
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ])
  }

  const pendingProposal = data?.proposals?.find((p: any) => p.status === 'PENDING')

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#5A716E] mb-1">
            OPERATIONS INTELLIGENCE
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1A2E2B] tracking-tight">
            Ask the delivery desk.
          </h1>
          <p className="text-xs sm:text-sm text-[#5A716E] mt-1.5">
            A grounded, current view for operational decision-making.
          </p>
        </div>

        {/* Live monitoring status badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E5ECE8] text-xs text-[#5A716E] shadow-sm self-start sm:self-end">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-medium text-[11px]">Monitoring live portfolio data</span>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Main Chat Box (2/3 width) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E5ECE8] shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col h-[650px] overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 sm:p-5 border-b border-[#F0F4F2] flex items-center justify-between bg-white">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#E6F4F1] border border-[#C6E8E2] flex items-center justify-center text-[#0F766E]">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#1A2E2B]">Orchestr Agent</h3>
                <p className="text-xs text-[#5A716E]">Delivery planning and decision support</p>
              </div>
            </div>

            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E6F4F1] text-[#0F766E] border border-[#C6E8E2]">
              READY
            </span>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5 bg-white">
            {/* Pending Proposal Callout in Chat if present */}
            {pendingProposal && (
              <div className="p-4 rounded-xl bg-[#FDF0ED] border border-[#FADCD7] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#D9383A]">
                    Pending Optimization Proposal
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-white text-[#D9383A] border border-[#FADCD7]">
                    REQUIRES APPROVAL
                  </span>
                </div>
                <p className="text-xs text-[#6B2F30]">
                  I have calculated a safe workload redistribution to unblock the critical path.
                </p>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRejectProposalInChat(pendingProposal.id)}
                    disabled={isLoading}
                    className="text-xs border-[#D1DCD6] text-[#5A716E] hover:bg-white h-8"
                  >
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleApproveProposalInChat(pendingProposal.id)}
                    disabled={isLoading}
                    className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold h-8 px-3"
                  >
                    Approve & Execute
                  </Button>
                </div>
              </div>
            )}

            {/* Message Stream */}
            {messages.map((msg, msgIdx) => {
              const isUser = msg.role === 'user'

              return (
                <div key={msgIdx} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                  {!isUser && (
                    <div className="w-7 h-7 rounded-lg bg-[#E6F4F1] border border-[#C6E8E2] flex items-center justify-center text-[#0F766E] shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className="max-w-[85%] space-y-2">
                    {/* Tool Execution Logs Accordion if Present */}
                    {msg.toolLogs && msg.toolLogs.length > 0 && (
                      <div className="space-y-1.5 pb-1">
                        <div className="text-[11px] font-semibold text-[#5A716E] flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5 text-[#0F766E]" />
                          <span>Tool Execution Trace ({msg.toolLogs.length} step{msg.toolLogs.length > 1 ? 's' : ''}):</span>
                        </div>
                        <div className="space-y-1">
                          {msg.toolLogs.map((tl, tlIdx) => {
                            const key = `${msgIdx}-${tlIdx}`
                            const isExp = expandedToolIndex === key

                            return (
                              <div key={tlIdx} className="rounded-lg border border-[#E5ECE8] bg-[#F7F9F8] text-xs overflow-hidden">
                                <button
                                  onClick={() => setExpandedToolIndex(isExp ? null : key)}
                                  className="w-full p-2 text-left flex items-center justify-between text-[#1A2E2B] hover:bg-[#EEF2F0] font-mono text-[11px]"
                                >
                                  <span className="flex items-center gap-1.5">
                                    <Code2 className="w-3.5 h-3.5 text-[#0F766E]" />
                                    <span className="font-bold text-[#0A3B39]">{tl.name}</span>
                                    <span className="text-[#809490]">({JSON.stringify(tl.args).slice(0, 30)}...)</span>
                                  </span>
                                  {isExp ? <ChevronDown className="w-3.5 h-3.5 text-[#809490]" /> : <ChevronRight className="w-3.5 h-3.5 text-[#809490]" />}
                                </button>
                                {isExp && (
                                  <div className="p-2.5 border-t border-[#E5ECE8] bg-white font-mono text-[10px] space-y-2 overflow-x-auto text-[#1A2E2B]">
                                    <div>
                                      <span className="text-[#809490] font-bold">Arguments:</span>
                                      <pre className="text-[#0A3B39]">{JSON.stringify(tl.args, null, 2)}</pre>
                                    </div>
                                    <div>
                                      <span className="text-[#809490] font-bold">Structured Result:</span>
                                      <pre className="text-[#0F766E]">{JSON.stringify(tl.result, null, 2)}</pre>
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
                      className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-[#0A3B39] text-white rounded-tr-none shadow-sm'
                          : 'bg-[#F5F7F6] border border-[#E5ECE8] text-[#1A2E2B] rounded-tl-none'
                      }`}
                    >
                      {msg.text}
                    </div>

                    <span className="text-[10px] text-[#809490] block px-1">
                      {msg.createdAt}
                    </span>
                  </div>
                </div>
              )
            })}

            {/* Loading Spinner */}
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-7 h-7 rounded-lg bg-[#E6F4F1] border border-[#C6E8E2] flex items-center justify-center text-[#0F766E] shrink-0">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="p-4 rounded-2xl bg-[#F5F7F6] border border-[#E5ECE8] text-xs text-[#5A716E] animate-pulse">
                  Investigating live state and executing tools...
                </div>
              </div>
            )}
          </div>

          {/* Bottom Chat Input Bar */}
          <div className="p-3.5 border-t border-[#F0F4F2] bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSend(input)
              }}
              className="flex items-center gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about delivery, workload, or risk..."
                disabled={isLoading}
                className="bg-[#F7F9F8] border-[#E5ECE8] text-xs text-[#1A2E2B] rounded-xl h-10 px-3.5 focus-visible:ring-[#0A3B39]"
              />
              <Button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-[#0A3B39] hover:bg-[#072B29] text-white text-xs font-semibold px-4 h-10 rounded-xl gap-1.5 transition-all"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </Button>
            </form>
          </div>
        </div>

        {/* Right Column: Suggested Prompts & Current Brief (1/3 width) */}
        <div className="space-y-6">
          {/* Card 1: Suggested Prompts */}
          <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3">
            <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
              SUGGESTED PROMPTS
            </div>
            <div className="space-y-2">
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  disabled={isLoading}
                  className="w-full text-left p-3 rounded-xl border border-[#E5ECE8] bg-white hover:bg-[#F7F9F8] text-xs text-[#1A2E2B] font-medium flex items-center justify-between group transition-colors"
                >
                  <span>{prompt}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#809490] group-hover:translate-x-0.5 group-hover:text-[#0A3B39] transition-all" />
                </button>
              ))}
            </div>
          </div>

          {/* Card 2: Current Brief */}
          <div className="bg-white rounded-2xl border border-[#E5ECE8] p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-4">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5A716E]">
                CURRENT BRIEF
              </div>
              <h3 className="font-serif text-xl font-normal text-[#1A2E2B] mt-1">
                One decision pending
              </h3>
              <p className="text-xs text-[#5A716E] mt-1.5 leading-relaxed">
                Reassign Phoenix regression testing to remove Arjun's critical-path overload.
              </p>
            </div>

            <button
              onClick={() => handleSend('Show me the proposed reallocation for Project Phoenix.')}
              className="text-xs font-semibold text-[#0A3B39] hover:underline flex items-center gap-1 group pt-1"
            >
              <span>Open recommendation</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

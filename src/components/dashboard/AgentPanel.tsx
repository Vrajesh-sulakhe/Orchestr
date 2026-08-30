"use client"

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"

export function AgentPanel({ refetch }: { refetch: () => void }) {
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userText = input
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: userText }])
    setIsLoading(true)

    try {
      // We pass the history as well
      const historyForApi = messages.map(m => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }))

      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userText, history: historyForApi })
      })
      
      const data = await res.json()
      
      if (data.response) {
        setMessages(prev => [...prev, { role: 'model', text: data.response }])
      } else if (data.error) {
        setMessages(prev => [...prev, { role: 'model', text: `Error: ${data.error}` }])
      }
      
      refetch() // Agent may have created a proposal, refresh UI!
    } catch (err: any) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="bg-neutral-900 border-neutral-800 h-[600px] flex flex-col">
      <CardHeader className="pb-3 border-b border-neutral-800">
        <CardTitle className="text-lg">Orchestr Agent</CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 p-0 overflow-hidden">
        <ScrollArea className="h-full p-4">
          <div className="space-y-4">
            {messages.length === 0 && (
              <div className="text-neutral-500 text-sm italic text-center mt-4">
                "Investigate why Phoenix is at risk."<br/>
                "Optimize the team."
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-lg p-3 text-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-neutral-800 text-neutral-200'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-lg p-3 text-sm bg-neutral-800 text-neutral-400 animate-pulse">
                  Analyzing...
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>

      <CardFooter className="p-3 border-t border-neutral-800">
        <form onSubmit={handleSubmit} className="flex w-full gap-2">
          <Input 
            className="flex-1 bg-neutral-950 border-neutral-800"
            placeholder="Ask the agent to investigate or optimize..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button type="submit" disabled={isLoading} variant="secondary">Send</Button>
        </form>
      </CardFooter>
    </Card>
  )
}

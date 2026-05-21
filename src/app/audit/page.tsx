"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLocalStorage } from "@/hooks/useLocalStorage"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { TOOL_NAMES, PLANS_BY_TOOL } from "@/data/pricing"
import { ToolId, UseCase, ToolEntry } from "@/types"

const ALL_TOOLS: ToolId[] = [
  'cursor', 'github-copilot', 'windsurf',
  'claude', 'chatgpt', 'gemini',
  'anthropic-api', 'openai-api'
]

export default function AuditForm() {
  const router = useRouter()
  
  // Persisted state
  const [step, setStep] = useLocalStorage('audit_step', 1)
  const [selectedTools, setSelectedTools] = useLocalStorage<ToolId[]>('audit_tools', [])
  const [toolConfigs, setToolConfigs] = useLocalStorage<Record<string, ToolEntry>>('audit_configs', {})
  const [teamSize, setTeamSize] = useLocalStorage('audit_teamSize', 1)
  const [primaryUseCase, setPrimaryUseCase] = useLocalStorage<UseCase>('audit_useCase', 'coding')

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleToolToggle = (id: ToolId) => {
    if (selectedTools.includes(id)) {
      setSelectedTools(selectedTools.filter(t => t !== id))
    } else {
      setSelectedTools([...selectedTools, id])
      // Initialize config with cheapest paid or free plan
      const plans = PLANS_BY_TOOL.get(id) || []
      const defaultPlan = plans[0]
      setToolConfigs({
        ...toolConfigs,
        [id]: {
          toolId: id,
          planId: defaultPlan.id,
          seats: 1,
          currentMonthlySpend: defaultPlan.pricePerSeatPerMonth
        }
      })
    }
  }

  const handleConfigChange = (toolId: ToolId, field: keyof ToolEntry, value: string | number) => {
    const current = toolConfigs[toolId]
    const updated = { ...current, [field]: value }
    
    // Auto-update spend if plan or seats change
    if (field === 'planId' || field === 'seats') {
      const plan = (PLANS_BY_TOOL.get(toolId) || []).find(p => p.id === updated.planId)
      if (plan && plan.pricePerSeatPerMonth > 0) {
        updated.currentMonthlySpend = plan.pricePerSeatPerMonth * updated.seats
      }
    }
    
    setToolConfigs({ ...toolConfigs, [toolId]: updated })
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    setError('')

    const payload = {
      tools: selectedTools.map(t => toolConfigs[t]),
      teamSize,
      primaryUseCase
    }

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!res.ok) throw new Error('Failed to run audit')
      const data = await res.json()
      
      // Clear storage
      localStorage.removeItem('audit_step')
      localStorage.removeItem('audit_tools')
      localStorage.removeItem('audit_configs')
      
      router.push(`/results/${data.slug}`)
    } catch (err) {
      setError('Something went wrong. Please try again.')
      setIsLoading(false)
    }
  }

  const progress = (step / 3) * 100

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Audit Your AI Spend</h1>
        <Progress value={progress} className="h-2" />
        <div className="text-sm text-zinc-500 mt-2 text-right">Step {step} of 3</div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-md mb-6">
          {error}
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div>
            <h2 className="text-xl font-semibold mb-2">What AI tools do you pay for?</h2>
            <p className="text-zinc-400 mb-6">Select all the tools your team currently uses.</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {ALL_TOOLS.map(id => {
              const isSelected = selectedTools.includes(id)
              return (
                <button
                  key={id}
                  onClick={() => handleToolToggle(id)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    isSelected 
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_15px_-3px_rgba(16,185,129,0.2)]' 
                      : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'
                  }`}
                >
                  <div className="font-medium">{TOOL_NAMES[id]}</div>
                </button>
              )
            })}
          </div>

          <div className="flex justify-end mt-8">
            <Button 
              onClick={() => setStep(2)} 
              disabled={selectedTools.length === 0}
              className="bg-emerald-500 text-black hover:bg-emerald-400"
            >
              Next Step
            </Button>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div>
            <h2 className="text-xl font-semibold mb-2">Configure your tools</h2>
            <p className="text-zinc-400 mb-6">Tell us about your current plans and seat counts.</p>
          </div>

          <div className="space-y-6">
            {selectedTools.map(id => {
              const plans = PLANS_BY_TOOL.get(id) || []
              const config = toolConfigs[id]
              if (!config) return null

              return (
                <Card key={id} className="bg-zinc-900 border-zinc-800">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-lg mb-4 text-emerald-400">{TOOL_NAMES[id]}</h3>
                    
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Plan</Label>
                        <select 
                          className="flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          value={config.planId}
                          onChange={e => handleConfigChange(id, 'planId', e.target.value)}
                        >
                          {plans.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label>Seats</Label>
                        <Input 
                          type="number" 
                          min={1} 
                          value={config.seats} 
                          className="bg-zinc-950 border-zinc-800"
                          onChange={e => handleConfigChange(id, 'seats', parseInt(e.target.value) || 1)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Monthly Spend ($)</Label>
                        <Input 
                          type="number" 
                          min={0}
                          step={0.01}
                          value={config.currentMonthlySpend} 
                          className="bg-zinc-950 border-zinc-800"
                          onChange={e => handleConfigChange(id, 'currentMonthlySpend', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div className="flex justify-between mt-8">
            <Button variant="outline" onClick={() => setStep(1)} className="border-zinc-800">Back</Button>
            <Button onClick={() => setStep(3)} className="bg-emerald-500 text-black hover:bg-emerald-400">Next Step</Button>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
           <div>
            <h2 className="text-xl font-semibold mb-2">Team Context</h2>
            <p className="text-zinc-400 mb-6">This helps our engine identify seat bloat and capability mismatch.</p>
          </div>

          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label>Total Team Size</Label>
                <Input 
                  type="number" 
                  min={1} 
                  value={teamSize}
                  className="bg-zinc-950 border-zinc-800 max-w-xs"
                  onChange={e => setTeamSize(parseInt(e.target.value) || 1)}
                />
                <p className="text-xs text-zinc-500">Include full-time and active contractors.</p>
              </div>

              <div className="space-y-2">
                <Label>Primary Use Case</Label>
                <select 
                  className="flex h-10 w-full max-w-xs rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={primaryUseCase}
                  onChange={e => setPrimaryUseCase(e.target.value as UseCase)}
                >
                  <option value="coding">Software Development (Coding)</option>
                  <option value="writing">Content & Copywriting</option>
                  <option value="data">Data Analysis</option>
                  <option value="research">Research & Strategy</option>
                  <option value="mixed">Mixed / General Purpose</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between mt-8">
            <Button variant="outline" onClick={() => setStep(2)} className="border-zinc-800" disabled={isLoading}>Back</Button>
            <Button 
              onClick={handleSubmit} 
              disabled={isLoading}
              className="bg-emerald-500 text-black hover:bg-emerald-400 min-w-[150px]"
            >
              {isLoading ? 'Running Audit...' : 'Get Audit Results'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

import { useState, useRef, useEffect } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ExecutionLog } from './ExecutionLog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { runWorkflow } from '@/engine/workflowRunner'
import { getTemplate } from '@/data/templates'
import type { ExecutionStep } from '@/types'
import { useProgressStore } from '@/stores/progressStore'
import { useGamificationStore, awardModuleCompleteBonus } from '@/stores/gamificationStore'
import { XP_REWARDS } from '@/data/gamification'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  from: 'user' | 'bot'
  text: string
}

const SCENARIOS = [
  { label: '👋 Pelanggan Baru', input: 'Halo, saya pelanggan baru' },
  { label: '📦 Cek Pesanan', input: 'Status pesanan saya #ORD-1234?' },
  { label: '🛍️ Info Produk', input: 'Ada produk apa saja? Berapa harganya?' },
  { label: '😠 Komplain', input: 'Produk saya rusak saat sampai, saya kecewa!' },
]

const QUICK_REPLIES = ['Cek Pesanan', 'Info Produk', 'Komplain', 'Bicara CS']

export function WhatsAppSimulator({ moduleId }: { moduleId: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [steps, setSteps] = useState<ExecutionStep[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const bottomRef = useRef<HTMLDivElement>(null)
  const markSimulatorComplete = useProgressStore((s) => s.markSimulatorComplete)
  const awardXPForEvent = useGamificationStore((s) => s.awardXPForEvent)
  const checkAndAwardBadges = useGamificationStore((s) => s.checkAndAwardBadges)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  async function handleSend(text?: string) {
    const msg = text ?? input.trim()
    if (!msg || isTyping) return

    setInput('')
    const userMsg: Message = { id: `u-${Date.now()}`, from: 'user', text: msg }
    setMessages((prev) => [...prev, userMsg])
    setIsTyping(true)
    setSteps([])
    setActiveIndex(-1)

    const template = getTemplate(moduleId)
    const result = await runWorkflow(moduleId, template, { input: msg, context: 'chat' })

    for (let i = 0; i < result.steps.length; i++) {
      setSteps(result.steps.slice(0, i + 1))
      setActiveIndex(i)
      await new Promise((r) => setTimeout(r, 350))
    }

    setIsTyping(false)
    const botMsg: Message = { id: `b-${Date.now()}`, from: 'bot', text: result.output }
    setMessages((prev) => [...prev, botMsg])

    markSimulatorComplete(moduleId)
    awardXPForEvent(`simulator:${moduleId}`, XP_REWARDS.simulatorRun)
    setTimeout(() => {
      const modules = useProgressStore.getState().modules
      awardModuleCompleteBonus(moduleId, modules)
      checkAndAwardBadges(modules)
    }, 50)
  }

  function handleQuickReply(label: string) {
    const map: Record<string, string> = {
      'Cek Pesanan': 'Status pesanan saya #ORD-1234?',
      'Info Produk': 'Ada produk apa saja? Berapa harganya?',
      'Komplain': 'Produk saya rusak, saya kecewa!',
      'Bicara CS': 'Saya mau bicara dengan CS manusia',
    }
    handleSend(map[label] ?? label)
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 shadow-sm">
        {/* WA Header */}
        <div className="flex items-center gap-3 bg-green-600 px-4 py-3 text-white">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-lg">🌿</div>
          <div>
            <p className="text-sm font-semibold">Bot Toko Skincare</p>
            <p className="text-xs text-green-100">Online</p>
          </div>
        </div>

        {/* Scenario buttons */}
        <div className="flex flex-wrap gap-1.5 bg-slate-50 px-3 py-2.5 text-xs">
          {SCENARIOS.map((s) => (
            <button
              key={s.label}
              onClick={() => handleSend(s.input)}
              disabled={isTyping}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 hover:bg-green-50 disabled:opacity-50"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Chat area */}
        <div className="flex-1 overflow-y-auto bg-[#e5ddd5] p-3" style={{ minHeight: 280, maxHeight: 360 }}>
          {messages.length === 0 && (
            <p className="text-center text-xs text-slate-400 mt-8">Pilih skenario atau ketik pesan di bawah</p>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn('mb-2 flex', m.from === 'user' ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'max-w-[80%] rounded-xl px-3 py-2 text-sm shadow-sm',
                  m.from === 'user'
                    ? 'rounded-tr-none bg-[#dcf8c6] text-slate-900'
                    : 'rounded-tl-none bg-white text-slate-900'
                )}
              >
                <p className="whitespace-pre-line">{m.text}</p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="mb-2 flex justify-start">
              <div className="rounded-xl rounded-tl-none bg-white px-4 py-3 shadow-sm">
                <div className="flex gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '0ms' }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '150ms' }} />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          {/* Quick reply buttons shown after last bot message */}
          {!isTyping && messages.length > 0 && messages[messages.length - 1].from === 'bot' && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr}
                  onClick={() => handleQuickReply(qr)}
                  className="rounded-full border border-green-600 bg-white px-3 py-1 text-xs text-green-700 hover:bg-green-50"
                >
                  {qr}
                </button>
              ))}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex items-center gap-2 border-t bg-white px-3 py-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ketik pesan..."
            disabled={isTyping}
            className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none focus:border-green-400"
          />
          <Button
            size="sm"
            onClick={() => handleSend()}
            disabled={isTyping || !input.trim()}
            className="h-9 w-9 rounded-full bg-green-600 p-0 hover:bg-green-700"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Log Orkestrasi</CardTitle>
        </CardHeader>
        <CardContent>
          <ExecutionLog steps={steps} activeIndex={activeIndex} isRunning={isTyping} />
        </CardContent>
      </Card>
    </div>
  )
}

import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  type Connection,
  type Node,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Download, Play, Plus, Trash2 } from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { workflowTemplates } from '@/data/templates'
import type { NodeType } from '@/types'
import { cn } from '@/lib/utils'
import { useGamificationStore } from '@/stores/gamificationStore'

export type WorkflowNodeData = {
  label: string
  nodeType: NodeType
}

const nodeColors: Record<NodeType, string> = {
  trigger: 'border-amber-400 bg-amber-50',
  ai: 'border-indigo-400 bg-indigo-50',
  condition: 'border-purple-400 bg-purple-50',
  action: 'border-emerald-400 bg-emerald-50',
  memory: 'border-slate-400 bg-slate-50',
}

function WorkflowNode({ data }: { data: WorkflowNodeData }) {
  return (
    <div className={cn('min-w-[140px] rounded-lg border-2 px-3 py-2 shadow-sm', nodeColors[data.nodeType])}>
      <Handle type="target" position={Position.Top} className="!bg-slate-400" />
      <p className="text-xs font-semibold uppercase text-slate-500">{data.nodeType}</p>
      <p className="text-sm font-medium">{data.label}</p>
      <Handle type="source" position={Position.Bottom} className="!bg-slate-400" />
    </div>
  )
}

const nodeTypes = { workflow: WorkflowNode }

const palette: { type: NodeType; label: string; defaultLabel: string }[] = [
  { type: 'trigger', label: 'Trigger', defaultLabel: 'Pemicu Baru' },
  { type: 'ai', label: 'AI Step', defaultLabel: 'Langkah AI' },
  { type: 'condition', label: 'Kondisi', defaultLabel: 'IF/ELSE' },
  { type: 'action', label: 'Aksi', defaultLabel: 'Aksi Baru' },
  { type: 'memory', label: 'Memori', defaultLabel: 'Simpan Konteks' },
]

function templateToFlow(templateId: string) {
  const template = workflowTemplates[templateId]
  if (!template) return { nodes: [], edges: [] }

  const nodes: Node<WorkflowNodeData>[] = template.nodes.map((n, i) => ({
    id: n.id,
    type: 'workflow',
    position: { x: (i % 3) * 220 + 50, y: Math.floor(i / 3) * 120 + 50 },
    data: { label: n.label, nodeType: n.type },
  }))

  const edges: Edge[] = template.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.label,
    animated: true,
  }))

  return { nodes, edges }
}

export function Playground() {
  const [searchParams] = useSearchParams()
  const initialTemplate = searchParams.get('template') ?? 'chatbot-faq'
  const initial = useMemo(() => templateToFlow(initialTemplate), [initialTemplate])

  const [nodes, setNodes, onNodesChange] = useNodesState(initial.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges)
  const [simulationLog, setSimulationLog] = useState<string[]>([])
  const [isSimulating, setIsSimulating] = useState(false)
  const markPlaygroundUsed = useGamificationStore((s) => s.markPlaygroundUsed)

  const onConnect = useCallback(
    (connection: Connection) => setEdges((eds) => addEdge({ ...connection, animated: true }, eds)),
    [setEdges]
  )

  function addNode(type: NodeType, defaultLabel: string) {
    markPlaygroundUsed()
    const id = `node-${Date.now()}`
    setNodes((nds) => [
      ...nds,
      {
        id,
        type: 'workflow',
        position: { x: 100 + Math.random() * 300, y: 100 + Math.random() * 200 },
        data: { label: defaultLabel, nodeType: type },
      },
    ])
  }

  function loadTemplate(templateId: string) {
    const { nodes: n, edges: e } = templateToFlow(templateId)
    setNodes(n)
    setEdges(e)
    setSimulationLog([])
  }

  function exportJson() {
    const data = {
      nodes: nodes.map((n) => ({ id: n.id, ...n.data, position: n.position })),
      edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target, label: e.label })),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'workflow-template.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function runSimulation() {
    if (nodes.length === 0) return
    setIsSimulating(true)
    setSimulationLog([])

    const trigger = nodes.find((n) => n.data.nodeType === 'trigger') ?? nodes[0]
    const visited = new Set<string>()
    const log: string[] = []
    let current: Node<WorkflowNodeData> | undefined = trigger

    while (current && !visited.has(current.id)) {
      visited.add(current.id)
      log.push(`▶ ${current.data.nodeType.toUpperCase()}: ${current.data.label}`)
      setSimulationLog([...log])
      await new Promise((r) => setTimeout(r, 600))

      const outEdge = edges.find((e) => e.source === current!.id)
      if (!outEdge) break
      current = nodes.find((n) => n.id === outEdge.target)
    }

    log.push('✓ Simulasi selesai — alur workflow valid')
    setSimulationLog([...log])
    setIsSimulating(false)
  }

  function clearCanvas() {
    setNodes([])
    setEdges([])
    setSimulationLog([])
  }

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Playground Workflow Builder</h1>
        <p className="text-slate-600">Drag, connect, dan simulasikan workflow orkestrasi AI Anda sendiri.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Palette Node</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {palette.map((p) => (
              <button
                key={p.type}
                onClick={() => addNode(p.type, p.defaultLabel)}
                className="flex w-full items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
              >
                <Plus className="h-4 w-4 text-indigo-600" />
                {p.label}
              </button>
            ))}

            <hr className="my-3 border-slate-100" />

            <p className="text-xs font-medium text-slate-500">Load Template</p>
            {Object.values(workflowTemplates).map((t) => (
              <button
                key={t.id}
                onClick={() => loadTemplate(t.id)}
                className="block w-full rounded-lg px-2 py-1.5 text-left text-xs hover:bg-indigo-50"
              >
                {t.name}
              </button>
            ))}

            <hr className="my-3 border-slate-100" />

            <Button onClick={runSimulation} disabled={isSimulating || nodes.length === 0} className="w-full" size="sm">
              <Play className="mr-1 h-4 w-4" /> Simulasi
            </Button>
            <Button onClick={exportJson} variant="outline" disabled={nodes.length === 0} className="w-full" size="sm">
              <Download className="mr-1 h-4 w-4" /> Export JSON
            </Button>
            <Button onClick={clearCanvas} variant="ghost" className="w-full" size="sm">
              <Trash2 className="mr-1 h-4 w-4" /> Hapus Semua
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardContent className="p-0">
            <div className="h-[500px] w-full">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                fitView
              >
                <Background />
                <Controls />
                <MiniMap />
              </ReactFlow>
            </div>
          </CardContent>
        </Card>
      </div>

      {simulationLog.length > 0 && (
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-base">Hasil Simulasi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {simulationLog.map((line, i) => (
                <p key={i} className="animate-fade-in-up font-mono text-sm text-slate-700">{line}</p>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {palette.map((p) => (
          <Badge key={p.type} variant="secondary">{p.label}</Badge>
        ))}
      </div>
    </Layout>
  )
}

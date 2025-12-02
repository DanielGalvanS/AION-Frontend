import { useState, useEffect } from 'react'
import { useJiraSites } from '@/lib/JiraSitesContext'
import { jiraService } from '@/services/jiraService'
import { useWorkflowAnalysis, useOptimalFlow } from '@/hooks/useWorkflowAnalysis'
import { JiraSiteSelector } from '@/components/jira/JiraSiteSelector'

// UI Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'

// Icons
import {
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Clock,
  Users,
  Zap,
  Target,
  CheckCircle2,
  XCircle,
  Sparkles,
  Settings,
  BarChart3
} from 'lucide-react'

// Workflow Components
import { WorkflowFlowGraph } from '@/components/workflow-analysis/WorkflowFlowGraph'
import { BottleneckHighlights } from '@/components/workflow-analysis/BottleneckHighlights'
import { SuggestionsPanel } from '@/components/workflow-analysis/SuggestionsPanel'
import { TimelineVariabilityChart } from '@/components/workflow-analysis/TimelineVariabilityChart'

// ============ METRICS OVERVIEW ============
function MetricsOverview({ metrics, comparison, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="pt-4">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!metrics) {
    return null
  }

  const cards = [
    {
      label: 'Cycle Time',
      value: `${metrics.avgCycleTime?.toFixed(1) || 0}h`,
      target: comparison?.optimal?.metrics?.avgCycleTime,
      icon: Clock,
      trend: comparison ? (metrics.avgCycleTime <= comparison.optimal?.metrics?.avgCycleTime ? 'good' : 'bad') : null
    },
    {
      label: 'Throughput',
      value: `${metrics.throughput?.toFixed(1) || 0}/sem`,
      target: comparison?.optimal?.metrics?.throughput,
      icon: TrendingUp,
      trend: comparison ? (metrics.throughput >= comparison.optimal?.metrics?.throughput ? 'good' : 'bad') : null
    },
    {
      label: 'WIP',
      value: metrics.currentWIP || 0,
      target: metrics.recommendedWIP,
      icon: Users,
      trend: metrics.currentWIP <= (metrics.recommendedWIP || Infinity) ? 'good' : 'bad'
    },
    {
      label: 'Eficiencia',
      value: `${((metrics.flowEfficiency || 0) * 100).toFixed(0)}%`,
      target: comparison?.optimal?.metrics?.flowEfficiency ? `${(comparison.optimal.metrics.flowEfficiency * 100).toFixed(0)}%` : null,
      icon: Zap,
      trend: comparison ? ((metrics.flowEfficiency || 0) >= (comparison.optimal?.metrics?.flowEfficiency || 0) ? 'good' : 'bad') : null
    }
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <Card key={i} className="border-gray-200">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">{card.label}</span>
              <card.icon className="h-4 w-4 text-gray-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold">{card.value}</span>
              {card.target && (
                <span className="text-xs text-gray-400">
                  / {typeof card.target === 'number' ? card.target : card.target}
                </span>
              )}
            </div>
            {card.trend && (
              <div className="mt-1">
                {card.trend === 'good' ? (
                  <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    En objetivo
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Fuera de objetivo
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// ============ DEVIATIONS ALERT ============
function DeviationsAlert({ deviations, summary, onDismiss }) {
  if (!deviations?.length) return null

  const criticalCount = deviations.filter(d => d.severity === 'critical').length
  const warningCount = deviations.filter(d => d.severity === 'warning').length

  return (
    <Card className="border-amber-200 bg-amber-50">
      <CardContent className="py-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-amber-900">
                Desviaciones del flujo óptimo
              </h4>
              <div className="flex gap-2">
                {criticalCount > 0 && (
                  <Badge className="bg-red-100 text-red-800 border-red-200">
                    {criticalCount} críticas
                  </Badge>
                )}
                {warningCount > 0 && (
                  <Badge className="bg-amber-100 text-amber-800 border-amber-200">
                    {warningCount} advertencias
                  </Badge>
                )}
              </div>
            </div>
            <div className="mt-2 space-y-1">
              {deviations.slice(0, 3).map((deviation, i) => (
                <div key={i} className="text-sm text-amber-800 flex items-center gap-2">
                  {deviation.severity === 'critical' ? (
                    <XCircle className="h-3 w-3 text-red-600" />
                  ) : (
                    <AlertTriangle className="h-3 w-3 text-amber-600" />
                  )}
                  {deviation.message}
                </div>
              ))}
              {deviations.length > 3 && (
                <div className="text-xs text-amber-600 mt-1">
                  +{deviations.length - 3} más...
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ============ OPTIMAL FLOW EDITOR ============
function OptimalFlowEditor({ nodes, optimalFlow, proposal, onSave, onSuggest, saving, suggesting }) {
  const [editedStates, setEditedStates] = useState([])
  const [editedMetrics, setEditedMetrics] = useState({
    avgCycleTime: 72,
    throughput: 15,
    flowEfficiency: 0.6
  })

  // Initialize from optimalFlow or nodes
  useEffect(() => {
    if (optimalFlow?.states) {
      setEditedStates(optimalFlow.states)
      setEditedMetrics(optimalFlow.targetMetrics || editedMetrics)
    } else if (nodes?.length) {
      setEditedStates(nodes.map(node => ({
        id: node.id,
        name: node.name,
        targetTimeHours: Math.round(node.avgTimeHours * 0.8) || 24,
        wipLimit: node.category === 'in_progress' ? 5 : null
      })))
    }
  }, [optimalFlow, nodes])

  // Apply proposal
  useEffect(() => {
    if (proposal?.proposal?.states) {
      setEditedStates(proposal.proposal.states)
      setEditedMetrics(proposal.proposal.targetMetrics || editedMetrics)
    }
  }, [proposal])

  const handleSave = async () => {
    await onSave({
      name: `Flujo Óptimo ${new Date().toLocaleDateString()}`,
      states: editedStates,
      targetMetrics: editedMetrics
    })
  }

  const updateState = (id, field, value) => {
    setEditedStates(prev => prev.map(s =>
      s.id === id ? { ...s, [field]: value } : s
    ))
  }

  return (
    <Card className="border-gray-200">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-4 w-4 text-indigo-600" />
              Configurar Flujo Óptimo
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              Define SLAs y límites de WIP para tu equipo
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onSuggest}
              disabled={suggesting}
            >
              {suggesting ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 mr-2" />
              )}
              Sugerir con IA
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={saving || !editedStates.length}
            >
              {saving ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4 mr-2" />
              )}
              Guardar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {proposal?.reasoning && (
          <div className="mb-4 p-3 bg-indigo-50 border border-indigo-100 rounded-lg">
            <div className="flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-indigo-900">Razonamiento de IA</div>
                <div className="text-xs text-indigo-700 mt-1">{proposal.reasoning}</div>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-3 font-medium text-gray-600">Estado</th>
                <th className="text-left py-2 px-3 font-medium text-gray-600">SLA (horas)</th>
                <th className="text-left py-2 px-3 font-medium text-gray-600">Límite WIP</th>
              </tr>
            </thead>
            <tbody>
              {editedStates.map(state => (
                <tr key={state.id} className="border-b last:border-0">
                  <td className="py-2 px-3">
                    <span className="font-medium">{state.name}</span>
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      value={state.targetTimeHours || ''}
                      onChange={(e) => updateState(state.id, 'targetTimeHours', parseInt(e.target.value) || null)}
                      placeholder="-"
                      className="w-20 px-2 py-1 border rounded text-sm"
                    />
                  </td>
                  <td className="py-2 px-3">
                    <input
                      type="number"
                      value={state.wipLimit || ''}
                      onChange={(e) => updateState(state.id, 'wipLimit', parseInt(e.target.value) || null)}
                      placeholder="-"
                      className="w-20 px-2 py-1 border rounded text-sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {proposal?.expectedImprovement && (
          <div className="mt-4 pt-4 border-t">
            <div className="text-sm font-medium text-gray-700 mb-2">Mejora esperada</div>
            <div className="flex gap-4">
              {proposal.expectedImprovement.cycleTimeReduction && (
                <div className="flex items-center gap-1 text-green-600">
                  <TrendingDown className="h-4 w-4" />
                  <span className="text-sm">
                    -{(proposal.expectedImprovement.cycleTimeReduction * 100).toFixed(0)}% Cycle Time
                  </span>
                </div>
              )}
              {proposal.expectedImprovement.throughputIncrease && (
                <div className="flex items-center gap-1 text-green-600">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-sm">
                    +{(proposal.expectedImprovement.throughputIncrease * 100).toFixed(0)}% Throughput
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============ MAIN PAGE ============
export default function WorkflowAnalysisPage() {
  const { sites, selectedSite, loading: sitesLoading } = useJiraSites()
  const [projects, setProjects] = useState([])

  // Debug
  console.log('[WorkflowPage] sites:', sites?.length, 'selectedSite:', selectedSite?.name, 'loading:', sitesLoading)
  const [selectedProject, setSelectedProject] = useState(null)
  const [sprints, setSprints] = useState([])
  const [selectedSprint, setSelectedSprint] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')

  // Fetch projects cuando cambia el sitio
  useEffect(() => {
    if (selectedSite) {
      // Resetear selección al cambiar de sitio
      setSelectedProject(null)
      setSelectedSprint(null)
      loadProjects()
    }
  }, [selectedSite?.id]) // Usar .id para detectar cambio de sitio

  async function loadProjects() {
    try {
      const response = await jiraService.getProjects()
      const projectList = response.projects || []
      setProjects(projectList)
      // Auto-seleccionar el primer proyecto
      if (projectList.length > 0) {
        setSelectedProject(projectList[0])
      }
    } catch (error) {
      console.error('Error loading projects:', error)
    }
  }

  // Workflow Analysis
  const analysis = useWorkflowAnalysis(
    selectedProject?.key,
    selectedSprint,
    { includeSuggestions: true }
  )

  // Optimal Flow
  const optimal = useOptimalFlow(selectedProject?.key)

  // Compare when optimal flow exists
  useEffect(() => {
    if (optimal.hasOptimalFlow && selectedProject?.key && !optimal.comparing) {
      optimal.compare()
    }
  }, [optimal.hasOptimalFlow, selectedProject?.key])

  // Transform nodes/edges for WorkflowFlowGraph
  const workflowSprints = analysis.workflow ? [{
    id: selectedSprint || 'current',
    name: 'Análisis Actual',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    isCurrent: true,
    workflow: {
      nodes: analysis.nodes,
      edges: analysis.edges,
      metrics: analysis.metrics || {}
    }
  }] : []

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-white flex-shrink-0">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <BarChart3 className="h-6 w-6 text-indigo-600" />
              <div>
                <h1 className="text-lg font-semibold">Workflow Analysis</h1>
                <p className="text-sm text-gray-500">
                  Analiza y optimiza el flujo de trabajo de tu equipo
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Jira Site Selector */}
              <JiraSiteSelector />

              {/* Project Selector */}
              <Select
                value={selectedProject?.key || ''}
                onValueChange={(value) => {
                  const project = projects.find(p => p.key === value)
                  setSelectedProject(project)
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Seleccionar proyecto" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map(p => (
                    <SelectItem key={p.key} value={p.key}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Refresh */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => analysis.refetch()}
                disabled={analysis.loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${analysis.loading ? 'animate-spin' : ''}`} />
                Actualizar
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="container mx-auto px-6 py-6 space-y-6">

          {/* Deviations Alert */}
          {optimal.comparison && !optimal.isOnTrack && (
            <DeviationsAlert
              deviations={optimal.deviations}
              summary={optimal.comparison.summary}
            />
          )}

          {/* Metrics Overview */}
          <MetricsOverview
            metrics={analysis.metrics}
            comparison={optimal.comparison}
            loading={analysis.loading}
          />

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-transparent border-b border-border w-full justify-start rounded-none p-0">
              <TabsTrigger
                value="overview"
                className="data-[state=active]:border-b-2 data-[state=active]:border-indigo-600 rounded-none"
              >
                Grafo de Workflow
              </TabsTrigger>
              <TabsTrigger
                value="bottlenecks"
                className="data-[state=active]:border-b-2 data-[state=active]:border-indigo-600 rounded-none"
              >
                Bottlenecks
                {analysis.hasCriticalBottlenecks && (
                  <Badge className="ml-2 bg-red-100 text-red-800 text-xs">
                    {analysis.criticalBottlenecks.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="suggestions"
                className="data-[state=active]:border-b-2 data-[state=active]:border-indigo-600 rounded-none"
              >
                <Sparkles className="h-4 w-4 mr-1" />
                Sugerencias IA
              </TabsTrigger>
              <TabsTrigger
                value="optimal"
                className="data-[state=active]:border-b-2 data-[state=active]:border-indigo-600 rounded-none"
              >
                <Settings className="h-4 w-4 mr-1" />
                Flujo Óptimo
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab - Workflow Graph */}
            <TabsContent value="overview" className="mt-6">
              {analysis.loading ? (
                <Card>
                  <CardContent className="py-12">
                    <div className="flex flex-col items-center justify-center">
                      <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mb-4" />
                      <p className="text-sm text-gray-500">Analizando workflow...</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Esto puede tomar unos segundos
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : analysis.error ? (
                <Card className="border-red-200">
                  <CardContent className="py-8">
                    <div className="flex flex-col items-center justify-center text-center">
                      <XCircle className="h-8 w-8 text-red-500 mb-4" />
                      <p className="text-sm text-red-600">{analysis.error}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => analysis.refetch()}
                      >
                        Reintentar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : analysis.hasData ? (
                <div className="space-y-6">
                  <WorkflowFlowGraph
                    sprints={workflowSprints}
                    currentSprintId={selectedSprint || 'current'}
                    onSprintChange={() => {}}
                    onNodeClick={(node) => console.log('Node clicked:', node)}
                  />

                  {/* Timeline Chart */}
                  <TimelineVariabilityChart
                    data={analysis.data?.timeline}
                    isLoading={analysis.loading}
                  />
                </div>
              ) : (
                <Card>
                  <CardContent className="py-12">
                    <div className="flex flex-col items-center justify-center text-center">
                      <BarChart3 className="h-12 w-12 text-gray-300 mb-4" />
                      <p className="text-gray-500">Selecciona un proyecto para ver el análisis</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Bottlenecks Tab */}
            <TabsContent value="bottlenecks" className="mt-6">
              <BottleneckHighlights
                bottlenecks={analysis.bottlenecks}
                isLoading={analysis.loading}
              />
            </TabsContent>

            {/* Suggestions Tab */}
            <TabsContent value="suggestions" className="mt-6">
              <SuggestionsPanel
                suggestions={analysis.suggestions}
                isLoading={analysis.loading}
                onApplySuggestion={(suggestion) => {
                  console.log('Apply suggestion:', suggestion)
                }}
              />
            </TabsContent>

            {/* Optimal Flow Tab */}
            <TabsContent value="optimal" className="mt-6">
              <OptimalFlowEditor
                nodes={analysis.nodes}
                optimalFlow={optimal.optimalFlow}
                proposal={optimal.proposal}
                onSave={optimal.save}
                onSuggest={optimal.suggest}
                saving={optimal.saving}
                suggesting={optimal.suggesting}
              />
            </TabsContent>
          </Tabs>

          {/* Analysis Meta */}
          {analysis.meta && (
            <div className="text-xs text-gray-400 text-center">
              {analysis.issuesAnalyzed} issues analizados
              {analysis.analyzedAt && ` · Última actualización: ${new Date(analysis.analyzedAt).toLocaleString()}`}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

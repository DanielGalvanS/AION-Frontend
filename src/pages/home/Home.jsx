import { useEffect, useMemo, useState } from "react"
import { CreateTaskModal } from "@/components/quick-actions/CreateTaskModal"
import { MyIssuesWidget } from "@/components/quick-actions/MyIssuesWidget"
import { useJiraSites } from "@/lib/JiraSitesContext"
import { jiraService } from "@/services/jiraService"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts"
import { api } from "@/lib/apiClient"
import { prettyMetricName, METRIC_GROUPS, METRIC_GROUP_LABELS, getMetricsForGroup } from "@/lib/metrics"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Search,
  TrendingUp,
  TrendingDown,
  Activity,
  Server,
  Users,
  AlertCircle,
  RefreshCw,
  Download,
  Filter,
  BarChart3,
  Plus,
  FileText,
  Bell,
  Settings,
  CheckCircle2,
  GitPullRequest,
  Code,
  Zap,
  ExternalLink,
  User,
  Target,
  MessageSquare,
  Link2,
  Copy,
  Bug,
  BookOpen,
  Sparkles
} from "lucide-react"

// Workflow Analysis Components
import { WorkflowFlowGraph } from "@/components/workflow-analysis/WorkflowFlowGraph"
import { SuggestionsPanel } from "@/components/workflow-analysis/SuggestionsPanel"
import { useWorkflowAnalysis } from "@/hooks/useWorkflowAnalysis"

// Reports Components
import { ReportBuilder } from "@/components/reports/ReportBuilder"

export const Home = () => {
  // Jira context
  const { selectedSite } = useJiraSites()

  // Estado para dashboard
  const [dashboard, setDashboard] = useState(null)
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false)
  const [dashboardError, setDashboardError] = useState(null)
  const [selectedMeasure, setSelectedMeasure] = useState('count')
  const [selectedMetrics, setSelectedMetrics] = useState([])
  const [selectedGroup, setSelectedGroup] = useState('')
  const [activeTab, setActiveTab] = useState('overview')

  // Estado para Jira projects
  const [jiraProjects, setJiraProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState(null)

  // Estado para Quick Actions
  const [createTaskModal, setCreateTaskModal] = useState({
    open: false,
    defaultTab: 'aion',
    defaultIssueType: 'Task',
    defaultPriority: 'Medium'
  })

  // Workflow Analysis - con datos reales de Jira
  const {
    workflow,
    nodes,
    edges,
    metrics,
    suggestions,
    loading: isLoadingWorkflow,
    error: workflowError,
    refetch: refetchWorkflow
  } = useWorkflowAnalysis(selectedProject?.key)

  // Convertir datos del backend al formato que WorkflowFlowGraph espera
  const workflowSprints = useMemo(() => {
    if (!workflow) return []

    return [{
      id: 'current',
      name: 'Análisis Actual',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      isCurrent: true,
      workflow: {
        nodes: nodes,
        edges: edges,
        metrics: metrics || {}
      }
    }]
  }, [workflow, nodes, edges, metrics])

  const [currentSprintId, setCurrentSprintId] = useState('current')

  const handleSprintChange = (sprintId) => {
    setCurrentSprintId(sprintId)
  }

  // Reports - con datos mock
  const [isGeneratingReport, setIsGeneratingReport] = useState(false)
  const [currentReport, setCurrentReport] = useState({
    title: 'Reporte de Sprint',
    description: 'Análisis del rendimiento del equipo en el último sprint',
    period: 'last_sprint',
    sections: []
  })

  // Mock: Generar reporte con IA
  const handleGenerateWithAI = async (prompt) => {
    setIsGeneratingReport(true)

    // Simular delay de IA
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Generar secciones basadas en el prompt
    const mockSections = generateMockSections(prompt)

    setCurrentReport(prev => ({
      ...prev,
      title: extractTitleFromPrompt(prompt),
      sections: [...prev.sections, ...mockSections]
    }))

    setIsGeneratingReport(false)
  }

  // Mock: Exportar reporte
  const handleExportReport = (format) => {
    alert(`Exportando reporte en formato ${format.toUpperCase()}...\n\nEn producción, esto descargaría el archivo.`)
  }

  // Mock: Vista previa
  const handlePreviewReport = () => {
    alert('Vista previa del reporte:\n\n' +
      `Título: ${currentReport.title}\n` +
      `Secciones: ${currentReport.sections.length}\n` +
      `Período: ${currentReport.period}`)
  }

  const openCreateTaskModal = (options = {}) => {
    setCreateTaskModal({
      open: true,
      defaultTab: options.defaultTab || 'aion',
      defaultIssueType: options.defaultIssueType || 'Task',
      defaultPriority: options.defaultPriority || 'Medium'
    })
  }

  const closeCreateTaskModal = () => {
    setCreateTaskModal(prev => ({ ...prev, open: false }))
  }

  // Cargar proyectos de Jira cuando hay sitio seleccionado
  useEffect(() => {
    if (selectedSite) {
      loadJiraProjects()
    }
  }, [selectedSite])

  async function loadJiraProjects() {
    try {
      const response = await jiraService.getProjects()
      const projects = response.projects || []
      setJiraProjects(projects)
      if (projects.length > 0 && !selectedProject) {
        setSelectedProject(projects[0])
      }
    } catch (error) {
      console.error('Error loading Jira projects:', error)
    }
  }

  // Rango por defecto
  const defaultTo = useMemo(() => new Date().toISOString(), [])
  const defaultFrom = useMemo(() => '2023-01-01', [])

  const [queryParams, setQueryParams] = useState({
    from: defaultFrom,
    to: defaultTo,
    interval: 'day',
    metrics: undefined,
  })

  // Sincronizar query param metrics
  useEffect(() => {
    setQueryParams(prev => ({ ...prev, metrics: selectedMetrics.length ? selectedMetrics.join(',') : undefined }))
  }, [selectedMetrics])

  // Fetch dashboard
  useEffect(() => {
    let active = true
    setIsLoadingDashboard(true)
    setDashboardError(null)

    api.get('/api/dashboard', {
      params: {
        from: queryParams.from,
        to: queryParams.to,
        interval: queryParams.interval,
        ...(queryParams.metrics ? { metrics: queryParams.metrics } : {}),
      }
    })
      .then(({ data }) => {
        if (!active) return
        setDashboard(data)
      })
      .catch((err) => {
        if (!active) return
        setDashboardError(err?.message || 'Error al cargar el dashboard')
      })
      .finally(() => {
        if (!active) return
        setIsLoadingDashboard(false)
      })

    return () => { active = false }
  }, [queryParams.from, queryParams.to, queryParams.interval, queryParams.metrics])

  // Preparar datos para LineChart
  const lineChartData = useMemo(() => {
    const series = dashboard?.series ?? []
    if (!series.length) return { data: [], metricKeys: [] }

    const labels = [...new Set(series.map(s => new Date(s.bucket).toISOString().slice(0, 19).replace('T', ' ')))].sort()

    const byMetric = series.reduce((acc, s) => {
      ; (acc[s.metric_name] ||= []).push(s)
      return acc
    }, {})

    const metricToMap = Object.fromEntries(
      Object.entries(byMetric).map(([metric, items]) => [
        metric,
        new Map(items.map(i => [new Date(i.bucket).toISOString().slice(0, 19).replace('T', ' '), i]))
      ])
    )

    const rows = labels.map(label => {
      const row = { bucketLabel: label }
      for (const metric of Object.keys(byMetric)) {
        const point = metricToMap[metric].get(label)
        const val = point ? point[selectedMeasure] : undefined
        row[metric] = (val ?? (selectedMeasure === 'count' ? 0 : null))
      }
      return row
    })

    return { data: rows, metricKeys: Object.keys(byMetric) }
  }, [dashboard, selectedMeasure])

  const palette = [
    '#635BFF', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4',
    '#a855f7', '#f43f5e', '#84cc16', '#eab308', '#3b82f6'
  ]

  // Calcular cambios para métricas
  const totalLogsChange = dashboard?.totals?.totalLogs ? "+12.5%" : "0%"
  const anomaliesChange = dashboard?.totals?.totalAnomalies ? "-23.4%" : "0%"

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header - Fixed */}
      <header className="border-b border-border bg-white flex-shrink-0">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-lg font-semibold">Dashboard</h1>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search metrics..."
                  className="bg-transparent border-none outline-none text-sm w-64"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="container mx-auto px-6 py-6">
        {/* Stats Pills */}
        <div className="flex items-center gap-4 text-sm mb-6">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-500" />
            <span className="font-medium">{dashboard?.totals?.totalLogs ?? 0}</span>
            <span className="text-gray-500">Total Logs</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <span className="font-medium">{dashboard?.totals?.totalAnomalies ?? 0}</span>
            <span className="text-gray-500">Anomalías</span>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-transparent border-b border-border w-full justify-start rounded-none p-0">
            <TabsTrigger
              value="overview"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none"
            >
              Resumen
            </TabsTrigger>
            <TabsTrigger
              value="reports"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none"
            >
              <FileText className="w-4 h-4 mr-1.5" />
              Reportes
            </TabsTrigger>
            <TabsTrigger
              value="analysis"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none"
            >
              <Sparkles className="w-4 h-4 mr-1.5" />
              Workflow Analysis
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* KPI Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card className="border-gray-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Logs</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoadingDashboard ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{dashboard?.totals?.totalLogs ?? '-'}</div>
                      <div className="flex items-center gap-1 mt-1">
                        <TrendingUp className="h-3 w-3 text-emerald-500" />
                        <p className="text-xs text-muted-foreground">
                          <span className="text-emerald-600">{totalLogsChange}</span> del periodo pasado
                        </p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-gray-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Anomalías</CardTitle>
                  <AlertCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoadingDashboard ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{dashboard?.totals?.totalAnomalies ?? '-'}</div>
                      <div className="flex items-center gap-1 mt-1">
                        <TrendingDown className="h-3 w-3 text-emerald-500" />
                        <p className="text-xs text-muted-foreground">
                          <span className="text-emerald-600">{anomaliesChange}</span> vs Ayer
                        </p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-gray-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Servidores Activos</CardTitle>
                  <Server className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoadingDashboard ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{dashboard?.top?.servers?.length ?? 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Monitoreo {dashboard?.top?.servers?.length ?? 0} servidores
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-gray-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoadingDashboard ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{dashboard?.top?.clients?.length ?? 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Clientes conectados
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions & My Issues */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Quick Actions Widget - Simplified */}
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Zap className="w-4 h-4 text-blue-600" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                    onClick={() => openCreateTaskModal()}
                  >
                    <Plus className="w-4 h-4 mr-2 text-green-600" />
                    Create Task
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                    onClick={() => openCreateTaskModal({ defaultTab: 'jira', defaultIssueType: 'Bug', defaultPriority: 'High' })}
                  >
                    <Bug className="w-4 h-4 mr-2 text-red-600" />
                    Report Bug
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                    onClick={() => openCreateTaskModal({ defaultTab: 'jira', defaultIssueType: 'Story' })}
                  >
                    <BookOpen className="w-4 h-4 mr-2 text-purple-600" />
                    Create Story
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                    onClick={() => window.location.href = '/my-tasks'}
                  >
                    <User className="w-4 h-4 mr-2 text-blue-600" />
                    View All Tasks
                  </Button>
                </CardContent>
              </Card>

              {/* My Issues Widget */}
              <MyIssuesWidget projectKey={selectedProject?.key} maxItems={5} />
            </div>

            {/* Recent Activity */}
            <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Activity Item 1 */}
                    <div className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                        <AlertCircle className="w-4 h-4 text-red-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">Critical log detected</p>
                        <p className="text-xs text-gray-500 mt-0.5">api-server-03 • Memory usage exceeded 90%</p>
                        <p className="text-xs text-gray-400 mt-1">2 minutes ago</p>
                      </div>
                    </div>

                    {/* Activity Item 2 */}
                    <div className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">Task completed</p>
                        <p className="text-xs text-gray-500 mt-0.5">María García completed "Update API documentation"</p>
                        <p className="text-xs text-gray-400 mt-1">15 minutes ago</p>
                      </div>
                    </div>

                    {/* Activity Item 3 */}
                    <div className="flex items-start gap-3 pb-3 border-b border-gray-100 last:border-0">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                        <Server className="w-4 h-4 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">Server deployed</p>
                        <p className="text-xs text-gray-500 mt-0.5">db-server-02 • Successfully deployed to production</p>
                        <p className="text-xs text-gray-400 mt-1">1 hour ago</p>
                      </div>
                    </div>

                    {/* Activity Item 4 */}
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                        <Users className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">New team member</p>
                        <p className="text-xs text-gray-500 mt-0.5">Carlos Pérez joined the DevOps team</p>
                        <p className="text-xs text-gray-400 mt-1">3 hours ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

            {/* Time Series Chart */}
            <Card className="border-gray-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Metrics Over Time</CardTitle>
                    <CardDescription>Track your metrics performance</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      className="text-sm border border-gray-200 rounded-md px-3 py-1.5 outline-none focus:border-blue-500"
                      value={queryParams.interval}
                      onChange={(e) => setQueryParams(prev => ({ ...prev, interval: e.target.value }))}
                    >
                      <option value="day">Daily</option>
                      <option value="hour">Hourly</option>
                    </select>
                    <select
                      className="text-sm border border-gray-200 rounded-md px-3 py-1.5 outline-none focus:border-blue-500"
                      value={selectedMeasure}
                      onChange={(e) => setSelectedMeasure(e.target.value)}
                    >
                      <option value="count">Count</option>
                      <option value="avg_value">Average</option>
                    </select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingDashboard ? (
                  <Skeleton className="h-64 w-full" />
                ) : (
                  <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={lineChartData.data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis
                          dataKey="bucketLabel"
                          stroke="#9ca3af"
                          tick={{ fill: '#6b7280', fontSize: 12 }}
                        />
                        <YAxis stroke="#9ca3af" tick={{ fill: '#6b7280', fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                          }}
                        />
                        {lineChartData.metricKeys.map((key, idx) => (
                          <Line
                            key={key}
                            name={prettyMetricName(key)}
                            type="monotone"
                            dataKey={key}
                            stroke={palette[idx % palette.length]}
                            dot={false}
                            strokeWidth={2}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Top Lists */}
            <div className="grid gap-6 md:grid-cols-3">
              {/* Top Servers */}
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Top Servers</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingDashboard ? (
                    <div className="space-y-2">
                      {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
                    </div>
                  ) : dashboard?.top?.servers?.length ? (
                    <div className="space-y-2">
                      {dashboard.top.servers.slice(0, 5).map((s, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="text-gray-700">{s.server_name}</span>
                          <Badge variant="outline" className="text-xs">{s.count}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No data</p>
                  )}
                </CardContent>
              </Card>

              {/* Top Clients */}
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Top Clients</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingDashboard ? (
                    <div className="space-y-2">
                      {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
                    </div>
                  ) : dashboard?.top?.clients?.length ? (
                    <div className="space-y-2">
                      {dashboard.top.clients.slice(0, 5).map((c, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="text-gray-700">{c.client_name}</span>
                          <Badge variant="outline" className="text-xs">{c.count}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No data</p>
                  )}
                </CardContent>
              </Card>

              {/* Status Distribution */}
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium">Status Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingDashboard ? (
                    <div className="space-y-2">
                      {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
                    </div>
                  ) : dashboard?.totals?.statuses?.length ? (
                    <div className="space-y-2">
                      {dashboard.totals.statuses.map((s, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="text-gray-700">{String(s.status)}</span>
                          <Badge variant="outline" className="text-xs">{s.count}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No data</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <ReportBuilder
              report={currentReport}
              onUpdate={setCurrentReport}
              onGenerateWithAI={handleGenerateWithAI}
              onPreview={handlePreviewReport}
              onExport={handleExportReport}
              isGenerating={isGeneratingReport}
            />
          </TabsContent>

          {/* Analysis Tab - Workflow Analysis */}
          <TabsContent value="analysis" className="space-y-6">
            {/* Header con selector de proyecto */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-500" />
                  Workflow Analysis
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Análisis del flujo de trabajo y detección de cuellos de botella con IA
                </p>
              </div>
              <div className="flex items-center gap-3">
                {jiraProjects.length > 0 && (
                  <select
                    className="text-sm border border-gray-200 rounded-md px-3 py-1.5 outline-none focus:border-indigo-500"
                    value={selectedProject?.key || ''}
                    onChange={(e) => {
                      const project = jiraProjects.find(p => p.key === e.target.value)
                      setSelectedProject(project)
                    }}
                  >
                    {jiraProjects.map(p => (
                      <option key={p.key} value={p.key}>{p.name}</option>
                    ))}
                  </select>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetchWorkflow()}
                  disabled={isLoadingWorkflow}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingWorkflow ? 'animate-spin' : ''}`} />
                  Actualizar
                </Button>
              </div>
            </div>

            {/* Workflow Graph */}
            {isLoadingWorkflow ? (
              <Card className="border-gray-200">
                <CardContent className="py-12">
                  <div className="flex flex-col items-center justify-center">
                    <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
                    <p className="text-sm text-gray-500">Analizando workflow...</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <WorkflowFlowGraph
                sprints={workflowSprints}
                currentSprintId={currentSprintId}
                onSprintChange={handleSprintChange}
                onNodeClick={(node) => {
                  console.log('Node clicked:', node)
                }}
              />
            )}

            {/* Suggestions Panel */}
            <SuggestionsPanel
              suggestions={suggestions}
              isLoading={isLoadingWorkflow}
              onApplySuggestion={(suggestion) => {
                console.log('Apply suggestion:', suggestion)
              }}
            />
          </TabsContent>
        </Tabs>
        </div>
      </div>

      {/* Quick Actions Modals */}
      <CreateTaskModal
        open={createTaskModal.open}
        onOpenChange={(open) => open ? null : closeCreateTaskModal()}
        onTaskCreated={() => {
          // Refresh dashboard or show success message
          console.log('Task created successfully!');
        }}
        defaultTab={createTaskModal.defaultTab}
        defaultIssueType={createTaskModal.defaultIssueType}
        defaultPriority={createTaskModal.defaultPriority}
      />
    </div>
  )
}

// ============ MOCK HELPERS ============

/**
 * Extrae un título del prompt del usuario
 */
function extractTitleFromPrompt(prompt) {
  const lower = prompt.toLowerCase()
  if (lower.includes('sprint')) return 'Reporte de Sprint'
  if (lower.includes('bug')) return 'Análisis de Bugs'
  if (lower.includes('productividad') || lower.includes('productivity')) return 'Reporte de Productividad'
  if (lower.includes('equipo') || lower.includes('team')) return 'Rendimiento del Equipo'
  if (lower.includes('métrica') || lower.includes('metric')) return 'Métricas del Proyecto'
  return 'Reporte Generado con IA'
}

/**
 * Genera secciones mock basadas en el prompt
 */
function generateMockSections(prompt) {
  const lower = prompt.toLowerCase()
  const sections = []
  const timestamp = Date.now()

  // Siempre agregar un resumen ejecutivo
  sections.push({
    id: `section-${timestamp}-1`,
    type: 'text',
    title: 'Resumen Ejecutivo',
    content: `Este reporte fue generado automáticamente basado en tu solicitud: "${prompt}"\n\n` +
      'Durante el período analizado, el equipo completó 47 tareas con un tiempo promedio de resolución de 2.3 días. ' +
      'Se identificaron 3 cuellos de botella principales en el proceso de Code Review. ' +
      'La velocidad del sprint fue de 34 puntos, un 12% más que el sprint anterior.',
    config: {}
  })

  // Si menciona métricas o KPIs
  if (lower.includes('métrica') || lower.includes('kpi') || lower.includes('resumen')) {
    sections.push({
      id: `section-${timestamp}-2`,
      type: 'kpi',
      title: 'Métricas Clave',
      content: '',
      config: {
        kpis: [
          { label: 'Tareas Completadas', value: '47', change: '+15%' },
          { label: 'Tiempo Promedio', value: '2.3d', change: '-8%' },
          { label: 'Velocidad Sprint', value: '34 pts', change: '+12%' },
          { label: 'Bugs Resueltos', value: '12', change: '+5%' }
        ]
      }
    })
  }

  // Si menciona bugs
  if (lower.includes('bug')) {
    sections.push({
      id: `section-${timestamp}-3`,
      type: 'chart_pie',
      title: 'Distribución de Bugs por Prioridad',
      content: '',
      config: {
        dataSource: 'bugs_by_priority',
        data: [
          { name: 'Critical', value: 3, color: '#ef4444' },
          { name: 'High', value: 8, color: '#f97316' },
          { name: 'Medium', value: 15, color: '#eab308' },
          { name: 'Low', value: 7, color: '#22c55e' }
        ]
      }
    })
  }

  // Si menciona sprint o progreso
  if (lower.includes('sprint') || lower.includes('progreso') || lower.includes('progress')) {
    sections.push({
      id: `section-${timestamp}-4`,
      type: 'chart_line',
      title: 'Burndown del Sprint',
      content: '',
      config: {
        dataSource: 'sprint_burndown',
        data: [
          { day: 'Día 1', ideal: 34, actual: 34 },
          { day: 'Día 2', ideal: 30, actual: 32 },
          { day: 'Día 3', ideal: 26, actual: 28 },
          { day: 'Día 4', ideal: 22, actual: 25 },
          { day: 'Día 5', ideal: 18, actual: 20 },
          { day: 'Día 6', ideal: 14, actual: 16 },
          { day: 'Día 7', ideal: 10, actual: 12 },
          { day: 'Día 8', ideal: 6, actual: 8 },
          { day: 'Día 9', ideal: 2, actual: 4 },
          { day: 'Día 10', ideal: 0, actual: 0 }
        ]
      }
    })
  }

  // Si menciona equipo o usuarios
  if (lower.includes('equipo') || lower.includes('team') || lower.includes('usuario')) {
    sections.push({
      id: `section-${timestamp}-5`,
      type: 'table',
      title: 'Rendimiento por Miembro',
      content: '',
      config: {
        dataSource: 'team_performance',
        columns: ['Miembro', 'Tareas', 'Puntos', 'Tiempo Prom.'],
        data: [
          ['María García', '12', '15 pts', '1.8d'],
          ['Carlos López', '10', '12 pts', '2.1d'],
          ['Ana Martínez', '9', '11 pts', '2.4d'],
          ['Juan Pérez', '8', '10 pts', '2.5d'],
          ['Laura Sánchez', '8', '9 pts', '2.2d']
        ]
      }
    })
  }

  // Si menciona estados o workflow
  if (lower.includes('estado') || lower.includes('workflow') || lower.includes('status')) {
    sections.push({
      id: `section-${timestamp}-6`,
      type: 'chart_bar',
      title: 'Tareas por Estado',
      content: '',
      config: {
        dataSource: 'issues_by_status',
        data: [
          { status: 'Backlog', count: 23 },
          { status: 'To Do', count: 12 },
          { status: 'In Progress', count: 8 },
          { status: 'Code Review', count: 5 },
          { status: 'Done', count: 47 }
        ]
      }
    })
  }

  // Siempre agregar conclusiones
  sections.push({
    id: `section-${timestamp}-7`,
    type: 'text',
    title: 'Conclusiones y Recomendaciones',
    content: '**Puntos positivos:**\n' +
      '• La velocidad del sprint aumentó un 12%\n' +
      '• El tiempo de resolución de bugs mejoró significativamente\n\n' +
      '**Áreas de mejora:**\n' +
      '• El proceso de Code Review sigue siendo un cuello de botella\n' +
      '• Se recomienda implementar pair programming para tareas complejas\n\n' +
      '**Próximos pasos:**\n' +
      '1. Revisar la asignación de reviewers\n' +
      '2. Establecer SLAs para code review\n' +
      '3. Considerar automatización de tests',
    config: {}
  })

  return sections
}

export default Home

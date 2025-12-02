import { useEffect, useMemo, useState } from "react"
import { useNavigate } from 'react-router-dom'
import { CreateTaskModal } from "@/components/quick-actions/CreateTaskModal"
import { MyIssuesWidget } from "@/components/quick-actions/MyIssuesWidget"
import { useJiraSites } from "@/lib/JiraSitesContext"
import { jiraService } from "@/services/jiraService"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts"
import { api } from "@/lib/apiClient"
import { prettyMetricName, METRIC_GROUPS, METRIC_GROUP_LABELS, getMetricsForGroup, getMetricGroup } from "@/lib/metrics"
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

import { PieChart, Pie, Sector, Label as RechartsLabel } from "recharts"

// Paleta de colores definida fuera de los componentes para evitar re-renders
const PALETTE = [
  "#ef4444", // Critical
  "#f97316", // Important
  "#3b82f6", // Medium
  "#22c55e", // Operational
  "#a855f7",
  "#f43f5e",
  "#84cc16",
  "#eab308",
  "#06b6d4",
  "#6366f1",
]

export function CriticalityRecords({
  loadingMetricsAgg,
  metricsAggError,
  severityFromMetrics,
  severityData,
}) {

  const [activeSeverity, setActiveSeverity] = useState(
    severityData[0]?.severity ?? "",
  )

  useEffect(() => {
    if (
      severityData.length > 0 &&
      ! severityData.some((item) => item.severity === activeSeverity)
    ) {
      setActiveSeverity(severityData[0].severity)
    }
  }, [severityData, activeSeverity])

  const activeIndex = useMemo(
    () => severityData. findIndex((item) => item. severity === activeSeverity),
    [activeSeverity, severityData],
  )

  const total = severityFromMetrics.total

  if (loadingMetricsAgg) {
    return (
      <Card className="border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            Registros por criticidad
          </CardTitle>
          <CardDescription className="text-xs">
            Reparto de registros entre Críticos, Importantes, Medias y Operativas
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-2 pb-3 px-3">
          <div className="space-y-1.5">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (metricsAggError) {
    return (
      <Card className="border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            Registros por criticidad
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-red-500">{metricsAggError}</p>
        </CardContent>
      </Card>
    )
  }

  if (!total || !severityData.length) {
    return (
      <Card className="border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            Registros por criticidad
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-gray-500">No hay datos para mostrar</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-gray-200">
      <CardHeader className="pb-3 flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            Registros por criticidad
          </CardTitle>
          <CardDescription className="text-xs">
            Reparto de registros entre Críticos, Importantes, Medias y Operativas
          </CardDescription>
        </div>

        {/* Pills para seleccionar el segmento activo */}
        <div className="ml-auto flex gap-1 flex-wrap justify-end">
          {severityData. map((item) => (
            <button
              key={item.severity}
              type="button"
              onClick={() => setActiveSeverity(item.severity)}
              style={{
                borderColor: item.fill,
                backgroundColor: activeSeverity === item.severity ?  item.fill : "white",
                color: activeSeverity === item.severity ?  "white" : item.fill,
              }}
              className="px-2 py-1 rounded-full text-[10px] border-2 font-medium transition-colors"
            >
              {item.severity}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="pt-4 pb-6 px-6">
        <div className="w-full flex items-center justify-center">
          <PieChart width={380} height={260}>
            <Tooltip
              formatter={(value, name) => {
                const v = Number(value || 0)
                const pct = total ? ((v / total) * 100).toFixed(1) : "0.0"
                return [`${v} (${pct}%)`, name]
              }}
            />
            <Pie
              data={severityData}
              dataKey="count"
              nameKey="severity"
              innerRadius={70}
              outerRadius={95}
              strokeWidth={5}
              activeIndex={activeIndex}
              activeShape={(props) => {
                const outerRadius = props.outerRadius || 0
                return (
                  <g>
                    <Sector {...props} outerRadius={outerRadius + 8} />
                    <Sector
                      {...props}
                      outerRadius={outerRadius + 18}
                      innerRadius={outerRadius + 10}
                    />
                  </g>
                )
              }}
            >
              <RechartsLabel
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    const active = severityData[activeIndex]
                    if (!active) return null
                    const pct = total
                      ? ((active.count / total) * 100).toFixed(1)
                      : "0.0"

                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-2xl font-bold"
                        >
                          {active.count.toLocaleString()}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 18}
                          className="fill-muted-foreground text-[11px]"
                        >
                          {active.severity} • {pct}%
                        </tspan>
                      </text>
                    )
                  }
                  return null
                }}
              />
            </Pie>
          </PieChart>
        </div>
      </CardContent>
    </Card>
  )
}

export const Home = () => {
  const navigate = useNavigate()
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
  const [chartMode, setChartMode] = useState('stacked')
  const [focusedMetric, setFocusedMetric] = useState(null)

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

  // Workflow Analysis - con datos reales de Jira (from HEAD/S4/JiraAI)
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

  // Distribución por métrica (from DEV)
  const [metricDistribution, setMetricDistribution] = useState({
    loading: false,
    error: null,
    list: [],
    total: 0,
  })

  // Logs para últimos eventos críticos (from DEV)
  const [logsSummary, setLogsSummary] = useState({
    loading: false,
    error: null,
    logs: [],
  })

  const heatColors = (value) => {
    if (value === 0) return "#e5e7eb"
    if (value >= 90) return "#ef4444"
    if (value >= 30) return "#f97316"
    return "#facc15"
  }

  const cellSize = 16
  const cellGap = 3

  const [hoverInfo, setHoverInfo] = useState(null)

  // Helpers reports (mock)
  const handleGenerateWithAI = async (prompt) => {
    setIsGeneratingReport(true)

    // Simular delay de IA
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Generar secciones basadas en el prompt
    const mockSections = generateMockSections(prompt)

    setCurrentReport(prev => ({
      ...prev,
      title: extractTitleFromPrompt(prompt),
      sections: [...prev.sections, ...mockSections],
    }))

    setIsGeneratingReport(false)
  }

  // Mock: Exportar reporte
  const handleExportReport = (format) => {
    alert(
      `Exportando reporte en formato ${format.toUpperCase()}...\n\nEn producción, esto descargaría el archivo.`,
    )
  }

  // Mock: Vista previa
  const handlePreviewReport = () => {
    alert(
      "Vista previa del reporte:\n\n" +
        `Título: ${currentReport.title}\n` +
        `Secciones: ${currentReport.sections.length}\n` +
        `Período: ${currentReport.period}`,
    )
  }

  const openCreateTaskModal = (options = {}) => {
    setCreateTaskModal({
      open: true,
      defaultTab: options.defaultTab || "aion",
      defaultIssueType: options.defaultIssueType || "Task",
      defaultPriority: options.defaultPriority || "Medium",
    })
  }

  const closeCreateTaskModal = () => {
    setCreateTaskModal(prev => ({ ...prev, open: false }))
  }

  // Estado para estadísticas de anomalías
  const [anomalyStats, setAnomalyStats] = useState({
    loading: false,
    error: null,
    series: [],
    total: 0,
  })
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
    setQueryParams((prev) => ({
      ...prev,
      metrics: selectedMetrics.length ? selectedMetrics.join(",") : undefined,
    }))
  }, [selectedMetrics])

  // Fetch dashboard
  useEffect(() => {
    let active = true
    setIsLoadingDashboard(true)
    setDashboardError(null)

    api
      .get("/api/dashboard", {
        params: {
          from: queryParams.from,
          to: queryParams.to,
          interval: queryParams.interval,
          ...(queryParams.metrics ? { metrics: queryParams.metrics } : {}),
        },
      })
      .then(({ data }) => {
        if (!active) return
        setDashboard(data)
      })
      .catch((err) => {
        if (!active) return
        setDashboardError(err?.message || "Error al cargar el dashboard")
      })
      .finally(() => {
        if (!active) return
        setIsLoadingDashboard(false)
      })

    return () => {
      active = false
    }
  }, [queryParams.from, queryParams.to, queryParams.interval, queryParams.metrics])

  // Fetch distribución por métrica desde backend (from DEV)
  useEffect(() => {
    const controller = new AbortController()

    const fetchMetricDistribution = async () => {
      try {
        setMetricDistribution((prev) => ({ ...prev, loading: true, error: null }))

        const response = await api.get("/api/logsmetrics", {
          params: {
            from: queryParams.from,
            to: queryParams.to,
          },
          signal: controller.signal,
        })

        const raw = response.data || {}
        const list = Array.isArray(raw.by_metric) ? raw.by_metric : []
        const total = Number(raw.total || 0)

        setMetricDistribution({
          loading: false,
          error: null,
          list,
          total,
        })
      } catch (err) {
        if (err?.name === "CanceledError") return
        setMetricDistribution({
          loading: false,
          error: err?.message || "No se pudo cargar la distribución de métricas",
          list: [],
          total: 0,
        })
      }
    }

    fetchMetricDistribution()
    return () => controller.abort()
  }, [queryParams.from, queryParams.to])

  // Fetch logs crudos para últimos eventos críticos (from DEV)
  useEffect(() => {
    const controller = new AbortController()

    const fetchLogs = async () => {
      try {
        setLogsSummary((prev) => ({ ...prev, loading: true, error: null }))

        const response = await api.get("/api/logs", {
          params: {
            page: 1,
            limit: 500,
            sort: "timestamp",
            order: "desc",
            from: queryParams.from,
            to: queryParams.to,
          },
          signal: controller.signal,
        })

        const raw = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.data)
          ? response.data.data
          : []

        setLogsSummary({
          loading: false,
          error: null,
          logs: raw,
        })
      } catch (err) {
        if (err?.name === "CanceledError") return
        setLogsSummary({
          loading: false,
          error: err?.message || "No se pudieron cargar los logs",
          logs: [],
        })
      }
    }

    fetchLogs()
    return () => controller.abort()
  }, [queryParams.from, queryParams.to])

  // Fetch estadísticas de anomalías
useEffect(() => {
  const controller = new AbortController()

  const fetchAnomalyStats = async () => {
    try {
      setAnomalyStats((prev) => ({ ...prev, loading: true, error: null }))

      const response = await api.get("/api/anomalystats", {
        params: {
          from: queryParams.from,
          to: queryParams.to,
          interval: queryParams.interval,
        },
        signal: controller.signal,
      })

      const data = response.data || {}

      setAnomalyStats({
        loading: false,
        error: null,
        series: Array.isArray(data.series) ? data.series : [],
        total: Number(data.total || 0),
      })
    } catch (err) {
      if (err?. name === "CanceledError") return
      setAnomalyStats({
        loading: false,
        error: err?. message || "No se pudieron cargar las estadísticas de anomalías",
        series: [],
        total: 0,
      })
    }
  }
  fetchAnomalyStats()
  return () => controller.abort()
}, [queryParams.from, queryParams.to, queryParams.interval])

  // Preparar datos para Chart
  const lineChartData = useMemo(() => {
    const series = dashboard?.series ?? []
    if (!series.length) return { data: [], metricKeys: [] }

    const formatBucket = (bucket) => {
      const d = new Date(bucket)
      if (queryParams.interval === "day") {
        return d.toISOString().slice(0, 10)
      }
      return d.toISOString().slice(0, 19).replace("T", " ")
    }

    const labels = [...new Set(series.map((s) => formatBucket(s.bucket)))].sort()

    const byMetric = series.reduce((acc, s) => {
      ;(acc[s.metric_name] ||= []).push(s)
      return acc
    }, {})

    const metricToMap = Object.fromEntries(
      Object.entries(byMetric).map(([metric, items]) => [
        metric,
        new Map(items.map(i => [formatBucket(i.bucket), i]))
      ])
    )

    const rows = labels.map(label => {
      const row = { bucketLabel: label }
      for (const metric of Object.keys(byMetric)) {
        const point = metricToMap[metric].get(label)
        const val = point ? point[selectedMeasure] : undefined
        row[metric] = val ?? (selectedMeasure === "count" ? 0 : null)
      }
      return row
    })

    return { data: rows, metricKeys: Object.keys(byMetric) }
  }, [dashboard, selectedMeasure, queryParams.interval])

  // All metric keys for chart selector
  const allMetricKeys = lineChartData.metricKeys

  // Calcular cambios para métricas
  const totalLogsChange = dashboard?.totals?.totalLogs ? "+12.5%" : "0%"
  const anomaliesChange = dashboard?.totals?.totalAnomalies ? "-23.4%" : "0%"

  // Logs normalizados para últimos críticos (from DEV)
  const { logs: rawLogs, loading: loadingLogs } = logsSummary

  const normalizedLogs = useMemo(() => {
    if (!rawLogs?.length) return []

    return rawLogs
      .map((item) => {
        const ts =
          item.timestamp || item.created_date || item.created_at || item.date || item.time
        const server =
          item.server_name ||
          item.server ||
          item.host ||
          item.hostname ||
          item.source ||
          null
        const metric = item.metric_name || item.metric || ""
        const group = getMetricGroup(metric) // "critica" | "importante" | "media" | "operativa" | null

        const priority =
          item.priority ||
          (group === "critica"
            ? "Critical"
            : group === "importante"
            ? "Important"
            : group === "media"
            ? "Medium"
            : group === "operativa"
            ? "Operational"
            : "Unknown")

        return {
          id: item.id,
          description: item.description || item.event_type || "",
          metric,
          group,
          priority,
          server,
          timestamp: ts ? new Date(ts) : null,
        }
      })
      .filter((l) => l.timestamp && !isNaN(l.timestamp.getTime()))
  }, [rawLogs])

  // Últimos logs críticos/importantes
  const lastCriticalEvents = useMemo(() => {
    if (!normalizedLogs.length) return []

    const critical = normalizedLogs
      .filter(
        (log) =>
          ["critica", "importante"].includes(log.group) ||
          ["Critical", "Important", "Alta"].includes(log.priority),
      )
      .sort((a, b) => b.timestamp - a.timestamp)

    return critical.slice(0, 10). map((log) => ({
      id: log.id,
      server_name: log.server,
      priority: log.priority,
      timestamp: log.timestamp,
      description: log.description,
      metric_name: log.metric,
    }))
  }, [normalizedLogs])

  const heatmapData = useMemo(() => {
    if (!normalizedLogs.length) return []

    const groups = ["critica", "importante", "media", "operativa"]

    const map = {}
    const buckets = []

    normalizedLogs.forEach((log) => {
      const ts = log.timestamp

      // ---- 1) Obtener el bloque de 6 horas ----
      const hour = ts.getHours()
      const bucketHour = Math.floor(hour / 6) * 6 // 0, 6, 12, 18

      const bucket = `${ts.toISOString().slice(0, 10)} ${bucketHour.toString().padStart(2, "0")}:00`

      const group = log.group || "unknown"

      if (!map[bucket]) {
        map[bucket] = { critica: 0, importante: 0, media: 0, operativa: 0 }
        buckets.push(bucket)
      }

      map[bucket][group]++
    })

    // ---- 2) Ordenar buckets por fecha y hora ----
    buckets.sort((a, b) => new Date(a) - new Date(b))

    // ---- 3) Convertir buckets a posiciones (como GitHub heatmap) ----
    return buckets.flatMap((bucket, idx) => {
      const weekIndex = Math.floor(idx / 7)
      const weekday = idx % 7

      return groups.map((group) => ({
        date: bucket, // ahora es DATE + TIME (cada 6 horas)
        group,
        value: map[bucket][group],
        weekIndex,
        weekday,
      }))
    })
  }, [normalizedLogs])

  const lastUrgentLogTimestamp = lastCriticalEvents.length
    ? lastCriticalEvents[0].timestamp
    : null

  // Alias para agregación por métrica desde backend (from DEV)
  const {
    loading: loadingMetricsAgg,
    error: metricsAggError,
    list: metricList,
    total: metricTotal,
  } = metricDistribution

  // Distribución por criticidad basada en métricas agregadas (from DEV)
  const severityFromMetrics = useMemo(() => {
    if (!metricList.length) {
      return {
        total: 0,
        critical: 0,
        important: 0,
        medium: 0,
        operational: 0,
      }
    }

    let critical = 0
    let important = 0
    let medium = 0
    let operational = 0

    for (const entry of metricList) {
      const metricName = entry.metric
      const count = Number(entry.count || 0)
      const group = getMetricGroup(metricName) // "critica" | "importante" | "media" | "operativa" | null

      if (group === "critica") critical += count
      else if (group === "importante") important += count
      else if (group === "media") medium += count
      else if (group === "operativa") operational += count
    }

    const total = critical + important + medium + operational

    return { total, critical, important, medium, operational }
  }, [metricList])

  const HeatmapGrid = ({ data }) => {
    const dates = [...new Set(data.map((d) => d.date))]
    const groups = [...new Set(data.map((d) => d.group))].filter((g) => g !== "unknown")

    const cellWidth = 40
    const cellHeight = 28

    return (
      <svg
        width={dates.length * (cellSize + cellGap) + 120}
        height={groups.length * (cellSize + cellGap) + 60}
      >
        {/* Etiquetas X — ya las refinaremos luego */}
        {/* Etiquetas X sin rotación */}
        {dates.map((date, i) => {
          // Mostrar solo cada 4 para que no se empalmen
          if (i % 4 !== 0) return null

          const d = new Date(date)
          const label = `${String(d.getMonth() + 1).padStart(2, "0")}-${String(
            d.getDate()
          ).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}h`

          return (
            <text
              key={date}
              x={90 + i * (cellSize + cellGap)}
              y={12}
              fontSize="8"
              fill="#6b7280"
              textAnchor="middle"
              style={{ pointerEvents: "none" }}
            >
              {label}
            </text>
          )
        })}

        {/* Etiquetas Y */}
        {groups.map((group, i) => (
          <text
            key={group}
            x={0}
            y={35 + i * (cellSize + cellGap)}
            fontSize="11"
            fill="#374151"
            textAnchor="start"
          >
            {group.toUpperCase()}
          </text>
        ))}

        {/* Celdas */}
        {data.map((cell, i) => {
          const x = 90 + dates.indexOf(cell.date) * (cellSize + cellGap)
          const y = 25 + groups.indexOf(cell.group) * (cellSize + cellGap)

          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={cellSize}
              height={cellSize}
              rx={3}
              fill={heatColors(cell.value)}
              onMouseEnter={() => setHoverInfo({ x, y, ...cell })}
              onMouseLeave={() => setHoverInfo(null)}
              style={{ transition: "fill 0.2s ease" }}
            />
          )
        })}
      </svg>
    )
  }

  // Datos para el pastel interactivo (from DEV)
  const severityData = useMemo(
    () =>
      [
        {
          severity: "Critical",
          count: severityFromMetrics.critical,
          fill: PALETTE[0],
        },
        {
          severity: "Important",
          count: severityFromMetrics.important,
          fill: PALETTE[1],
        },
        {
          severity: "Medium",
          count: severityFromMetrics.medium,
          fill: PALETTE[2],
        },
        {
          severity: "Operational",
          count: severityFromMetrics.operational,
          fill: PALETTE[3],
        },
      ].filter((s) => s.count > 0),
    [severityFromMetrics],
  )
  // Calcular variación de anomalías
  const anomalyVariation = useMemo(() => {
    const { series, total } = anomalyStats

    if (! series.length) {
      return {
        change: 0,
        trend: "neutral",
        previous: 0,
        current: total,
        sparklineData: [],
        total,
      }
    }

    // Extraer valores para sparkline
    const values = series. map((item) => parseInt(item.count, 10) || 0)
    const sparklineData = values.slice(-10)

    // Dividir en dos mitades para comparar períodos
    const midpoint = Math.floor(series.length / 2)

    if (midpoint === 0) {
      return {
        change: 0,
        trend: "neutral",
        previous: 0,
        current: total,
        sparklineData,
        total,
      }
    }

    const previousCount = values.slice(0, midpoint).reduce((a, b) => a + b, 0)
    const currentCount = values.slice(midpoint).reduce((a, b) => a + b, 0)

    if (previousCount === 0) {
      return {
        change: currentCount > 0 ?  100 : 0,
        trend: currentCount > 0 ? "up" : "neutral",
        previous: 0,
        current: currentCount,
        sparklineData,
        total,
      }
    }

    const percentChange = ((currentCount - previousCount) / previousCount) * 100

    return {
      change: Math. abs(percentChange). toFixed(1),
      trend: percentChange > 0 ?  "up" : percentChange < 0 ? "down" : "neutral",
      previous: previousCount,
      current: currentCount,
      sparklineData,
      total,
    }
  }, [anomalyStats])

  return (
    <div className="h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-white flex-shrink-0">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-lg font-semibold">Dashboard</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="container mx-auto px-6 py-6">

          <Tabs defaultValue="overview" className="space-y-6" onValueChange={setActiveTab}>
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
              {/* KPI Cards - 2 cards from DEV */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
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
                        <div className="text-2xl font-bold">
                          {dashboard?.totals?.totalLogs ?? "-"}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-gray-200 hover:shadow-md transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Variación Anomalías</CardTitle>
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    {isLoadingDashboard || anomalyStats.loading ? (
                      <Skeleton className="h-8 w-20" />
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-2xl font-bold flex items-center gap-1">
                              {anomalyVariation.trend === "down" && "-"}
                              {anomalyVariation.trend === "up" && "+"}
                              {anomalyVariation. change}%
                              {anomalyVariation.trend === "up" && (
                                <TrendingUp className="h-4 w-4 text-red-500" />
                              )}
                              {anomalyVariation.trend === "down" && (
                                <TrendingDown className="h-4 w-4 text-emerald-500" />
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              Total: {anomalyVariation.total. toLocaleString()} anomalías
                            </p>
                          </div>

                          {/* Sparkline */}
                          {anomalyVariation.sparklineData.length > 0 && (
                            <div className="h-10 w-20 flex items-end gap-0.5">
                              {(() => {
                                const maxVal = Math.max(...anomalyVariation.sparklineData, 1)
                                return anomalyVariation.sparklineData.map((val, i) => {
                                  const heightPercent = (val / maxVal) * 100
                                  const isLast = i === anomalyVariation.sparklineData.length - 1
                                  return (
                                    <div
                                      key={i}
                                      className={`flex-1 rounded-sm transition-all ${
                                        isLast
                                          ? anomalyVariation.trend === "up"
                                            ?  "bg-red-500"
                                            : anomalyVariation.trend === "down"
                                            ? "bg-emerald-500"
                                            : "bg-blue-500"
                                          : "bg-gray-200"
                                      }`}
                                      style={{ height: `${Math.max(heightPercent, 8)}%` }}
                                    />
                                  )
                                })
                              })()}
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1">
                          {anomalyVariation.current.toLocaleString()} vs {anomalyVariation.previous.toLocaleString()} (período anterior)
                        </p>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions & My Issues */}
              <div className="grid gap-2 md:grid-cols-2">
                {/* Quick Actions Widget */}
                <Card className="border-gray-200">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Zap className="w-4 h-4 text-blue-600" />
                      Acciones rapidas
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button
                      variant="outline"
                      className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                      onClick={() => openCreateTaskModal()}
                    >
                      <Plus className="w-4 h-4 mr-2 text-green-600" />
                      Crear Tarea
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                      onClick={() =>
                        openCreateTaskModal({
                          defaultTab: "jira",
                          defaultIssueType: "Bug",
                          defaultPriority: "High",
                        })
                      }
                    >
                      <Bug className="w-4 h-4 mr-2 text-red-600" />
                      Reportar Bug
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                      onClick={() =>
                        openCreateTaskModal({
                          defaultTab: "jira",
                          defaultIssueType: "Story",
                        })
                      }
                    >
                      <BookOpen className="w-4 h-4 mr-2 text-purple-600" />
                      Crear historia
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                      onClick={() => (window.location.href = "/my-tasks")}
                    >
                      <User className="w-4 h-4 mr-2 text-blue-600" />
                      Ver todas las tareas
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
                        <p className="text-xs text-gray-500 mt-0.5">
                          María García completed "Update API documentation"
                        </p>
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
                        <p className="text-xs text-gray-500 mt-0.5">
                          Carlos Pérez joined the DevOps team
                        </p>
                        <p className="text-xs text-gray-400 mt-1">3 hours ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Time Series Chart - BarChart with stacked/single mode from DEV */}
              <Card className="border-gray-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Registros</CardTitle>
                      <CardDescription>
                        Resumen por bucket temporal y foco por métrica individual
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        className="text-sm border border-gray-200 rounded-md px-3 py-1.5 outline-none focus:border-blue-500"
                        value={queryParams.interval}
                        onChange={(e) =>
                          setQueryParams((prev) => ({ ...prev, interval: e.target.value }))
                        }
                      >
                        <option value="day">Por Dia</option>
                        <option value="hour">Por Hora</option>
                      </select>

                      <select
                        className="text-sm border border-gray-200 rounded-md px-3 py-1.5 outline-none focus:border-blue-500"
                        value={selectedMeasure}
                        onChange={(e) => setSelectedMeasure(e.target.value)}
                      >
                        <option value="count">Total</option>
                        <option value="avg_value">Promedio</option>
                      </select>

                      <select
                        className="text-sm border border-gray-200 rounded-md px-3 py-1.5 outline-none focus:border-blue-500"
                        value={chartMode}
                        onChange={(e) => setChartMode(e.target.value)}
                      >
                        <option value="stacked">Todas</option>
                        <option value="single">Individual</option>
                      </select>

                      {chartMode === "single" && (
                        <select
                          className="text-sm border border-gray-200 rounded-md px-3 py-1.5 outline-none focus:border-blue-500 max-w-xs"
                          value={focusedMetric || ""}
                          onChange={(e) => setFocusedMetric(e.target.value)}
                        >
                          <option value="">Todas las metricas</option>
                          {allMetricKeys.map((key) => (
                            <option key={key} value={key}>
                              {prettyMetricName(key)}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoadingDashboard ? (
                    <Skeleton className="h-64 w-full" />
                  ) : (
                    <div style={{ width: "100%", height: 320 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        {chartMode === "single" && focusedMetric ? (
                          <BarChart data={lineChartData.data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis
                              dataKey="bucketLabel"
                              stroke="#9ca3af"
                              tick={{ fill: "#6b7280", fontSize: 12 }}
                            />
                            <YAxis
                              stroke="#9ca3af"
                              tick={{ fill: "#6b7280", fontSize: 12 }}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "white",
                                border: "1px solid #e5e7eb",
                                borderRadius: "8px",
                                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                              }}
                            />
                            <Bar
                              key={focusedMetric}
                              dataKey={focusedMetric}
                              name={prettyMetricName(focusedMetric)}
                              fill={
                                PALETTE[
                                  allMetricKeys.indexOf(focusedMetric) % PALETTE.length
                                ]
                              }
                            />
                          </BarChart>
                        ) : (
                          <BarChart data={lineChartData.data} stackOffset="none">
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis
                              dataKey="bucketLabel"
                              stroke="#9ca3af"
                              tick={{ fill: "#6b7280", fontSize: 12 }}
                            />
                            <YAxis
                              stroke="#9ca3af"
                              tick={{ fill: "#6b7280", fontSize: 12 }}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "white",
                                border: "1px solid #e5e7eb",
                                borderRadius: "8px",
                                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                              }}
                            />
                            {allMetricKeys.map((key, idx) => (
                              <Bar
                                key={key}
                                dataKey={key}
                                name={prettyMetricName(key)}
                                stackId="metrics"
                                fill={PALETTE[idx % PALETTE.length]}
                              />
                            ))}
                          </BarChart>
                        )}
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Heatmap from DEV */}
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle>Heatmap de Logs por Categoría</CardTitle>
                  <CardDescription>
                    Intensidad de eventos por día y tipo de log
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingLogs ? (
                    <Skeleton className="h-64 w-full" />
                  ) : (
                    <div className="overflow-auto">
                      {/* LEYENDA DEL HEATMAP */}
                      <div className="flex items-center gap-4 text-xs text-gray-600 mb-3">
                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded bg-red-500"></div>
                          Alta intensidad
                        </div>

                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded bg-orange-400"></div>
                          Media-alta
                        </div>

                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded bg-yellow-300"></div>
                          Media
                        </div>

                        <div className="flex items-center gap-1">
                          <div className="w-3 h-3 rounded bg-gray-200"></div>
                          Sin actividad
                        </div>
                      </div>

                      <HeatmapGrid data={heatmapData} />
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Gráfica de distribución por criticidad from DEV */}
                <CriticalityRecords
                  loadingMetricsAgg={loadingMetricsAgg}
                  metricsAggError={metricsAggError}
                  severityFromMetrics={severityFromMetrics}
                  severityData={severityData}
                />
                {/* Últimos registros críticos from DEV */}
                <Card className="border-gray-200">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-600" />
                      Ultimos registros criticos
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Los ultimos registros criticos por tiempo
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loadingLogs ? (
                      <div className="space-y-2">
                        {[...Array(5)].map((_, i) => (
                          <Skeleton key={i} className="h-6 w-full" />
                        ))}
                      </div>
                    ) : lastCriticalEvents.length ? (
                      <div className="space-y-2 text-xs">
                        {lastCriticalEvents.slice(0, 6).map((event, idx) => (
                          <div
                            key={event.id || idx}
                            onClick={() => navigate(`/logs-activity/${event.id}`)}
                            className={[
                              "flex flex-col border-b border-gray-100 pb-2 last:border-0 last:pb-0 rounded-md transition-colors cursor-pointer hover:bg-gray-50",
                              idx === 0 ? "bg-amber-50 border-amber-200 hover:bg-amber-100" : "bg-white",
                            ].join(" ")}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={[
                                  "font-medium text-gray-800",
                                  idx === 0 ? "text-amber-800" : "",
                                ].join(" ")}
                              >
                                {event. metric_name
                                  ? prettyMetricName
                                    ? prettyMetricName(event. metric_name)
                                    : event.metric_name
                                  : "Unknown metric"}
                              </span>
                              <Badge
                                variant={idx === 0 ?  "default" : "outline"}
                                className={[
                                  "text-[10px] uppercase",
                                  idx === 0
                                    ? "bg-amber-500 text-white border-amber-500"
                                    : "",
                                ].join(" ")}
                              >
                                {idx === 0 ? "Más reciente • " : ""}
                                {event.priority || "N/A"}
                              </Badge>
                            </div>
                            <span
                              className={[
                                "text-[11px]",
                                idx === 0 ? "text-amber-700" : "text-gray-500",
                              ].join(" ")}
                            >
                              {event.timestamp
                                ? event.timestamp.toLocaleString()
                                : "Unknown time"}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No critical events</p>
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
                      value={selectedProject?.key || ""}
                      onChange={(e) => {
                        const project = jiraProjects.find((p) => p.key === e.target.value)
                        setSelectedProject(project)
                      }}
                    >
                      {jiraProjects.map((p) => (
                        <option key={p.key} value={p.key}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refetchWorkflow()}
                    disabled={isLoadingWorkflow}
                  >
                    <RefreshCw
                      className={`w-4 h-4 mr-2 ${
                        isLoadingWorkflow ? "animate-spin" : ""
                      }`}
                    />
                    Actualizar
                  </Button>
                </div>
              </div>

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

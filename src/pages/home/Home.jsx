import { useEffect, useMemo, useState } from "react"
import { CreateTaskModal } from "@/components/quick-actions/CreateTaskModal"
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
  Copy
} from "lucide-react"

export const Home = () => {
  // Estado para dashboard
  const [dashboard, setDashboard] = useState(null)
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false)
  const [dashboardError, setDashboardError] = useState(null)
  const [selectedMeasure, setSelectedMeasure] = useState('count')
  const [selectedMetrics, setSelectedMetrics] = useState([])
  const [selectedGroup, setSelectedGroup] = useState('')
  const [activeTab, setActiveTab] = useState('overview')

  // Estado para Quick Actions
  const [createTaskModalOpen, setCreateTaskModalOpen] = useState(false)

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
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="metrics"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none"
            >
              Metrics
            </TabsTrigger>
            <TabsTrigger
              value="analysis"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none"
            >
              Analysis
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
                          <span className="text-emerald-600">{totalLogsChange}</span> from last period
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
                          <span className="text-emerald-600">{anomaliesChange}</span> vs yesterday
                        </p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card className="border-gray-200 hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Servers</CardTitle>
                  <Server className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  {isLoadingDashboard ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <>
                      <div className="text-2xl font-bold">{dashboard?.top?.servers?.length ?? 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Monitoring {dashboard?.top?.servers?.length ?? 0} servers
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
                        Connected clients
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions & Recent Activity */}
            <div className="grid gap-6 md:grid-cols-3">
              {/* Quick Actions Widget */}
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Zap className="w-4 h-4 text-blue-600" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="quick" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 mb-3">
                      <TabsTrigger value="quick" className="text-xs">
                        <Zap className="w-3 h-3 mr-1" />
                        Quick
                      </TabsTrigger>
                      <TabsTrigger value="jira" className="text-xs">
                        <ExternalLink className="w-3 h-3 mr-1" />
                        Jira
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="quick" className="space-y-2 mt-0">
                      <Button
                        variant="outline"
                        className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                        onClick={() => setCreateTaskModalOpen(true)}
                      >
                        <Plus className="w-4 h-4 mr-2 text-green-600" />
                        Create New Task
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                        onClick={() => window.location.href = '/my-tasks'}
                      >
                        <User className="w-4 h-4 mr-2 text-blue-600" />
                        View My Tasks
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                        onClick={() => window.location.href = '/team'}
                      >
                        <Users className="w-4 h-4 mr-2 text-purple-600" />
                        Manage Team
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                        onClick={() => window.location.href = '/integrations'}
                      >
                        <Server className="w-4 h-4 mr-2 text-orange-600" />
                        Integrations
                      </Button>
                    </TabsContent>

                    <TabsContent value="jira" className="space-y-2 mt-0">
                      <Button
                        variant="outline"
                        className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                        onClick={() => window.location.href = '/integrations/jira-sites'}
                      >
                        <Server className="w-4 h-4 mr-2 text-blue-600" />
                        Manage Sites
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                        onClick={() => window.location.href = '/my-tasks'}
                      >
                        <ExternalLink className="w-4 h-4 mr-2 text-purple-600" />
                        View Jira Tasks
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-sm h-9 border-gray-200 hover:bg-gray-50"
                        onClick={() => window.location.href = '/integrations/jira'}
                      >
                        <RefreshCw className="w-4 h-4 mr-2 text-green-600" />
                        Sync Projects
                      </Button>
                      <div className="mt-3 p-2.5 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-3.5 h-3.5 text-blue-600 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-blue-800">
                            Quick access to Jira integration features
                          </p>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Recent Activity Widget */}
              <Card className="border-gray-200 md:col-span-2">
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
            </div>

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

          {/* Metrics Tab */}
          <TabsContent value="metrics" className="space-y-4">
            <Card className="border-gray-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Metric Configuration</CardTitle>
                    <CardDescription>Select metrics to visualize</CardDescription>
                  </div>
                  <Button variant="outline" size="sm">
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium">Category:</label>
                  <select
                    className="text-sm border border-gray-200 rounded-md px-3 py-1.5 outline-none focus:border-blue-500"
                    value={selectedGroup}
                    onChange={(e) => setSelectedGroup(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {Object.keys(METRIC_GROUPS).map((k) => (
                      <option key={k} value={k}>{METRIC_GROUP_LABELS[k]}</option>
                    ))}
                  </select>
                </div>

                {selectedGroup && (
                  <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-medium">Metrics in {METRIC_GROUP_LABELS[selectedGroup]}</p>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const all = getMetricsForGroup(selectedGroup)
                            setSelectedMetrics(prev => Array.from(new Set([...prev, ...all])))
                          }}
                        >
                          Add All
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const toRemove = new Set(getMetricsForGroup(selectedGroup))
                            setSelectedMetrics(prev => prev.filter(m => !toRemove.has(m)))
                          }}
                        >
                          Remove All
                        </Button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {getMetricsForGroup(selectedGroup).map((m) => {
                        const checked = selectedMetrics.includes(m)
                        return (
                          <label key={m} className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                              type="checkbox"
                              className="rounded border-gray-300"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) setSelectedMetrics(prev => prev.includes(m) ? prev : [...prev, m])
                                else setSelectedMetrics(prev => prev.filter(x => x !== m))
                              }}
                            />
                            <span>{prettyMetricName(m)}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="space-y-4">
            <Card className="border-gray-200">
              <CardHeader>
                <CardTitle>System Analysis</CardTitle>
                <CardDescription>Deep insights into your metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">Analysis tools coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        </div>
      </div>

      {/* Quick Actions Modals */}
      <CreateTaskModal
        open={createTaskModalOpen}
        onOpenChange={setCreateTaskModalOpen}
        onTaskCreated={() => {
          // Refresh dashboard or show success message
          console.log('Task created successfully!');
        }}
      />
    </div>
  )
}

export default Home

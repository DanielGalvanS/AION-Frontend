import { useEffect, useMemo, useState } from "react"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  CartesianGrid,
  Area,
} from "recharts"
import { api } from "@/lib/apiClient"
import { prettyMetricName, METRIC_GROUPS, METRIC_GROUP_LABELS, getMetricsForGroup } from "@/lib/metrics"

const COLORS = {
  page: "#333245",
  panel: "#38364E",
  chartBg: "#41405A",
  ticks: "#D1CFDF",
  accent: "#635BFF",
}



export const Home = () => {

  // Estado para dashboard
  const [dashboard, setDashboard] = useState(null)
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(false)
  const [dashboardError, setDashboardError] = useState(null)
  const [selectedMeasure, setSelectedMeasure] = useState('count')
  const [selectedMetrics, setSelectedMetrics] = useState([])
  const [selectedGroup, setSelectedGroup] = useState('')

  // Rango por defecto (últimos 7 días)
  const defaultTo = useMemo(() => new Date().toISOString(), [])
  const defaultFrom = useMemo(() => '2023-01-01', [])

  const [queryParams, setQueryParams] = useState({
    from: defaultFrom,
    to: defaultTo,
    interval: 'day',
    metrics: undefined,
  })

  // Sincronizar query param metrics con los chips seleccionados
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

  // Preparar datos para LineChart por métrica (usando count)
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

  // Estado para posiciones de los nodos
  const [selectedNode, setSelectedNode] = useState(null)
  const [nodePositions, setNodePositions] = useState({
    firebase: { x: 12, y: 50 },
    webserver: { x: 50, y: 50 },
    ai: { x: 88, y: 50 }
  })

  const [dragging, setDragging] = useState(null)


  // Manejadores de drag
  const handleMouseDown = (nodeId) => (e) => {
    setDragging(nodeId)
    e.preventDefault()
  }

  const handleMouseMove = (e) => {
    if (!dragging) return

    const container = e.currentTarget
    const rect = container.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    // 🔹 Tamaños distintos por tipo de nodo
    const nodeSizes = {
      firebase: { width: 180, height: 180 },  // más cuadrado
      webserver: { width: 230, height: 130 }, // rectangular
      ai: { width: 230, height: 130 },        // igual que webserver
    }

    // Detectar tamaño del nodo actual
    const { width, height } = nodeSizes[dragging] || { width: 200, height: 140 }

    // Convertir tamaño del nodo a % del contenedor
    const halfNodeWidthPct = (width / rect.width) * 50
    const halfNodeHeightPct = (height / rect.height) * 50

    // 🔒 Limitar el movimiento dentro de los bordes
    const clampedX = Math.max(halfNodeWidthPct, Math.min(100 - halfNodeWidthPct, x))
    const clampedY = Math.max(halfNodeHeightPct, Math.min(100 - halfNodeHeightPct, y))

    setNodePositions(prev => ({
      ...prev,
      [dragging]: { x: clampedX, y: clampedY }
    }))
  }




  const handleMouseUp = () => {
    setDragging(null)
  }

  return (
    <div className="min-h-screen w-full p-6 text-white" style={{ backgroundColor: COLORS.page }}>
      {/* Dashboard - KPIs y Series */}
      <div className="flex flex-col gap-6">
        {/* KPIs */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 p-6" style={{ backgroundColor: COLORS.panel }}>
            <p className="text-sm text-white/60">Total Logs</p>
            <p className="mt-1 text-3xl font-bold text-white">{dashboard?.totals?.totalLogs ?? (isLoadingDashboard ? '...' : '-')}</p>
          </div>
          <div className="rounded-2xl border border-white/10 p-6" style={{ backgroundColor: COLORS.panel }}>
            <p className="text-sm text-white/60">Total Anomalías</p>
            <p className="mt-1 text-3xl font-bold text-white">{dashboard?.totals?.totalAnomalies ?? (isLoadingDashboard ? '...' : '-')}</p>
          </div>
        </div>



        {/* Filtros y Series por métrica */}
        <div className="rounded-2xl border border-white/10 p-6" style={{ backgroundColor: COLORS.panel, minHeight: "320px" }}>
          <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="flex flex-col">
              <label className="mb-1 text-xs text-white/70">Intervalo</label>
              <select
                className="rounded-md bg-[#2B2A3D] px-3 py-2 text-sm text-white outline-none"
                value={queryParams.interval}
                onChange={(e) => setQueryParams(prev => ({ ...prev, interval: e.target.value }))}
              >
                <option value="day">day</option>
                <option value="hour">hour</option>
              </select>
            </div>
            <div className="flex flex-col">
              <label className="mb-1 text-xs text-white/70">Medida (Y)</label>
              <select
                className="rounded-md bg-[#2B2A3D] px-3 py-2 text-sm text-white outline-none"
                value={selectedMeasure}
                onChange={(e) => setSelectedMeasure(e.target.value)}
              >
                <option value="count">count</option>
                <option value="avg_value">avg_value</option>
              </select>
            </div>
            <div className="flex flex-col">
              <label className="mb-1 text-xs text-white/70">Categoría de métrica</label>
              <select
                className="rounded-md bg-[#2B2A3D] px-3 py-2 text-sm text-white outline-none"
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
              >
                <option value="">Todas</option>
                {Object.keys(METRIC_GROUPS).map((k) => (
                  <option key={k} value={k}>{METRIC_GROUP_LABELS[k]}</option>
                ))}
              </select>
            </div>
          </div>
          {selectedGroup && (
            <div className="mb-3 rounded-lg border border-white/10 bg-[#2B2A3D] p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold text-white/80">Métricas en {METRIC_GROUP_LABELS[selectedGroup]}</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="rounded-md bg-[#4d4566] px-2 py-1 text-xs text-white hover:bg-[#5a5280]"
                    onClick={() => {
                      const all = getMetricsForGroup(selectedGroup)
                      setSelectedMetrics(prev => Array.from(new Set([...prev, ...all])))
                    }}
                  >Añadir todas</button>
                  <button
                    type="button"
                    className="rounded-md bg-[#4d4566] px-2 py-1 text-xs text-white hover:bg-[#5a5280]"
                    onClick={() => {
                      const toRemove = new Set(getMetricsForGroup(selectedGroup))
                      setSelectedMetrics(prev => prev.filter(m => !toRemove.has(m)))
                    }}
                  >Quitar todas</button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3">
                {getMetricsForGroup(selectedGroup).map((m) => {
                  const checked = selectedMetrics.includes(m)
                  return (
                    <label key={m} className="flex cursor-pointer items-center gap-2 text-sm text-white/80">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-[#635BFF]"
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
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-white">Series por métrica</p>
            {dashboardError && <p className="text-sm text-red-400">{dashboardError}</p>}
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#4b4a63" />
                <XAxis dataKey="bucketLabel" stroke={COLORS.ticks} tick={{ fill: COLORS.ticks }} />
                <YAxis stroke={COLORS.ticks} tick={{ fill: COLORS.ticks }} />
                <Tooltip contentStyle={{ backgroundColor: COLORS.chartBg, border: '1px solid rgba(255,255,255,0.1)' }} />
                {lineChartData.metricKeys.map((key, idx) => (
                  <Line key={key} name={prettyMetricName(key)} type="monotone" dataKey={key} stroke={palette[idx % palette.length]} dot={false} strokeWidth={2} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Estados y Top (opcional) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/10 p-6" style={{ backgroundColor: COLORS.panel }}>
            <p className="mb-3 text-sm font-semibold text-white">Estados</p>
            <div className="space-y-1 text-sm text-white/80">
              {dashboard?.totals?.statuses?.length ? (
                dashboard.totals.statuses.map((s, idx) => (
                  <div key={`${s.status}-${idx}`} className="flex items-center justify-between">
                    <span className="text-white/70">{String(s.status)}</span>
                    <span className="font-semibold">{s.count}</span>
                  </div>
                ))
              ) : (
                <p className="text-white/50">{isLoadingDashboard ? 'Cargando…' : 'Sin datos'}</p>
              )}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 p-6" style={{ backgroundColor: COLORS.panel }}>
            <p className="mb-3 text-sm font-semibold text-white">Top servidores</p>
            <div className="space-y-1 text-sm text-white/80">
              {dashboard?.top?.servers?.length ? (
                dashboard.top.servers.slice(0, 10).map((s, idx) => (
                  <div key={`${s.server_name}-${idx}`} className="flex items-center justify-between">
                    <span className="text-white/70">{s.server_name}</span>
                    <span className="font-semibold">{s.count}</span>
                  </div>
                ))
              ) : (
                <p className="text-white/50">{isLoadingDashboard ? 'Cargando…' : 'Sin datos'}</p>
              )}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 p-6" style={{ backgroundColor: COLORS.panel }}>
            <p className="mb-3 text-sm font-semibold text-white">Top clientes</p>
            <div className="space-y-1 text-sm text-white/80">
              {dashboard?.top?.clients?.length ? (
                dashboard.top.clients.slice(0, 10).map((c, idx) => (
                  <div key={`${c.client_name}-${idx}`} className="flex items-center justify-between">
                    <span className="text-white/70">{c.client_name}</span>
                    <span className="font-semibold">{c.count}</span>
                  </div>
                ))
              ) : (
                <p className="text-white/50">{isLoadingDashboard ? 'Cargando…' : 'Sin datos'}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Diagrama de Nodos y Detalles - Abajo */}
      <div className="mt-6 flex flex-col gap-6 lg:flex-row transition-all duration-300">
        {/* Diagrama de Nodos (abarca todo el ancho si no hay panel abierto) */}
        <div
          className={`relative flex items-center justify-center rounded-2xl border border-white/10 p-8 transition-all duration-300`}
          style={{
            backgroundColor: COLORS.panel,
            minHeight: "400px",
            flex: selectedNode ? "1" : "1 0 100%",
          }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Líneas de conexión */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            {/* Firebase -> Web Server */}
            <line
              x1={`${nodePositions.firebase.x}%`}
              y1={`${nodePositions.firebase.y}%`}
              x2={`${nodePositions.webserver.x}%`}
              y2={`${nodePositions.webserver.y}%`}
              stroke="#D1D5DB"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.6"
            />
            {/* Web Server -> AI */}
            <line
              x1={`${nodePositions.webserver.x}%`}
              y1={`${nodePositions.webserver.y}%`}
              x2={`${nodePositions.ai.x}%`}
              y2={`${nodePositions.ai.y}%`}
              stroke="#D1D5DB"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.6"
            />
          </svg>

          {/* 🔹 Firebase */}
          <div
            className="absolute cursor-move transition-opacity hover:opacity-90"
            style={{
              left: `${nodePositions.firebase.x}%`,
              top: `${nodePositions.firebase.y}%`,
              transform: "translate(-50%, -50%)",
            }}
            onMouseDown={handleMouseDown("firebase")}
            onClick={() => setSelectedNode("firebase")}
          >
            <div className="flex w-44 flex-col items-center justify-center rounded-2xl border-2 border-purple-500/50 bg-gradient-to-br from-purple-600/20 to-orange-600/20 p-5 shadow-lg">
              <svg className="h-10 w-10 text-orange-400" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3.89 15.672L6.255.461A.542.542 0 017.27.288l2.543 4.771zm16.794 3.692l-2.25-14a.54.54 0 00-.919-.295L3.316 19.365l7.856 4.427a1.621 1.621 0 001.588 0zM14.3 7.147l-1.593-3.025a.54.54 0 00-.96.011L3.53 18.28z" />
              </svg>
              <p className="mt-2 text-sm font-semibold text-white">Firebase</p>
              <p className="text-xs text-white/60">Métricas: 240</p>
              <button className="mt-2 w-full rounded-lg bg-blue-500 py-1 text-xs font-semibold text-white">
                ACTIVO
              </button>
            </div>
          </div>

          {/* 🔹 Web Server */}
          <div
            className="absolute cursor-move transition-opacity hover:opacity-90"
            style={{
              left: `${nodePositions.webserver.x}%`,
              top: `${nodePositions.webserver.y}%`,
              transform: "translate(-50%, -50%)",
            }}
            onMouseDown={handleMouseDown("webserver")}
            onClick={() => setSelectedNode("webserver")}
          >
            <div className="flex w-56 flex-col justify-center rounded-xl border border-blue-500/30 bg-[#2B2A3D] p-5 shadow-lg">
              <div className="mb-2 flex items-center gap-2">
                <svg className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-white">Web Server 01</p>
                  <p className="text-xs text-white/50">192.168.1.10</p>
                </div>
              </div>
              <div className="mb-2 flex gap-4 text-xs text-white/70">
                <span>CPU: 45%</span>
                <span>Memoria: 55%</span>
              </div>
              <button className="w-full rounded-lg bg-blue-500 py-1 text-xs font-semibold text-white">
                SALUDABLE
              </button>
            </div>
          </div>

          {/* 🔹 Análisis de AI */}
          <div
            className="absolute cursor-move transition-opacity hover:opacity-90"
            style={{
              left: `${nodePositions.ai.x}%`,
              top: `${nodePositions.ai.y}%`,
              transform: "translate(-50%, -50%)",
            }}
            onMouseDown={handleMouseDown("ai")}
            onClick={() => setSelectedNode("ai")}
          >
            <div className="flex w-56 flex-col justify-center rounded-xl border border-blue-500/30 bg-[#2B2A3D] p-5 shadow-lg">
              <div className="mb-2 flex items-center gap-2">
                <svg className="h-6 w-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-white">Análisis de AI</p>
                  <p className="text-xs text-white/50">192.168.1.10</p>
                </div>
              </div>
              <div className="mb-2 text-xs text-white/70">
                <span>Alertas activas: 1</span>
              </div>
              <button className="w-full rounded-lg bg-blue-500 py-1 text-xs font-semibold text-white">
                BAJO
              </button>
            </div>
          </div>
        </div>

        {/* Panel lateral (solo visible si hay nodo seleccionado) */}
        {selectedNode && (
          <div
            className="w-full lg:w-80 rounded-2xl border border-white/10 p-6 relative transition-all duration-300"
            style={{ backgroundColor: COLORS.panel }}
          >
            {/* Botón de cerrar */}
            <button
              onClick={() => setSelectedNode(null)}
              className="absolute top-4 right-4 text-white/60 hover:text-white"
            >
              ✕
            </button>

            <h3 className="mb-4 text-lg font-semibold text-white">Detalles del nodo</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xl font-bold text-white">
                  {selectedNode === "firebase" && "Firebase"}
                  {selectedNode === "webserver" && "Web Server 01"}
                  {selectedNode === "ai" && "Análisis de AI"}
                </p>
              </div>

              <div>
                <p className="mb-2 text-sm text-white/60">Estado:</p>
                <span className="inline-block rounded-full bg-blue-500 px-4 py-1 text-xs font-semibold text-white">
                  {selectedNode === "firebase" ? "Activo" : "Saludable"}
                </span>
              </div>

              <div>
                <p className="mb-2 text-sm text-white/60">Métricas:</p>
                <div className="space-y-1 text-sm text-white">
                  {selectedNode === "ai" ? (
                    <p>Alertas activas: 1</p>
                  ) : (
                    <>
                      <p>CPU: 45%</p>
                      <p>Memoria: 55%</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Home
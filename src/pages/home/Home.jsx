import { useState, useMemo } from "react"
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

const COLORS = {
  page: "#333245",
  panel: "#38364E",
  chartBg: "#41405A",
  ticks: "#D1CFDF",
  accent: "#635BFF",
}

const DATA = {
  historico: {
    CPU: {
      "24h": [
        { time: "00:00", valor: 20 },
        { time: "04:00", valor: 15 },
        { time: "08:00", valor: 40 },
        { time: "12:00", valor: 55 },
        { time: "16:00", valor: 70 },
        { time: "20:00", valor: 45 },
        { time: "23:00", valor: 30 },
      ],
      "7d": [
        { time: "Lun", valor: 32 },
        { time: "Mar", valor: 38 },
        { time: "Mié", valor: 42 },
        { time: "Jue", valor: 55 },
        { time: "Vie", valor: 48 },
        { time: "Sáb", valor: 35 },
        { time: "Dom", valor: 30 },
      ],
      "30d": [
        { time: "Sem 1", valor: 35 },
        { time: "Sem 2", valor: 42 },
        { time: "Sem 3", valor: 58 },
        { time: "Sem 4", valor: 45 },
      ],
      "3m": [
        { time: "Jul", valor: 38 },
        { time: "Ago", valor: 45 },
        { time: "Sep", valor: 52 },
        { time: "Oct", valor: 42 },
      ],
    },
    RAM: {
      "24h": [],
      "7d": [],
      "30d": [],
      "3m": [],
    },
    DISCO: {
      "24h": [],
      "7d": [],
      "30d": [],
      "3m": [],
    },
    LATENCIA: {
      "24h": [],
      "7d": [],
      "30d": [],
      "3m": [],
    },
  },
  prediccion: {
    CPU: [
      { time: "14:00", historico: 40 },
      { time: "15:00", historico: 42 },
      { time: "16:00", historico: 38, prediccion: 38 },
      { time: "17:00", prediccion: 50 },
      { time: "18:00", prediccion: 65 },
      { time: "19:00", prediccion: 70, anomalia: 70 },
      { time: "20:00", prediccion: 55, anomalia: 55 },
    ],
    RAM: [],
    DISCO: [],
    LATENCIA: [],
  },
}

// Componente de Predicción
function PredictionChart({ data }) {
  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#ffffff22" />
          <XAxis dataKey="time" tick={{ fill: COLORS.ticks, fontSize: 12 }} stroke={COLORS.ticks} />
          <YAxis tick={{ fill: COLORS.ticks, fontSize: 12 }} stroke={COLORS.ticks} domain={[0, 100]} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#2B2A3D",
              color: "white",
              borderRadius: "8px",
              border: "none",
            }}
          />

          <ReferenceArea
            x1="18:00"
            x2="20:00"
            y1={50}
            y2={100}
            fill="#FF5D4D"
            fillOpacity={0.12}
          />

          <ReferenceLine
            x="16:00"
            stroke="#79D3FF"
            strokeWidth={2}
            strokeDasharray="6 6"
            label={{
              value: "AHORA",
              position: "top",
              fill: "#79D3FF",
              fontSize: 12,
              fontWeight: "bold"
            }}
          />

          <Line
            type="monotone"
            dataKey="historico"
            stroke="#59B2FF"
            strokeWidth={3}
            dot={{ r: 4, fill: "#59B2FF", strokeWidth: 0 }}
            connectNulls={false}
          />

          <Line
            type="monotone"
            dataKey="prediccion"
            stroke="#FFC455"
            strokeWidth={3}
            strokeDasharray="8 4"
            dot={{ r: 4, fill: "#FFC455", strokeWidth: 0 }}
            connectNulls={false}
          />

          <Line
            type="monotone"
            dataKey="anomalia"
            stroke="#FF5D4D"
            strokeWidth={4}
            dot={{ r: 5, stroke: "#fff", strokeWidth: 2, fill: "#FF5D4D" }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

// Componente de Histórico
function HistoricalChart({ data }) {
  return (
    <div className="h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#59B2FF" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#59B2FF" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid vertical={false} stroke="#ffffff22" />
          <XAxis
            dataKey="time"
            stroke={COLORS.ticks}
            tick={{ fill: COLORS.ticks, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke={COLORS.ticks}
            tick={{ fill: COLORS.ticks, fontSize: 12 }}
            tickFormatter={(v) => `${v}%`}
            tickLine={false}
            axisLine={false}
            domain={[0, 100]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#2B2A3D",
              color: "white",
              border: "1px solid #ffffff22",
              borderRadius: "8px",
            }}
            formatter={(value) => [`${value}%`, 'Valor']}
          />

          <Area
            type="monotone"
            dataKey="valor"
            stroke="none"
            fill="url(#lineGradient)"
          />

          <Line
            type="monotone"
            dataKey="valor"
            stroke="#59B2FF"
            strokeWidth={3}
            dot={{ r: 4, fill: "#59B2FF" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export const Home = () => {
  const [metric, setMetric] = useState("CPU")
  const [mode, setMode] = useState("historico")
  const [range, setRange] = useState("24h")

  // Estado para posiciones de los nodos
  const [nodePositions, setNodePositions] = useState({
    firebase: { x: 12, y: 50 },
    webserver: { x: 50, y: 50 },
    ai: { x: 88, y: 50 }
  })

  const [dragging, setDragging] = useState(null)

  const chartData = useMemo(() => {
    if (mode === "historico") {
      return DATA.historico[metric]?.[range] || []
    }
    if (mode === "prediccion") {
      return DATA.prediccion[metric] || []
    }
    return []
  }, [mode, range, metric])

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

    // Limitar a los bordes del contenedor
    const clampedX = Math.max(5, Math.min(95, x))
    const clampedY = Math.max(10, Math.min(90, y))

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
      <div className="rounded-2xl p-6" style={{ backgroundColor: COLORS.panel }}>
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Métricas de {metric}</h2>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setMode("prediccion")}
              className={`rounded-full border border-white/10 px-4 py-2 text-sm font-medium transition-all ${mode === "prediccion" ? "bg-white/20" : "bg-white/10 hover:bg-white/15"
                }`}
            >
              Predicción
            </button>

            <button
              onClick={() => setMode("historico")}
              className={`rounded-full border border-white/10 px-4 py-2 text-sm font-medium transition-all ${mode === "historico" ? "bg-white/20" : "bg-white/10 hover:bg-white/15"
                }`}
            >
              Histórico
            </button>

            {mode === "historico" && (
              <div className="flex overflow-hidden rounded-full border border-white/10 bg-white/5">
                {["24h", "7d", "30d", "3m"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`px-3 py-1.5 text-xs font-medium transition-all sm:text-sm ${range === r ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10"
                      }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chart */}
        <div className="rounded-xl p-4" style={{ backgroundColor: COLORS.chartBg }}>
          {mode === "prediccion" ? (
            <PredictionChart data={chartData} />
          ) : (
            <HistoricalChart data={chartData} />
          )}
        </div>

        {/* Tabs métricas */}
        <div className="mt-8 flex items-center justify-center gap-10">
          {["CPU", "RAM", "DISCO", "LATENCIA"].map((m) => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              className={`relative text-xl font-medium transition-colors ${metric === m ? "text-white" : "text-white/60 hover:text-white"
                }`}
            >
              {m}
              {metric === m && (
                <span
                  className="absolute left-1/2 top-[1.9rem] h-2 w-16 -translate-x-1/2 rounded-full"
                  style={{ backgroundColor: COLORS.accent }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Sección de Nodos */}
      {/* Card: Salud General - Arriba */}
      <div className="mt-6">
        <div className="w-64 rounded-2xl border border-white/10 p-6" style={{ backgroundColor: COLORS.panel }}>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/20">
              <svg className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-white/60">Salud General</p>
              <p className="text-3xl font-bold text-white">33%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Diagrama de Nodos y Detalles - Abajo */}
      <div className="mt-6 flex flex-col gap-6 lg:flex-row">

        {/* Diagrama de Nodos (Más grande) */}
        <div
          className="relative flex flex-1 items-center justify-center rounded-2xl border border-white/10 p-8"
          style={{ backgroundColor: COLORS.panel, minHeight: "400px" }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >

          {/* Líneas de conexión dinámicas */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full">
            {/* Línea Firebase a Web Server */}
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
            <circle
              cx={`${nodePositions.firebase.x}%`}
              cy={`${nodePositions.firebase.y}%`}
              r="3"
              fill="#D1D5DB"
              opacity="0.7"
            />
            <circle
              cx={`${nodePositions.webserver.x}%`}
              cy={`${nodePositions.webserver.y}%`}
              r="3"
              fill="#D1D5DB"
              opacity="0.7"
            />

            {/* Línea Web Server a AI */}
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
            <circle
              cx={`${nodePositions.ai.x}%`}
              cy={`${nodePositions.ai.y}%`}
              r="3"
              fill="#D1D5DB"
              opacity="0.7"
            />
          </svg>
          {/* Firebase - Draggable */}
          <div
            className="absolute cursor-move transition-opacity hover:opacity-90"
            style={{
              left: `${nodePositions.firebase.x}%`,
              top: `${nodePositions.firebase.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
            onMouseDown={handleMouseDown('firebase')}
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

          {/* Web Server 01 - Draggable */}
          <div
            className="absolute cursor-move transition-opacity hover:opacity-90"
            style={{
              left: `${nodePositions.webserver.x}%`,
              top: `${nodePositions.webserver.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
            onMouseDown={handleMouseDown('webserver')}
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

          {/* Análisis de AI - Draggable */}
          <div
            className="absolute cursor-move transition-opacity hover:opacity-90"
            style={{
              left: `${nodePositions.ai.x}%`,
              top: `${nodePositions.ai.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
            onMouseDown={handleMouseDown('ai')}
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

        {/* Panel: Detalles del Nodo */}
        <div className="w-full rounded-2xl border border-white/10 p-6 lg:w-80" style={{ backgroundColor: COLORS.panel }}>
          <h3 className="mb-4 text-lg font-semibold text-white">Detalles del nodo</h3>

          <div className="space-y-4">
            <div>
              <p className="text-xl font-bold text-white">Web Server 01</p>
            </div>

            <div>
              <p className="mb-2 text-sm text-white/60">Estado:</p>
              <span className="inline-block rounded-full bg-blue-500 px-4 py-1 text-xs font-semibold text-white">
                Saludable
              </span>
            </div>

            <div>
              <p className="mb-2 text-sm text-white/60">Métricas:</p>
              <div className="space-y-1 text-sm text-white">
                <p>CPU: 45%</p>
                <p>Memoria: 55%</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
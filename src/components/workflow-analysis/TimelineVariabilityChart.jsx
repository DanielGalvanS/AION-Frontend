import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
  Area
} from 'recharts'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

/**
 * Gráfico de variabilidad en tiempos de ciclo
 *
 * Muestra la distribución de tiempos y tendencias
 */
export function TimelineVariabilityChart({ data, isLoading }) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Variabilidad de Tiempo de Ciclo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 animate-pulse bg-gray-100 rounded" />
        </CardContent>
      </Card>
    )
  }

  if (!data?.timeline || data.timeline.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Variabilidad de Tiempo de Ciclo</CardTitle>
        </CardHeader>
        <CardContent className="py-8 text-center text-gray-500">
          No hay datos de timeline disponibles
        </CardContent>
      </Card>
    )
  }

  const { timeline, stats } = data
  const avgCycleTime = stats?.avgCycleTime || 0
  const trend = stats?.trend || 0

  // Preparar datos para el gráfico
  const chartData = timeline.map(item => ({
    ...item,
    date: item.date || item.period,
    cycleTime: item.cycleTime || item.avgCycleTime,
    min: item.minCycleTime,
    max: item.maxCycleTime
  }))

  const getTrendIcon = () => {
    if (trend > 0.05) return <TrendingUp className="w-4 h-4 text-red-500" />
    if (trend < -0.05) return <TrendingDown className="w-4 h-4 text-green-500" />
    return <Minus className="w-4 h-4 text-gray-500" />
  }

  const getTrendText = () => {
    if (trend > 0.05) return 'Aumentando'
    if (trend < -0.05) return 'Mejorando'
    return 'Estable'
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Variabilidad de Tiempo de Ciclo</CardTitle>
          <div className="flex items-center gap-3">
            {/* KPI: Promedio */}
            <div className="text-right">
              <div className="text-xs text-gray-500">Promedio</div>
              <div className="font-semibold">{formatTime(avgCycleTime)}</div>
            </div>
            {/* KPI: Tendencia */}
            <div className="text-right flex items-center gap-1">
              {getTrendIcon()}
              <div>
                <div className="text-xs text-gray-500">Tendencia</div>
                <div className="font-semibold">{getTrendText()}</div>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
            {/* Área de variabilidad (min-max) */}
            <defs>
              <linearGradient id="variabilityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <XAxis
              dataKey="date"
              tick={{ fontSize: 10 }}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })
              }}
            />
            <YAxis
              tick={{ fontSize: 10 }}
              tickFormatter={(value) => formatTime(value)}
            />
            <Tooltip
              content={<CustomTooltip />}
            />
            <Legend />

            {/* Línea de promedio de referencia */}
            <ReferenceLine
              y={avgCycleTime}
              stroke="#9ca3af"
              strokeDasharray="3 3"
              label={{ value: 'Promedio', position: 'right', fontSize: 10 }}
            />

            {/* Área de variabilidad */}
            {chartData[0]?.min !== undefined && (
              <Area
                type="monotone"
                dataKey="max"
                fill="url(#variabilityGradient)"
                stroke="none"
                name="Rango máximo"
              />
            )}

            {/* Barras de cycle time */}
            <Bar
              dataKey="cycleTime"
              fill="#6366f1"
              radius={[4, 4, 0, 0]}
              name="Tiempo de ciclo"
            />

            {/* Línea de tendencia */}
            <Line
              type="monotone"
              dataKey="cycleTime"
              stroke="#8b5cf6"
              strokeWidth={2}
              dot={false}
              name="Tendencia"
            />
          </ComposedChart>
        </ResponsiveContainer>

        {/* Stats adicionales */}
        {stats && (
          <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t">
            <StatItem
              label="Mínimo"
              value={formatTime(stats.minCycleTime)}
              trend="best"
            />
            <StatItem
              label="Máximo"
              value={formatTime(stats.maxCycleTime)}
              trend="worst"
            />
            <StatItem
              label="Mediana"
              value={formatTime(stats.medianCycleTime)}
            />
            <StatItem
              label="Std Dev"
              value={formatTime(stats.stdDeviation)}
              description="Variabilidad"
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatItem({ label, value, trend, description }) {
  return (
    <div className="text-center">
      <div className="text-xs text-gray-500">{label}</div>
      <div className={`font-semibold ${
        trend === 'best' ? 'text-green-600' :
        trend === 'worst' ? 'text-red-600' : ''
      }`}>
        {value}
      </div>
      {description && (
        <div className="text-xs text-gray-400">{description}</div>
      )}
    </div>
  )
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="bg-white p-3 rounded-lg shadow-lg border text-sm">
      <div className="font-medium mb-2">
        {new Date(label).toLocaleDateString('es-ES', {
          weekday: 'short',
          month: 'short',
          day: 'numeric'
        })}
      </div>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-600">{entry.name}:</span>
          <span className="font-medium">{formatTime(entry.value)}</span>
        </div>
      ))}
    </div>
  )
}

function formatTime(hours) {
  if (!hours || hours === 0) return '-'
  if (hours < 1) return `${Math.round(hours * 60)}m`
  if (hours < 24) return `${hours.toFixed(1)}h`
  const days = hours / 24
  if (days < 7) return `${days.toFixed(1)}d`
  return `${(days / 7).toFixed(1)}w`
}

export default TimelineVariabilityChart

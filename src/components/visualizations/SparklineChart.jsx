import React from 'react'
import { ResponsiveContainer, LineChart, Line, AreaChart, Area, BarChart, Bar } from 'recharts'

/**
 * Gráfico Sparkline minimalista
 *
 * Perfecto para mostrar tendencias en espacios reducidos
 */
export function SparklineChart({
  data,
  dataKey = 'value',
  type = 'line', // 'line', 'area', 'bar'
  color = '#6366f1',
  height = 40,
  width = 100,
  showDots = false,
  strokeWidth = 2,
  fill = true,
  trend, // 'up', 'down', 'stable'
  className = ''
}) {
  if (!data || data.length === 0) {
    return (
      <div
        className={`bg-gray-100 rounded ${className}`}
        style={{ width, height }}
      />
    )
  }

  // Calcular tendencia automáticamente si no se proporciona
  const calculatedTrend = trend || calculateTrend(data, dataKey)

  // Color basado en tendencia
  const trendColors = {
    up: '#22c55e',
    down: '#ef4444',
    stable: '#6b7280'
  }

  const chartColor = trend ? trendColors[calculatedTrend] : color

  const gradientId = `gradient-${Math.random().toString(36).substr(2, 9)}`

  return (
    <div className={className} style={{ width, height }}>
      <ResponsiveContainer width="100%" height="100%">
        {type === 'line' ? (
          <LineChart data={data}>
            {fill && (
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                </linearGradient>
              </defs>
            )}
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={chartColor}
              strokeWidth={strokeWidth}
              dot={showDots}
              isAnimationActive={false}
            />
          </LineChart>
        ) : type === 'area' ? (
          <AreaChart data={data}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={chartColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={chartColor}
              strokeWidth={strokeWidth}
              fill={`url(#${gradientId})`}
              isAnimationActive={false}
            />
          </AreaChart>
        ) : (
          <BarChart data={data}>
            <Bar
              dataKey={dataKey}
              fill={chartColor}
              radius={[2, 2, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}

/**
 * Sparkline con valor y etiqueta
 */
export function SparklineWithLabel({
  label,
  value,
  data,
  dataKey = 'value',
  unit = '',
  type = 'area',
  color,
  trend,
  showTrend = true
}) {
  const calculatedTrend = trend || calculateTrend(data, dataKey)
  const trendPercent = data && data.length >= 2
    ? calculateTrendPercent(data, dataKey)
    : null

  return (
    <div className="flex items-center gap-4">
      <div className="flex-1 min-w-0">
        <div className="text-xs text-gray-500 truncate">{label}</div>
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold">
            {formatValue(value)}{unit}
          </span>
          {showTrend && trendPercent !== null && (
            <span className={`text-xs ${
              calculatedTrend === 'up' ? 'text-green-600' :
              calculatedTrend === 'down' ? 'text-red-600' :
              'text-gray-500'
            }`}>
              {trendPercent > 0 ? '+' : ''}{trendPercent.toFixed(1)}%
            </span>
          )}
        </div>
      </div>
      <SparklineChart
        data={data}
        dataKey={dataKey}
        type={type}
        color={color}
        trend={showTrend ? calculatedTrend : undefined}
        height={36}
        width={80}
      />
    </div>
  )
}

/**
 * Grid de sparklines
 */
export function SparklineGrid({ items, columns = 2 }) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4'
  }

  return (
    <div className={`grid ${gridCols[columns]} gap-4`}>
      {items.map((item, index) => (
        <div key={index} className="p-3 bg-gray-50 rounded-lg">
          <SparklineWithLabel {...item} />
        </div>
      ))}
    </div>
  )
}

/**
 * Calcula la tendencia basada en los datos
 */
function calculateTrend(data, dataKey) {
  if (!data || data.length < 2) return 'stable'

  const firstValue = data[0][dataKey]
  const lastValue = data[data.length - 1][dataKey]

  if (lastValue > firstValue * 1.05) return 'up'
  if (lastValue < firstValue * 0.95) return 'down'
  return 'stable'
}

/**
 * Calcula el porcentaje de cambio
 */
function calculateTrendPercent(data, dataKey) {
  if (!data || data.length < 2) return 0

  const firstValue = data[0][dataKey]
  const lastValue = data[data.length - 1][dataKey]

  if (firstValue === 0) return 0
  return ((lastValue - firstValue) / firstValue) * 100
}

/**
 * Formatea un valor numérico
 */
function formatValue(value) {
  if (value === null || value === undefined) return '-'
  if (typeof value === 'string') return value

  if (Math.abs(value) >= 1000000) {
    return (value / 1000000).toFixed(1) + 'M'
  }
  if (Math.abs(value) >= 1000) {
    return (value / 1000).toFixed(1) + 'K'
  }
  if (Number.isInteger(value)) {
    return value.toString()
  }
  return value.toFixed(1)
}

export default SparklineChart

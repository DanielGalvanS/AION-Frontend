import React from 'react'

/**
 * Indicador de progreso circular
 *
 * Perfecto para mostrar porcentajes y completitud
 */
export function ProgressRing({
  value = 0,
  max = 100,
  size = 80,
  strokeWidth = 8,
  color = '#6366f1',
  backgroundColor = '#e5e7eb',
  showValue = true,
  label,
  className = ''
}) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (percentage / 100) * circumference

  // Color dinámico basado en valor
  const getColor = () => {
    if (typeof color === 'function') {
      return color(percentage)
    }
    return color
  }

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Círculo de fondo */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
        />
        {/* Círculo de progreso */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>

      {/* Contenido central */}
      {showValue && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold" style={{ color: getColor() }}>
            {Math.round(percentage)}%
          </span>
          {label && (
            <span className="text-xs text-gray-500">{label}</span>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Indicador de progreso semicircular (gauge)
 */
export function GaugeChart({
  value = 0,
  max = 100,
  size = 120,
  strokeWidth = 12,
  label,
  unit = '',
  thresholds = {
    good: 75,
    warning: 50
  },
  className = ''
}) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
  const radius = (size - strokeWidth) / 2
  const circumference = radius * Math.PI // Solo semicírculo

  // Determinar color basado en thresholds
  const getColor = () => {
    if (percentage >= thresholds.good) return '#22c55e'
    if (percentage >= thresholds.warning) return '#f59e0b'
    return '#ef4444'
  }

  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`}>
      <svg width={size} height={size / 2 + 10} className="overflow-visible">
        {/* Semicírculo de fondo */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2}
              A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Semicírculo de progreso */}
        <path
          d={`M ${strokeWidth / 2} ${size / 2}
              A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500 ease-out"
        />
      </svg>

      {/* Valor */}
      <div className="absolute bottom-0 text-center">
        <span className="text-2xl font-bold" style={{ color: getColor() }}>
          {value}{unit}
        </span>
        {label && (
          <div className="text-xs text-gray-500 mt-1">{label}</div>
        )}
      </div>
    </div>
  )
}

/**
 * Múltiples anillos de progreso anidados
 */
export function MultiProgressRing({
  items = [],
  size = 120,
  strokeWidth = 8,
  gap = 4,
  showLegend = true,
  className = ''
}) {
  const totalItems = items.length
  const itemStrokeWidth = strokeWidth
  const totalStrokeSpace = totalItems * itemStrokeWidth + (totalItems - 1) * gap

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div className="relative">
        <svg width={size} height={size} className="transform -rotate-90">
          {items.map((item, index) => {
            const radius = (size - itemStrokeWidth) / 2 - index * (itemStrokeWidth + gap)
            const circumference = radius * 2 * Math.PI
            const percentage = Math.min(Math.max((item.value / (item.max || 100)) * 100, 0), 100)
            const offset = circumference - (percentage / 100) * circumference

            return (
              <React.Fragment key={index}>
                {/* Fondo */}
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth={itemStrokeWidth}
                />
                {/* Progreso */}
                <circle
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={item.color || `hsl(${index * 60}, 70%, 50%)`}
                  strokeWidth={itemStrokeWidth}
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  className="transition-all duration-500 ease-out"
                />
              </React.Fragment>
            )
          })}
        </svg>
      </div>

      {/* Leyenda */}
      {showLegend && (
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color || `hsl(${index * 60}, 70%, 50%)` }}
              />
              <span className="text-sm text-gray-600">{item.label}</span>
              <span className="text-sm font-medium">
                {item.value}/{item.max || 100}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ProgressRing

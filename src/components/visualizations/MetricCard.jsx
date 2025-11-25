import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

/**
 * Tarjeta de métrica individual con tendencia
 *
 * Componente reutilizable para mostrar KPIs
 */
export function MetricCard({
  title,
  value,
  previousValue,
  unit = '',
  icon: Icon,
  trend,
  trendDirection = 'up-good', // 'up-good' o 'down-good'
  description,
  color = 'default',
  size = 'default',
  isLoading
}) {
  // Calcular tendencia si no se proporciona
  const calculatedTrend = trend !== undefined
    ? trend
    : previousValue !== undefined && previousValue !== 0
      ? ((value - previousValue) / previousValue) * 100
      : null

  // Determinar si la tendencia es positiva basado en la dirección
  const isTrendPositive = calculatedTrend !== null
    ? (trendDirection === 'up-good' ? calculatedTrend > 0 : calculatedTrend < 0)
    : null

  const colorClasses = {
    default: 'border-gray-200',
    primary: 'border-l-4 border-l-blue-500',
    success: 'border-l-4 border-l-green-500',
    warning: 'border-l-4 border-l-amber-500',
    danger: 'border-l-4 border-l-red-500',
    purple: 'border-l-4 border-l-purple-500'
  }

  const sizeClasses = {
    small: 'p-3',
    default: 'p-4',
    large: 'p-6'
  }

  const valueSizeClasses = {
    small: 'text-xl',
    default: 'text-2xl',
    large: 'text-4xl'
  }

  if (isLoading) {
    return (
      <Card className={colorClasses[color]}>
        <CardContent className={`${sizeClasses[size]} animate-pulse`}>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
          <div className="h-8 bg-gray-200 rounded w-3/4" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={colorClasses[color]}>
      <CardContent className={sizeClasses[size]}>
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {Icon && <Icon className="w-4 h-4 text-gray-500" />}
            <span className="text-sm text-gray-600">{title}</span>
          </div>
          {description && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-3 h-3 text-gray-400" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs max-w-xs">{description}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </div>

        {/* Valor */}
        <div className="flex items-end gap-2">
          <span className={`font-bold ${valueSizeClasses[size]}`}>
            {formatValue(value)}
            {unit && <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>}
          </span>

          {/* Tendencia */}
          {calculatedTrend !== null && (
            <div className={`
              flex items-center gap-1 text-sm mb-1
              ${isTrendPositive ? 'text-green-600' : 'text-red-600'}
              ${Math.abs(calculatedTrend) < 1 ? 'text-gray-500' : ''}
            `}>
              {Math.abs(calculatedTrend) < 1 ? (
                <Minus className="w-3 h-3" />
              ) : calculatedTrend > 0 ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              <span className="text-xs">
                {calculatedTrend > 0 ? '+' : ''}{calculatedTrend.toFixed(1)}%
              </span>
            </div>
          )}
        </div>

        {/* Valor anterior */}
        {previousValue !== undefined && (
          <div className="text-xs text-gray-400 mt-1">
            Anterior: {formatValue(previousValue)}{unit}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Grid de métricas
 */
export function MetricGrid({ metrics, columns = 4, isLoading }) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6'
  }

  if (isLoading) {
    return (
      <div className={`grid ${gridCols[columns]} gap-4`}>
        {[...Array(columns)].map((_, i) => (
          <MetricCard key={i} isLoading />
        ))}
      </div>
    )
  }

  return (
    <div className={`grid ${gridCols[columns]} gap-4`}>
      {metrics.map((metric, index) => (
        <MetricCard key={metric.id || index} {...metric} />
      ))}
    </div>
  )
}

/**
 * Formatea un valor numérico para mostrar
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

export default MetricCard

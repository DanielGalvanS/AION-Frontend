import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { AlertTriangle, Clock, TrendingUp, ArrowRight } from 'lucide-react'

/**
 * Panel que muestra los cuellos de botella detectados
 *
 * @param {Object} props
 * @param {Bottleneck[]} props.bottlenecks - Lista de cuellos de botella
 */
export function BottleneckHighlights({ bottlenecks = [], isLoading }) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cuellos de Botella</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-gray-100 rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (bottlenecks.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Cuellos de Botella
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <div className="text-green-500 mb-2">✓</div>
            <p className="text-sm text-gray-500">
              No se detectaron cuellos de botella significativos
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          Cuellos de Botella
          <Badge variant="secondary" className="text-xs">
            {bottlenecks.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {bottlenecks.map((bottleneck, index) => (
          <BottleneckItem key={index} bottleneck={bottleneck} index={index + 1} />
        ))}
      </CardContent>
    </Card>
  )
}

function BottleneckItem({ bottleneck, index }) {
  const severityColor = getSeverityColor(bottleneck.severity)
  const impactPercent = Math.min(bottleneck.impact * 100, 100)

  return (
    <div className={`p-4 rounded-lg border ${severityColor.bg} ${severityColor.border}`}>
      <div className="flex items-start gap-3">
        {/* Número */}
        <div className={`
          w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
          ${severityColor.badge}
        `}>
          {index}
        </div>

        {/* Contenido */}
        <div className="flex-1 min-w-0">
          {/* Estado y transición */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm">{bottleneck.status}</span>
            {bottleneck.transition && (
              <>
                <ArrowRight className="w-3 h-3 text-gray-400" />
                <span className="text-sm text-gray-600">{bottleneck.transition}</span>
              </>
            )}
          </div>

          {/* Métricas */}
          <div className="flex flex-wrap gap-4 mt-2 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Tiempo promedio: <strong>{formatTime(bottleneck.avgTimeHours)}</strong></span>
            </div>
            {bottleneck.issuesAffected && (
              <div>
                Issues afectados: <strong>{bottleneck.issuesAffected}</strong>
              </div>
            )}
          </div>

          {/* Barra de impacto */}
          <div className="mt-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-500">Impacto en el flujo</span>
              <span className={`font-medium ${severityColor.text}`}>
                {impactPercent.toFixed(0)}%
              </span>
            </div>
            <Progress
              value={impactPercent}
              className="h-2"
              indicatorClassName={severityColor.progress}
            />
          </div>

          {/* Descripción o recomendación */}
          {bottleneck.description && (
            <p className="text-xs text-gray-600 mt-2">
              {bottleneck.description}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function getSeverityColor(severity) {
  switch (severity) {
    case 'critical':
      return {
        bg: 'bg-red-50',
        border: 'border-red-200',
        badge: 'bg-red-500 text-white',
        text: 'text-red-600',
        progress: 'bg-red-500'
      }
    case 'high':
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        badge: 'bg-orange-500 text-white',
        text: 'text-orange-600',
        progress: 'bg-orange-500'
      }
    case 'medium':
      return {
        bg: 'bg-yellow-50',
        border: 'border-yellow-200',
        badge: 'bg-yellow-500 text-white',
        text: 'text-yellow-600',
        progress: 'bg-yellow-500'
      }
    default:
      return {
        bg: 'bg-gray-50',
        border: 'border-gray-200',
        badge: 'bg-gray-500 text-white',
        text: 'text-gray-600',
        progress: 'bg-gray-500'
      }
  }
}

function formatTime(hours) {
  if (!hours || hours === 0) return '-'
  if (hours < 1) return `${Math.round(hours * 60)} minutos`
  if (hours < 24) return `${hours.toFixed(1)} horas`
  const days = hours / 24
  if (days < 7) return `${days.toFixed(1)} días`
  return `${(days / 7).toFixed(1)} semanas`
}

export default BottleneckHighlights

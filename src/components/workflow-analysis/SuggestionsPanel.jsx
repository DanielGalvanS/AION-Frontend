import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Lightbulb,
  TrendingUp,
  Clock,
  Users,
  Target,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Zap,
  ArrowRight,
  Sparkles
} from 'lucide-react'

/**
 * Panel de sugerencias de optimización generadas por IA
 *
 * Muestra recomendaciones accionables para mejorar el workflow
 */
export function SuggestionsPanel({ suggestions = [], isLoading, onApplySuggestion }) {
  const [expandedSuggestion, setExpandedSuggestion] = useState(null)

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500" />
            Sugerencias de Optimización
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-100 rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (suggestions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500" />
            Sugerencias de Optimización
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Lightbulb className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-sm text-gray-500">
              No hay sugerencias disponibles en este momento.
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Las sugerencias se generan basándose en el análisis de tu workflow.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-500" />
            Sugerencias de Optimización
            <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">
              AI
            </Badge>
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {suggestions.length} sugerencias
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions.map((suggestion, index) => (
          <SuggestionItem
            key={suggestion.id || index}
            suggestion={suggestion}
            isExpanded={expandedSuggestion === index}
            onToggle={() => setExpandedSuggestion(
              expandedSuggestion === index ? null : index
            )}
            onApply={() => onApplySuggestion?.(suggestion)}
          />
        ))}
      </CardContent>
    </Card>
  )
}

function SuggestionItem({ suggestion, isExpanded, onToggle, onApply }) {
  const categoryConfig = getCategoryConfig(suggestion.category)
  const priorityConfig = getPriorityConfig(suggestion.priority)

  return (
    <div className={`
      border rounded-lg transition-all
      ${isExpanded ? 'ring-2 ring-purple-200' : 'hover:border-purple-200'}
    `}>
      {/* Header */}
      <div
        className="p-4 cursor-pointer"
        onClick={onToggle}
      >
        <div className="flex items-start gap-3">
          {/* Icono de categoría */}
          <div className={`
            p-2 rounded-lg flex-shrink-0
            ${categoryConfig.bg}
          `}>
            <categoryConfig.icon className={`w-4 h-4 ${categoryConfig.color}`} />
          </div>

          {/* Contenido principal */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-medium text-sm">{suggestion.title}</h4>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                  {suggestion.summary}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge
                  variant="outline"
                  className={`text-xs ${priorityConfig.className}`}
                >
                  {priorityConfig.label}
                </Badge>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                )}
              </div>
            </div>

            {/* Métricas de impacto */}
            {suggestion.impact && (
              <div className="flex items-center gap-4 mt-2">
                {suggestion.impact.timeReduction && (
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <Clock className="w-3 h-3" />
                    <span>-{suggestion.impact.timeReduction}% tiempo</span>
                  </div>
                )}
                {suggestion.impact.throughputIncrease && (
                  <div className="flex items-center gap-1 text-xs text-blue-600">
                    <TrendingUp className="w-3 h-3" />
                    <span>+{suggestion.impact.throughputIncrease}% throughput</span>
                  </div>
                )}
                {suggestion.impact.issuesAffected && (
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Target className="w-3 h-3" />
                    <span>{suggestion.impact.issuesAffected} issues</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contenido expandido */}
      {isExpanded && (
        <div className="px-4 pb-4 border-t pt-4 bg-gray-50/50">
          {/* Descripción completa */}
          {suggestion.description && (
            <div className="mb-4">
              <h5 className="text-xs font-medium text-gray-700 mb-1">Análisis</h5>
              <p className="text-sm text-gray-600">{suggestion.description}</p>
            </div>
          )}

          {/* Pasos de implementación */}
          {suggestion.steps && suggestion.steps.length > 0 && (
            <div className="mb-4">
              <h5 className="text-xs font-medium text-gray-700 mb-2">
                Pasos recomendados
              </h5>
              <div className="space-y-2">
                {suggestion.steps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm">
                    <div className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-purple-600">
                        {idx + 1}
                      </span>
                    </div>
                    <span className="text-gray-600">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Estados/transiciones afectadas */}
          {suggestion.affectedStates && suggestion.affectedStates.length > 0 && (
            <div className="mb-4">
              <h5 className="text-xs font-medium text-gray-700 mb-2">
                Estados afectados
              </h5>
              <div className="flex flex-wrap gap-2">
                {suggestion.affectedStates.map((state, idx) => (
                  <Badge key={idx} variant="secondary" className="text-xs">
                    {state}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Riesgo */}
          {suggestion.risk && (
            <div className="mb-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-xs font-medium text-amber-700">
                    Consideraciones
                  </h5>
                  <p className="text-xs text-amber-600 mt-0.5">
                    {suggestion.risk}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Acciones */}
          <div className="flex items-center justify-between pt-2">
            <div className="text-xs text-gray-400">
              Confianza: {suggestion.confidence || 85}%
            </div>
            {suggestion.actionable && onApply && (
              <Button
                size="sm"
                className="bg-purple-600 hover:bg-purple-700"
                onClick={(e) => {
                  e.stopPropagation()
                  onApply()
                }}
              >
                <Zap className="w-3 h-3 mr-1" />
                Aplicar sugerencia
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function getCategoryConfig(category) {
  const configs = {
    bottleneck: {
      icon: AlertTriangle,
      color: 'text-red-500',
      bg: 'bg-red-100'
    },
    efficiency: {
      icon: Zap,
      color: 'text-amber-500',
      bg: 'bg-amber-100'
    },
    workflow: {
      icon: ArrowRight,
      color: 'text-blue-500',
      bg: 'bg-blue-100'
    },
    team: {
      icon: Users,
      color: 'text-green-500',
      bg: 'bg-green-100'
    },
    process: {
      icon: Target,
      color: 'text-purple-500',
      bg: 'bg-purple-100'
    }
  }

  return configs[category] || {
    icon: Lightbulb,
    color: 'text-gray-500',
    bg: 'bg-gray-100'
  }
}

function getPriorityConfig(priority) {
  const configs = {
    critical: {
      label: 'Crítica',
      className: 'border-red-300 text-red-600 bg-red-50'
    },
    high: {
      label: 'Alta',
      className: 'border-orange-300 text-orange-600 bg-orange-50'
    },
    medium: {
      label: 'Media',
      className: 'border-yellow-300 text-yellow-600 bg-yellow-50'
    },
    low: {
      label: 'Baja',
      className: 'border-gray-300 text-gray-600 bg-gray-50'
    }
  }

  return configs[priority] || configs.medium
}

export default SuggestionsPanel

import React, { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
  Sparkles,
  Play,
  Loader2,
  Check,
  X
} from 'lucide-react'
import { useExecuteAction } from '@/hooks/useWorkflowAnalysis'

/**
 * Panel de sugerencias de optimización generadas por IA
 *
 * Muestra recomendaciones accionables para mejorar el workflow
 */
export function SuggestionsPanel({ suggestions = [], isLoading, onApplySuggestion }) {
  const [expandedSuggestion, setExpandedSuggestion] = useState(null)
  const [executedSuggestions, setExecutedSuggestions] = useState({}) // { suggestionId: 'success' | 'error' }
  const { execute, executing } = useExecuteAction()
  const [executingId, setExecutingId] = useState(null)
  const prevSuggestionsRef = useRef(null)

  // Generar ID estable basado en el contenido de la sugerencia
  const getStableId = (suggestion, index) => {
    const tool = suggestion.mcpAction?.tool || 'manual'
    const category = suggestion.category || 'general'

    if (suggestion.mcpAction?.params?.issue_key) {
      return `${tool}-${suggestion.mcpAction.params.issue_key}-${index}`
    }
    if (suggestion.mcpAction?.params?.updates?.length) {
      const keys = suggestion.mcpAction.params.updates.map(u => u.issue_key).join('-')
      return `${tool}-batch-${keys}-${index}`
    }
    // Fallback: usar categoría + título + index para garantizar unicidad
    const titleSlug = (suggestion.title || '').slice(0, 20).replace(/\s+/g, '-')
    return `${category}-${titleSlug}-${index}`
  }

  // Limpiar estado de ejecución cuando las sugerencias cambian significativamente
  useEffect(() => {
    if (!suggestions || suggestions.length === 0) return

    // Generar firma de las sugerencias actuales
    const currentSignature = suggestions.map((s, i) => getStableId(s, i)).join('|')
    const prevSignature = prevSuggestionsRef.current

    // Si las sugerencias cambiaron, limpiar el estado de ejecución
    if (prevSignature && prevSignature !== currentSignature) {
      console.log('[SuggestionsPanel] Sugerencias cambiaron, limpiando estado de ejecución')
      setExecutedSuggestions({})
      setExpandedSuggestion(null)
    }

    prevSuggestionsRef.current = currentSignature
  }, [suggestions])

  // Modal de confirmación
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    suggestion: null
  })

  // Modal de selección de transición
  const [transitionModal, setTransitionModal] = useState({
    open: false,
    issueKey: null,
    options: []
  })

  // Modal de selección de usuario (assignee)
  const [assigneeModal, setAssigneeModal] = useState({
    open: false,
    issueKeys: [],
    options: [],
    originalUpdates: []
  })

  const handleExecuteAction = async (suggestion, stableId) => {
    if (!suggestion.mcpAction) return

    setExecutingId(stableId)
    setConfirmModal({ open: false, suggestion: null })

    const result = await execute(suggestion.mcpAction, {
      onSuccess: () => {
        setExecutedSuggestions(prev => ({ ...prev, [stableId]: 'success' }))
      },
      onError: () => {
        setExecutedSuggestions(prev => ({ ...prev, [stableId]: 'error' }))
      },
      onRequiresSelection: (result) => {
        if (result.selectionType === 'assignee') {
          setAssigneeModal({
            open: true,
            issueKeys: result.issueKeys || [],
            options: result.options || [],
            originalUpdates: result.originalUpdates || [],
            stableId
          })
        } else {
          // Transición
          setTransitionModal({
            open: true,
            issueKey: result.issue_key,
            options: result.options || []
          })
        }
      }
    })

    setExecutingId(null)
    return result
  }

  const openConfirmModal = (suggestion) => {
    setConfirmModal({ open: true, suggestion })
  }

  // Handler para cuando se selecciona un usuario del modal
  const handleAssigneeSelect = async (user) => {
    const { issueKeys, originalUpdates, stableId } = assigneeModal

    console.log('[SuggestionsPanel] handleAssigneeSelect called with user:', user)
    console.log('[SuggestionsPanel] issueKeys:', issueKeys)
    console.log('[SuggestionsPanel] originalUpdates:', originalUpdates)

    // Actualizar los updates con el accountId real del usuario seleccionado
    const updatedUpdates = originalUpdates.map(update => {
      if (issueKeys.includes(update.issue_key)) {
        return {
          ...update,
          fields: {
            ...update.fields,
            assignee: user.accountId  // Usar accountId en lugar del placeholder
          }
        }
      }
      return update
    })

    console.log('[SuggestionsPanel] updatedUpdates:', updatedUpdates)

    setAssigneeModal({ open: false, issueKeys: [], options: [], originalUpdates: [] })
    setExecutingId(stableId)

    // Ejecutar batch_update con los usuarios reales
    const action = {
      tool: 'batch_update',
      params: { updates: updatedUpdates }
    }
    console.log('[SuggestionsPanel] Executing action:', action)

    const result = await execute(action, {
      onSuccess: () => {
        console.log('[SuggestionsPanel] Action succeeded')
        setExecutedSuggestions(prev => ({ ...prev, [stableId]: 'success' }))
      },
      onError: () => {
        console.log('[SuggestionsPanel] Action failed')
        setExecutedSuggestions(prev => ({ ...prev, [stableId]: 'error' }))
      }
    })

    console.log('[SuggestionsPanel] Execute result:', result)
    setExecutingId(null)
    return result
  }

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
        {suggestions.map((suggestion, index) => {
          const stableId = getStableId(suggestion, index)
          return (
            <SuggestionItem
              key={stableId}
              suggestion={suggestion}
              stableId={stableId}
              isExpanded={expandedSuggestion === stableId}
              onToggle={() => setExpandedSuggestion(
                expandedSuggestion === stableId ? null : stableId
              )}
              onApply={() => onApplySuggestion?.(suggestion)}
              onExecuteAction={() => handleExecuteAction(suggestion, stableId)}
              onOpenConfirmModal={() => openConfirmModal({ ...suggestion, stableId })}
              isExecuting={executingId === stableId}
              executionStatus={executedSuggestions[stableId]}
            />
          )
        })}

        {/* Modal de confirmación */}
        <Dialog open={confirmModal.open} onOpenChange={(open) => setConfirmModal({ ...confirmModal, open })}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Play className="w-5 h-5 text-blue-600" />
                Confirmar acción
              </DialogTitle>
              <DialogDescription className="pt-2">
                ¿Estás seguro de ejecutar esta acción?
              </DialogDescription>
            </DialogHeader>

            {confirmModal.suggestion && (
              <div className="py-4">
                <div className="p-3 bg-gray-50 rounded-lg border">
                  <h4 className="font-medium text-sm mb-1">{confirmModal.suggestion.title}</h4>
                  <p className="text-sm text-gray-600">
                    {confirmModal.suggestion.mcpAction?.description || confirmModal.suggestion.summary}
                  </p>
                </div>

                {confirmModal.suggestion.mcpAction?.tool && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                    <Badge variant="outline" className="text-xs">
                      {confirmModal.suggestion.mcpAction.tool}
                    </Badge>
                  </div>
                )}
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => setConfirmModal({ open: false, suggestion: null })}
              >
                Cancelar
              </Button>
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() => handleExecuteAction(confirmModal.suggestion, confirmModal.suggestion?.stableId)}
              >
                <Play className="w-4 h-4 mr-2" />
                Ejecutar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal de selección de transición */}
        <Dialog open={transitionModal.open} onOpenChange={(open) => setTransitionModal({ ...transitionModal, open })}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ArrowRight className="w-5 h-5 text-amber-600" />
                Seleccionar transición
              </DialogTitle>
              <DialogDescription>
                Se requiere seleccionar una transición para <strong>{transitionModal.issueKey}</strong>
              </DialogDescription>
            </DialogHeader>

            <div className="py-4 space-y-2">
              {transitionModal.options.map((option, idx) => (
                <Button
                  key={idx}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    // TODO: Ejecutar transición seleccionada
                    console.log('Transición seleccionada:', option)
                    setTransitionModal({ open: false, issueKey: null, options: [] })
                  }}
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  {option.name}
                </Button>
              ))}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setTransitionModal({ open: false, issueKey: null, options: [] })}
              >
                Cancelar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal de selección de usuario (assignee) */}
        <Dialog open={assigneeModal.open} onOpenChange={(open) => setAssigneeModal({ ...assigneeModal, open })}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                Seleccionar usuario
              </DialogTitle>
              <DialogDescription>
                Selecciona un usuario para asignar a {assigneeModal.issueKeys?.length || 0} issue(s):
                <span className="block mt-1 text-xs font-mono">
                  {assigneeModal.issueKeys?.join(', ')}
                </span>
              </DialogDescription>
            </DialogHeader>

            <div className="py-4 space-y-2 max-h-64 overflow-y-auto">
              {assigneeModal.options?.length > 0 ? (
                assigneeModal.options.map((user, idx) => (
                  <Button
                    key={user.accountId || idx}
                    variant="outline"
                    className="w-full justify-start gap-3"
                    onClick={() => handleAssigneeSelect(user)}
                  >
                    {user.avatarUrl && (
                      <img
                        src={user.avatarUrl}
                        alt={user.displayName}
                        className="w-6 h-6 rounded-full"
                      />
                    )}
                    <div className="text-left">
                      <div className="font-medium">{user.displayName}</div>
                      {user.emailAddress && (
                        <div className="text-xs text-gray-500">{user.emailAddress}</div>
                      )}
                    </div>
                  </Button>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">
                  No se encontraron usuarios asignables
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setAssigneeModal({ open: false, issueKeys: [], options: [], originalUpdates: [] })}
              >
                Cancelar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}

function SuggestionItem({
  suggestion,
  stableId,
  isExpanded,
  onToggle,
  onApply,
  onExecuteAction,
  onOpenConfirmModal,
  isExecuting,
  executionStatus
}) {
  const categoryConfig = getCategoryConfig(suggestion.category)
  const priorityConfig = getPriorityConfig(suggestion.priority)
  const hasAutomatedAction = suggestion.automatable && suggestion.mcpAction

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

            {/* Métricas de impacto y badges */}
            <div className="flex items-center gap-4 mt-2 flex-wrap">
              {/* Badge de automatizable */}
              {hasAutomatedAction && (
                <Badge
                  variant="outline"
                  className="text-xs border-blue-300 text-blue-600 bg-blue-50"
                >
                  <Play className="w-2.5 h-2.5 mr-1" />
                  Automatizable
                </Badge>
              )}

              {/* Badge de ejecutado */}
              {executionStatus === 'success' && (
                <Badge
                  variant="outline"
                  className="text-xs border-green-300 text-green-600 bg-green-50"
                >
                  <Check className="w-2.5 h-2.5 mr-1" />
                  Ejecutado
                </Badge>
              )}

              {/* Métricas de impacto */}
              {suggestion.impact?.timeReduction && (
                <div className="flex items-center gap-1 text-xs text-green-600">
                  <Clock className="w-3 h-3" />
                  <span>-{suggestion.impact.timeReduction}% tiempo</span>
                </div>
              )}
              {suggestion.impact?.throughputIncrease && (
                <div className="flex items-center gap-1 text-xs text-blue-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>+{suggestion.impact.throughputIncrease}% throughput</span>
                </div>
              )}
              {suggestion.impact?.issuesAffected && (
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Target className="w-3 h-3" />
                  <span>{suggestion.impact.issuesAffected} issues</span>
                </div>
              )}
            </div>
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

          {/* Acción automatizada */}
          {hasAutomatedAction && (
            <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-2">
                <Play className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h5 className="text-xs font-medium text-blue-700">
                    Acción automatizable
                  </h5>
                  <p className="text-xs text-blue-600 mt-0.5">
                    {suggestion.mcpAction.description || `Ejecutar: ${suggestion.mcpAction.tool}`}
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
            <div className="flex items-center gap-2">
              {/* Botón de ejecutar acción automática */}
              {hasAutomatedAction && (
                <Button
                  size="sm"
                  variant={executionStatus === 'success' ? 'outline' : 'default'}
                  className={
                    executionStatus === 'success'
                      ? 'border-green-500 text-green-600 bg-green-50'
                      : executionStatus === 'error'
                      ? 'border-red-500 text-red-600 bg-red-50'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }
                  disabled={isExecuting || executionStatus === 'success'}
                  onClick={(e) => {
                    e.stopPropagation()
                    onOpenConfirmModal(suggestion)
                  }}
                >
                  {isExecuting ? (
                    <>
                      <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      Ejecutando...
                    </>
                  ) : executionStatus === 'success' ? (
                    <>
                      <Check className="w-3 h-3 mr-1" />
                      Ejecutado
                    </>
                  ) : executionStatus === 'error' ? (
                    <>
                      <X className="w-3 h-3 mr-1" />
                      Error - Reintentar
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3 mr-1" />
                      Ejecutar acción
                    </>
                  )}
                </Button>
              )}

              {/* Botón de aplicar manualmente */}
              {suggestion.actionable && onApply && !hasAutomatedAction && (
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

import { useState, useEffect, useCallback, useRef } from 'react'
import { workflowService } from '@/services/workflowService'
import { useWorkflowContext } from '@/lib/WorkflowContext'

/**
 * Hook para obtener y gestionar el análisis de workflow de Jira
 * Conecta con el endpoint del backend /api/jira/workflow/analysis
 *
 * @param {string} projectKey - Key del proyecto de Jira
 * @param {string} sprintId - ID del sprint (opcional)
 * @param {Object} options - Opciones adicionales
 * @param {boolean} options.includeSuggestions - Incluir sugerencias de IA (default: true)
 * @param {boolean} options.autoFetch - Fetch automático al montar (default: true)
 * @param {string} options.siteId - ID del sitio de Jira (para evitar race conditions)
 * @returns {Object} { data, loading, error, refetch, ... }
 *
 * @example
 * const { data, loading, error, refetch, bottlenecks } = useWorkflowAnalysis('AION', '123', { siteId: 'xxx' })
 *
 * // data.workflow.nodes - Nodos del grafo
 * // data.workflow.edges - Conexiones
 * // data.workflow.metrics - Métricas calculadas
 * // data.bottlenecks - Cuellos de botella detectados
 * // data.suggestions - Sugerencias de IA
 */
export function useWorkflowAnalysis(projectKey, sprintId = null, options = {}) {
  const { includeSuggestions = true, autoFetch = true, siteId = null } = options

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(autoFetch)
  const [error, setError] = useState(null)

  // Conectar con WorkflowContext para refetch automatico
  const { registerRefetchCallback, updateWorkflowData } = useWorkflowContext()

  const fetchWorkflowAnalysis = useCallback(async () => {
    if (!projectKey) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      console.log('[useWorkflowAnalysis] Fetching for project:', projectKey, 'sprint:', sprintId, 'siteId:', siteId)

      const result = await workflowService.getWorkflowAnalysis(
        projectKey,
        sprintId,
        includeSuggestions,
        siteId // Pasar siteId explícitamente para evitar race conditions
      )

      console.log('[useWorkflowAnalysis] Result:', result.meta)

      if (!result.ok) {
        throw new Error(result.error || 'Error al cargar análisis')
      }

      setData(result)
    } catch (err) {
      console.error('Error fetching workflow analysis:', err)
      setError(err.message || 'Error al cargar análisis de workflow')
    } finally {
      setLoading(false)
    }
  }, [projectKey, sprintId, includeSuggestions, siteId])

  useEffect(() => {
    if (autoFetch) {
      fetchWorkflowAnalysis()
    }
  }, [fetchWorkflowAnalysis, autoFetch])

  // Registrar callback para refetch desde WorkflowContext
  useEffect(() => {
    const unsubscribe = registerRefetchCallback((reason) => {
      console.log('[useWorkflowAnalysis] Refetch triggered by:', reason)
      fetchWorkflowAnalysis()
    })
    return unsubscribe
  }, [registerRefetchCallback, fetchWorkflowAnalysis])

  // Actualizar WorkflowContext cuando cambian los datos
  useEffect(() => {
    if (data?.workflow) {
      updateWorkflowData(data)
    }
  }, [data, updateWorkflowData])

  // Extraer bottlenecks del análisis
  const bottlenecks = data?.bottlenecks || []
  const criticalBottlenecks = bottlenecks.filter(b => b.severity === 'critical')
  const highBottlenecks = bottlenecks.filter(b => b.severity === 'high')

  return {
    // Datos principales
    data,
    loading,
    error,
    refetch: fetchWorkflowAnalysis,

    // Acceso directo a partes comunes
    workflow: data?.workflow || null,
    nodes: data?.workflow?.nodes || [],
    edges: data?.workflow?.edges || [],
    metrics: data?.workflow?.metrics || null,
    bottlenecks,
    suggestions: data?.suggestions || [],
    meta: data?.meta || null,

    // Helpers útiles
    hasData: !!data?.ok,
    hasBottlenecks: bottlenecks.length > 0,
    hasCriticalBottlenecks: criticalBottlenecks.length > 0,
    criticalBottlenecks,
    highBottlenecks,
    hasSuggestions: (data?.suggestions?.length || 0) > 0,
    issuesAnalyzed: data?.meta?.issuesAnalyzed || 0,
    analyzedAt: data?.meta?.analyzedAt || null
  }
}

/**
 * Hook para gestionar el flujo óptimo de un proyecto
 *
 * @param {string} projectKey - Key del proyecto de Jira
 * @returns {Object} { optimalFlow, loading, error, refetch, save, suggest, compare }
 *
 * @example
 * const { optimalFlow, save, suggest, compare, comparison } = useOptimalFlow('AION')
 *
 * // Guardar flujo óptimo
 * await save({ states: [...], targetMetrics: {...} })
 *
 * // Sugerir con IA
 * const proposal = await suggest()
 *
 * // Comparar con actual
 * await compare()
 * // comparison.deviations - Desviaciones encontradas
 */
export function useOptimalFlow(projectKey) {
  const [optimalFlow, setOptimalFlow] = useState(null)
  const [comparison, setComparison] = useState(null)
  const [proposal, setProposal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [suggesting, setSuggesting] = useState(false)
  const [comparing, setComparing] = useState(false)
  const [error, setError] = useState(null)

  // Fetch flujo óptimo guardado
  const fetchOptimalFlow = useCallback(async () => {
    if (!projectKey) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const result = await workflowService.getOptimalFlow(projectKey)

      if (result.ok) {
        setOptimalFlow(result.optimalFlow)
      } else {
        throw new Error(result.error)
      }
    } catch (err) {
      console.error('Error fetching optimal flow:', err)
      setError(err.message || 'Error al cargar flujo óptimo')
    } finally {
      setLoading(false)
    }
  }, [projectKey])

  // Guardar flujo óptimo
  const save = useCallback(async ({ name, states, targetMetrics }) => {
    if (!projectKey) return null

    try {
      setSaving(true)
      setError(null)

      const result = await workflowService.saveOptimalFlow({
        projectKey,
        name,
        states,
        targetMetrics
      })

      if (result.ok) {
        setOptimalFlow(result.optimalFlow)
        return result.optimalFlow
      } else {
        throw new Error(result.error)
      }
    } catch (err) {
      console.error('Error saving optimal flow:', err)
      setError(err.message || 'Error al guardar flujo óptimo')
      throw err
    } finally {
      setSaving(false)
    }
  }, [projectKey])

  // Sugerir flujo óptimo con IA
  const suggest = useCallback(async () => {
    if (!projectKey) return null

    try {
      setSuggesting(true)
      setError(null)

      const result = await workflowService.suggestOptimalFlow(projectKey)

      if (result.ok) {
        setProposal(result)
        return result
      } else {
        throw new Error(result.error)
      }
    } catch (err) {
      console.error('Error suggesting optimal flow:', err)
      setError(err.message || 'Error al generar propuesta')
      throw err
    } finally {
      setSuggesting(false)
    }
  }, [projectKey])

  // Comparar con flujo óptimo
  const compare = useCallback(async () => {
    if (!projectKey) return null

    try {
      setComparing(true)
      setError(null)

      const result = await workflowService.compareOptimalFlow(projectKey)

      if (result.ok) {
        setComparison(result)
        return result
      } else {
        throw new Error(result.error)
      }
    } catch (err) {
      // 404 = no hay flujo óptimo guardado, no es error
      if (err.message?.includes('No hay flujo óptimo')) {
        setComparison(null)
        return null
      }
      console.error('Error comparing optimal flow:', err)
      setError(err.message || 'Error al comparar workflows')
      throw err
    } finally {
      setComparing(false)
    }
  }, [projectKey])

  // Fetch inicial
  useEffect(() => {
    fetchOptimalFlow()
  }, [fetchOptimalFlow])

  return {
    // Datos
    optimalFlow,
    comparison,
    proposal,

    // Estados de carga
    loading,
    saving,
    suggesting,
    comparing,
    error,

    // Acciones
    refetch: fetchOptimalFlow,
    save,
    suggest,
    compare,

    // Helpers
    hasOptimalFlow: !!optimalFlow,
    hasComparison: !!comparison,
    hasProposal: !!proposal,
    isOnTrack: comparison?.summary?.onTrack ?? null,
    deviations: comparison?.deviations || [],
    criticalDeviations: comparison?.summary?.criticalDeviations || 0
  }
}

/**
 * Hook para ejecutar acciones automatizadas de sugerencias
 *
 * @returns {Object} { execute, executing, lastResult, error, reset }
 *
 * @example
 * const { execute, executing, lastResult, error } = useExecuteAction()
 *
 * // Ejecutar acción de una sugerencia
 * const handleExecute = async (suggestion) => {
 *   if (!suggestion.mcpAction) return
 *
 *   const result = await execute(suggestion.mcpAction)
 *   if (result.ok) {
 *     toast.success('Acción ejecutada correctamente')
 *     refetchWorkflow() // Actualizar datos
 *   }
 * }
 *
 * // Si requiere selección (ej: transition_id)
 * if (result.requiresSelection) {
 *   // Mostrar opciones al usuario
 *   setTransitionOptions(result.options)
 * }
 */
export function useExecuteAction() {
  const [executing, setExecuting] = useState(false)
  const [lastResult, setLastResult] = useState(null)
  const [error, setError] = useState(null)
  const abortControllerRef = useRef(null)

  // Conectar con WorkflowContext para refetch después de ejecutar
  const { triggerRefetch } = useWorkflowContext()

  const execute = useCallback(async (action, options = {}) => {
    const { autoRefetch = false, onSuccess, onError, onRequiresSelection } = options

    if (!action || !action.tool) {
      setError('Acción inválida: falta tool')
      return { ok: false, error: 'Acción inválida' }
    }

    try {
      setExecuting(true)
      setError(null)

      const result = await workflowService.executeAction(action)
      setLastResult(result)

      // Si requiere selección del usuario (ej: elegir transición)
      if (result.requiresSelection) {
        onRequiresSelection?.(result)
        return result
      }

      if (result.ok) {
        onSuccess?.(result)

        // Refetch automático para actualizar el análisis
        if (autoRefetch) {
          setTimeout(() => {
            triggerRefetch?.('action_executed')
          }, 500)
        }
      } else {
        setError(result.error || 'Error al ejecutar acción')
        onError?.(result)
      }

      return result

    } catch (err) {
      console.error('Error executing action:', err)
      const errorMsg = err.message || 'Error al ejecutar acción'
      setError(errorMsg)
      onError?.({ ok: false, error: errorMsg })
      return { ok: false, error: errorMsg }

    } finally {
      setExecuting(false)
    }
  }, [triggerRefetch])

  // Ejecutar acción con confirmación previa
  const executeWithConfirmation = useCallback(async (action, confirmMessage, options = {}) => {
    const confirmed = window.confirm(
      confirmMessage || `¿Ejecutar acción "${action.description || action.tool}"?`
    )

    if (!confirmed) {
      return { ok: false, cancelled: true }
    }

    return execute(action, options)
  }, [execute])

  // Ejecutar batch de acciones
  const executeBatch = useCallback(async (actions, options = {}) => {
    const results = []
    const errors = []

    for (const action of actions) {
      const result = await execute(action, { ...options, autoRefetch: false })

      if (result.ok) {
        results.push(result)
      } else {
        errors.push({ action, error: result.error })
      }
    }

    // Refetch una vez al final
    if (options.autoRefetch !== false) {
      triggerRefetch?.('batch_actions_executed')
    }

    return {
      ok: errors.length === 0,
      results,
      errors,
      message: `${results.length} acciones exitosas, ${errors.length} errores`
    }
  }, [execute, triggerRefetch])

  const reset = useCallback(() => {
    setLastResult(null)
    setError(null)
  }, [])

  return {
    // Acciones
    execute,
    executeWithConfirmation,
    executeBatch,
    reset,

    // Estado
    executing,
    lastResult,
    error,

    // Helpers
    isSuccess: lastResult?.ok === true,
    isError: !!error,
    requiresSelection: lastResult?.requiresSelection || false,
    selectionOptions: lastResult?.options || []
  }
}

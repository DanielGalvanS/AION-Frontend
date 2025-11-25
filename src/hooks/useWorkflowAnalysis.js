import { useState, useCallback, useEffect } from 'react'
import { workflowService } from '@/services/api/workflowService'

/**
 * Hook para análisis de workflows de Jira
 *
 * @param {string} projectKey - Key del proyecto Jira
 * @param {Object} options - Opciones de filtro
 *
 * @example
 * const {
 *   graph,
 *   bottlenecks,
 *   suggestions,
 *   loadAnalysis,
 *   askQuestion
 * } = useWorkflowAnalysis('ABC', { dateFrom: '2024-01-01' })
 */
export function useWorkflowAnalysis(projectKey, options = {}) {
  const [graph, setGraph] = useState(null)
  const [bottlenecks, setBottlenecks] = useState([])
  const [timeMetrics, setTimeMetrics] = useState(null)
  const [cycleVariability, setCycleVariability] = useState(null)
  const [suggestions, setSuggestions] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  /**
   * Carga el análisis completo del workflow
   */
  const loadAnalysis = useCallback(async (opts = options) => {
    if (!projectKey) return

    setIsLoading(true)
    setError(null)

    try {
      // Cargar en paralelo para mejor performance
      const [graphData, bottleneckData, metricsData, variabilityData] = await Promise.all([
        workflowService.getWorkflowGraph(projectKey),
        workflowService.detectBottlenecks(projectKey, opts),
        workflowService.getTimeMetrics(projectKey, opts),
        workflowService.getCycleTimeVariability(projectKey, opts)
      ])

      setGraph(graphData)
      setBottlenecks(bottleneckData.bottlenecks || [])
      setTimeMetrics(metricsData)
      setCycleVariability(variabilityData)
    } catch (err) {
      setError(err.message || 'Error al cargar análisis')
    } finally {
      setIsLoading(false)
    }
  }, [projectKey, options])

  /**
   * Obtiene sugerencias de optimización de la IA
   */
  const loadSuggestions = useCallback(async () => {
    if (!projectKey) return

    try {
      const data = await workflowService.getAISuggestions(projectKey)
      setSuggestions(data.suggestions || [])
      return data.suggestions
    } catch (err) {
      console.error('Error loading suggestions:', err)
      return []
    }
  }, [projectKey])

  /**
   * Pregunta a la IA sobre el workflow
   */
  const askQuestion = useCallback(async (question) => {
    if (!projectKey) {
      throw new Error('No project selected')
    }

    setIsLoading(true)
    try {
      const answer = await workflowService.askAboutWorkflow(projectKey, question)
      return answer
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [projectKey])

  /**
   * Compara con otro período
   */
  const comparePeriods = useCallback(async (period1, period2) => {
    if (!projectKey) return null

    setIsLoading(true)
    try {
      const comparison = await workflowService.compareWorkflows(projectKey, period1, period2)
      return comparison
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [projectKey])

  /**
   * Recarga solo el grafo
   */
  const refreshGraph = useCallback(async () => {
    if (!projectKey) return
    try {
      const data = await workflowService.getWorkflowGraph(projectKey)
      setGraph(data)
    } catch (err) {
      console.error('Error refreshing graph:', err)
    }
  }, [projectKey])

  // Auto-load cuando cambia el proyecto
  useEffect(() => {
    if (projectKey) {
      loadAnalysis()
    }
  }, [projectKey])

  return {
    // Estado
    graph,
    bottlenecks,
    timeMetrics,
    cycleVariability,
    suggestions,
    isLoading,
    error,

    // Acciones
    loadAnalysis,
    loadSuggestions,
    askQuestion,
    comparePeriods,
    refreshGraph,

    // Helpers
    hasData: !!graph,
    hasBottlenecks: bottlenecks.length > 0,
    hasSuggestions: suggestions.length > 0,

    // Métricas calculadas
    avgCycleTime: timeMetrics?.avgCycleTime,
    totalIssuesAnalyzed: timeMetrics?.totalIssues
  }
}

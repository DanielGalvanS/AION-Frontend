import { useState, useEffect, useCallback } from 'react'
import { workflowService } from '@/services/workflowService'

/**
 * Hook para obtener y gestionar el análisis de workflow de Jira
 * Conecta con el nuevo endpoint del backend /api/jira/workflow/analysis
 *
 * @param {string} projectKey - Key del proyecto de Jira
 * @param {string} sprintId - ID del sprint (opcional)
 * @returns {Object} { data, loading, error, refetch }
 *
 * @example
 * const { data, loading, error, refetch } = useWorkflowAnalysis('AION', '123')
 *
 * // data.workflow.nodes - Nodos del grafo
 * // data.workflow.edges - Conexiones
 * // data.workflow.metrics - Métricas calculadas
 * // data.suggestions - Sugerencias de IA (vacío por ahora)
 */
export function useWorkflowAnalysis(projectKey, sprintId = null) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchWorkflowAnalysis = useCallback(async () => {
    if (!projectKey) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const result = await workflowService.getWorkflowAnalysis(
        projectKey,
        sprintId
      )

      setData(result)
    } catch (err) {
      console.error('Error fetching workflow analysis:', err)
      setError(err.message || 'Error al cargar análisis de workflow')
    } finally {
      setLoading(false)
    }
  }, [projectKey, sprintId])

  useEffect(() => {
    fetchWorkflowAnalysis()
  }, [fetchWorkflowAnalysis])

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
    suggestions: data?.suggestions || [],
    sprint: data?.sprint || null,

    // Helpers útiles
    hasData: !!data,
    hasBottlenecks: data?.workflow?.nodes?.some(n => n.isBottleneck) || false,
    hasSuggestions: (data?.suggestions?.length || 0) > 0,
    totalIssues: data?.meta?.totalIssues || 0,
    analyzedAt: data?.meta?.analyzedAt || null
  }
}

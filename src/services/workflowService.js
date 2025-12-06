import { api } from '@/lib/apiClient'

/**
 * Workflow Analysis Service
 * Conecta con el backend para obtener análisis de workflow de Jira
 */
export const workflowService = {
  /**
   * Obtiene el análisis de workflow de un proyecto
   * @param {string} projectKey - Key del proyecto (ej: "AION", "PROJ")
   * @param {string} sprintId - ID del sprint específico (opcional)
   * @param {boolean} includeSuggestions - Incluir sugerencias de IA (default: true)
   * @param {string} siteId - ID del sitio de Jira (opcional, para evitar race conditions)
   * @returns {Promise<WorkflowAnalysisResponse>} Análisis completo del workflow
   */
  getWorkflowAnalysis: async (projectKey, sprintId = null, includeSuggestions = true, siteId = null) => {
    const params = { projectKey, includeSuggestions: String(includeSuggestions) }
    if (sprintId) {
      params.sprintId = sprintId
    }
    if (siteId) {
      params.siteId = siteId
    }

    const { data } = await api.get('/api/jira/workflow/analysis', { params })
    return data
  },

  /**
   * Obtiene el flujo óptimo guardado para un proyecto
   * @param {string} projectKey - Key del proyecto
   * @returns {Promise<{ok: boolean, optimalFlow: OptimalFlow|null}>}
   */
  getOptimalFlow: async (projectKey) => {
    const { data } = await api.get('/api/jira/workflow/optimal-flow', {
      params: { projectKey }
    })
    return data
  },

  /**
   * Guarda o actualiza el flujo óptimo de un proyecto
   * @param {Object} payload - Datos del flujo óptimo
   * @param {string} payload.projectKey - Key del proyecto
   * @param {string} payload.name - Nombre del flujo (opcional)
   * @param {Array} payload.states - Estados con targetTimeHours y wipLimit
   * @param {Object} payload.targetMetrics - Métricas objetivo (opcional)
   * @returns {Promise<{ok: boolean, optimalFlow: OptimalFlow}>}
   */
  saveOptimalFlow: async ({ projectKey, name, states, targetMetrics }) => {
    const { data } = await api.post('/api/jira/workflow/optimal-flow', {
      projectKey,
      name,
      states,
      targetMetrics
    })
    return data
  },

  /**
   * Genera una propuesta de flujo óptimo usando IA
   * @param {string} projectKey - Key del proyecto
   * @returns {Promise<SuggestOptimalResponse>}
   */
  suggestOptimalFlow: async (projectKey) => {
    const { data } = await api.post('/api/jira/workflow/suggest-optimal', {
      projectKey
    })
    return data
  },

  /**
   * Compara el estado actual del workflow con el flujo óptimo guardado
   * @param {string} projectKey - Key del proyecto
   * @returns {Promise<CompareOptimalResponse>}
   */
  compareOptimalFlow: async (projectKey) => {
    const { data } = await api.get('/api/jira/workflow/compare-optimal', {
      params: { projectKey }
    })
    return data
  },

  /**
   * Ejecuta una acción automatizada de una sugerencia
   * @param {Object} action - La acción a ejecutar
   * @param {string} action.tool - Herramienta a usar (update_issue, transition_issue, add_comment, batch_update)
   * @param {Object} action.params - Parámetros de la acción
   * @returns {Promise<ExecuteActionResponse>}
   *
   * @example
   * // Actualizar un issue
   * await executeAction({
   *   tool: 'update_issue',
   *   params: { issue_key: 'PROJ-123', priority: 'High' }
   * })
   *
   * // Transicionar un issue
   * await executeAction({
   *   tool: 'transition_issue',
   *   params: { issue_key: 'PROJ-123', transition_id: '31' }
   * })
   *
   * // Agregar comentario
   * await executeAction({
   *   tool: 'add_comment',
   *   params: { issue_key: 'PROJ-123', body: 'Revisado por el equipo' }
   * })
   *
   * // Actualización en lote
   * await executeAction({
   *   tool: 'batch_update',
   *   params: {
   *     updates: [
   *       { issue_key: 'PROJ-1', fields: { priority: 'High' } },
   *       { issue_key: 'PROJ-2', fields: { assignee: 'user@email.com' } }
   *     ]
   *   }
   * })
   */
  executeAction: async (action) => {
    const { data } = await api.post('/api/jira/workflow/execute-action', { action })
    return data
  }
}

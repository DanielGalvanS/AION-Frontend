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
   * @returns {Promise<WorkflowAnalysisResponse>} Análisis completo del workflow
   */
  getWorkflowAnalysis: async (projectKey, sprintId = null, includeSuggestions = true) => {
    const params = { projectKey, includeSuggestions: String(includeSuggestions) }
    if (sprintId) {
      params.sprintId = sprintId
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
  }
}

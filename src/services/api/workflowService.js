import { api } from '@/lib/apiClient'

/**
 * Workflow Service - Análisis de flujos de trabajo de Jira
 */
export const workflowService = {
  /**
   * Obtiene análisis completo de un workflow
   * @param {string} projectKey - Key del proyecto Jira
   * @param {Object} options
   * @param {string} options.dateFrom - Fecha inicio
   * @param {string} options.dateTo - Fecha fin
   * @param {string[]} options.issueTypes - Filtrar por tipos
   */
  analyzeWorkflow: async (projectKey, options = {}) => {
    const { data } = await api.get(`/api/workflows/${projectKey}/analyze`, { params: options })
    return data
  },

  /**
   * Obtiene el grafo del workflow (nodos y transiciones)
   * @param {string} projectKey
   * @returns {Promise<WorkflowGraph>}
   */
  getWorkflowGraph: async (projectKey) => {
    const { data } = await api.get(`/api/workflows/${projectKey}/graph`)
    return data
  },

  /**
   * Detecta cuellos de botella en el workflow
   * @param {string} projectKey
   * @param {Object} options
   */
  detectBottlenecks: async (projectKey, options = {}) => {
    const { data } = await api.get(`/api/workflows/${projectKey}/bottlenecks`, { params: options })
    return data
  },

  /**
   * Obtiene métricas de tiempo por estado
   * @param {string} projectKey
   * @param {Object} options
   */
  getTimeMetrics: async (projectKey, options = {}) => {
    const { data } = await api.get(`/api/workflows/${projectKey}/time-metrics`, { params: options })
    return data
  },

  /**
   * Obtiene variabilidad en tiempos de ciclo
   */
  getCycleTimeVariability: async (projectKey, options = {}) => {
    const { data } = await api.get(`/api/workflows/${projectKey}/cycle-variability`, { params: options })
    return data
  },

  /**
   * Obtiene sugerencias de optimización de la IA
   * @param {string} projectKey
   */
  getAISuggestions: async (projectKey) => {
    const { data } = await api.post(`/api/workflows/${projectKey}/ai-suggestions`)
    return data
  },

  /**
   * Analiza workflow con prompt de lenguaje natural
   * @param {string} projectKey
   * @param {string} question - "¿Por qué los bugs tardan tanto en Code Review?"
   */
  askAboutWorkflow: async (projectKey, question) => {
    const { data } = await api.post(`/api/workflows/${projectKey}/ask`, { question })
    return data
  },

  /**
   * Compara workflows entre dos períodos
   */
  compareWorkflows: async (projectKey, period1, period2) => {
    const { data } = await api.post(`/api/workflows/${projectKey}/compare`, { period1, period2 })
    return data
  }
}

/**
 * @typedef {Object} WorkflowGraph
 * @property {WorkflowNode[]} nodes - Estados del workflow
 * @property {WorkflowEdge[]} edges - Transiciones entre estados
 * @property {Object} metrics - Métricas agregadas
 */

/**
 * @typedef {Object} WorkflowNode
 * @property {string} id - ID del estado
 * @property {string} name - Nombre del estado
 * @property {string} category - 'todo' | 'in_progress' | 'done'
 * @property {number} avgTimeHours - Tiempo promedio en este estado
 * @property {number} issueCount - Issues actualmente en este estado
 * @property {boolean} isBottleneck - Si es cuello de botella
 */

/**
 * @typedef {Object} WorkflowEdge
 * @property {string} source - Estado origen
 * @property {string} target - Estado destino
 * @property {number} transitionCount - Veces que se hizo esta transición
 * @property {number} avgTransitionTime - Tiempo promedio de transición
 */

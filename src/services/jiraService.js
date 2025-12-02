import { api } from '@/lib/apiClient'

/**
 * Jira Service
 * Conecta con Jira a través del backend de AION
 * AION es la capa de IA sobre Jira - Jira es la source of truth
 */
export const jiraService = {
  // ==================== TEST & METADATA ====================

  /**
   * Test de conexión con Jira
   * @returns {Promise} Estado de la conexión y usuario
   */
  testConnection: async () => {
    const { data } = await api.get('/api/jira/test')
    return data
  },

  /**
   * Obtiene metadata del proyecto (statuses, priorities, issueTypes, users)
   * @param {string} projectKey - Key del proyecto (ej: "KAN")
   * @returns {Promise} Metadata completa
   */
  getMetadata: async (projectKey) => {
    const { data } = await api.get('/api/jira/metadata', {
      params: { projectKey }
    })
    return data
  },

  // ==================== PROYECTOS ====================

  /**
   * Obtiene lista de todos los proyectos
   * @returns {Promise} Lista de proyectos
   */
  getProjects: async () => {
    const { data } = await api.get('/api/jira/projects')
    return data
  },

  /**
   * Obtiene un proyecto específico con sus issueTypes
   * @param {string} key - Key del proyecto (ej: "KAN")
   * @returns {Promise} Proyecto con detalles
   */
  getProject: async (key) => {
    const { data } = await api.get(`/api/jira/projects/${key}`)
    return data
  },

  // ==================== ISSUES ====================

  /**
   * Busca issues con filtros - Replica exactamente la vista de Jira
   * @param {Object} params - Filtros de búsqueda
   * @param {string} params.projectKey - Key del proyecto
   * @param {string} params.sprintId - ID del sprint o:
   *   - "backlog": issues sin sprint (réplica del backlog de Jira) - DEFAULT
   *   - "all": todos los issues sin filtro de sprint
   *   - número: issues de un sprint específico
   * @param {string} params.status - Estado del issue
   * @param {string} params.priority - Prioridad
   * @param {string} params.assignee - Asignado (currentUser(), unassigned, o accountId)
   * @param {string} params.issueType - Tipo de issue
   * @param {number} params.maxResults - Límite de resultados (default: 50)
   * @param {number} params.startAt - Offset para paginación
   * @param {string} params.jql - JQL custom para búsquedas avanzadas
   * @returns {Promise} Lista de issues
   */
  getIssues: async (params = {}) => {
    const { data } = await api.get('/api/jira/issues', { params })
    return data
  },

  /**
   * ⭐ NUEVO: Busca issues usando JQL directamente
   * @param {string} jql - Query en formato JQL
   * @param {array} fields - Campos a retornar (opcional)
   * @param {number} maxResults - Máximo de resultados (default: 50)
   * @param {number} startAt - Offset para paginación (default: 0)
   * @returns {Promise} Resultados de la búsqueda
   */
  searchIssues: async (jql, fields = [], maxResults = 50, startAt = 0) => {
    const params = {
      jql,
      maxResults,
      startAt
    }
    
    // Solo agregar fields si tiene contenido
    if (fields && fields.length > 0) {
      params.fields = fields.join(',')
    }
    
    const { data } = await api.get('/api/jira/search', { params })
    return data
  },

  /**
   * Obtiene un issue específico por su key
   * @param {string} key - Key del issue (ej: "KAN-4")
   * @returns {Promise} Issue con todos los detalles
   */
  getIssue: async (key) => {
    const { data } = await api.get(`/api/jira/issues/${key}`)
    return data
  },

  /**
   * Crea un nuevo issue
   * @param {Object} issueData - Datos del issue
   * @param {string} issueData.projectKey - Key del proyecto (requerido)
   * @param {string} issueData.summary - Título del issue (requerido)
   * @param {string} issueData.description - Descripción
   * @param {string} issueData.issueType - Tipo: Task, Bug, Story, Epic (default: Task)
   * @param {string} issueData.priority - Prioridad: Low, Medium, High, Critical
   * @param {string} issueData.assignee - accountId del usuario
   * @param {array} issueData.labels - Labels del issue (opcional)
   * @returns {Promise} Issue creado
   */
  createIssue: async (issueData) => {
    const { data } = await api.post('/api/jira/issues', issueData)
    return data
  },

  /**
   * Actualiza un issue existente
   * @param {string} key - Key del issue (ej: "KAN-4")
   * @param {Object} updates - Campos a actualizar
   * @param {string} updates.summary - Nuevo título
   * @param {string} updates.description - Nueva descripción
   * @param {string} updates.priority - Nueva prioridad
   * @param {string} updates.assignee - accountId para asignar (null para desasignar)
   * @returns {Promise} Confirmación de actualización
   */
  updateIssue: async (key, updates) => {
    const { data } = await api.put(`/api/jira/issues/${key}`, updates)
    return data
  },

  /**
   * Agrega un comentario a un issue
   * @param {string} key - Key del issue (ej: "KAN-4")
   * @param {string} comment - Texto del comentario
   * @returns {Promise} Comentario creado
   */
  addComment: async (key, comment) => {
    const { data } = await api.post(`/api/jira/issues/${key}/comment`, {
      comment
    })
    return data
  },

  // ==================== USUARIOS ====================

  /**
   * Obtiene usuarios asignables a un proyecto
   * @param {string} projectKey - Key del proyecto
   * @param {string} query - Buscar por nombre (opcional)
   * @returns {Promise} Lista de usuarios
   */
  getAssignableUsers: async (projectKey, query = '') => {
    const { data } = await api.get('/api/jira/users/assignable', {
      params: { projectKey, query }
    })
    return data
  },

  // ==================== HELPERS ====================

  /**
   * Helper: Obtiene issues del usuario actual
   * @param {string} projectKey - Key del proyecto
   * @returns {Promise} Issues asignados al usuario actual
   */
  getMyIssues: async (projectKey) => {
    return jiraService.getIssues({
      projectKey,
      assignee: 'currentUser()'
    })
  },

  /**
   * Helper: Obtiene bugs de alta prioridad
   * @param {string} projectKey - Key del proyecto
   * @returns {Promise} Bugs de alta prioridad
   */
  getHighPriorityBugs: async (projectKey) => {
    return jiraService.getIssues({
      projectKey,
      issueType: 'Bug',
      priority: 'High'
    })
  },

  /**
   * Helper: Obtiene issues sin asignar
   * @param {string} projectKey - Key del proyecto
   * @returns {Promise} Issues sin asignar
   */
  getUnassignedIssues: async (projectKey) => {
    return jiraService.getIssues({
      projectKey,
      assignee: 'unassigned'
    })
  },

  // ==================== TRANSITIONS (WORKFLOW) ====================

  /**
   * Obtiene las transiciones disponibles para un issue
   * @param {string} key - Key del issue (ej: "KAN-4")
   * @returns {Promise} Lista de transiciones disponibles
   */
  getTransitions: async (key) => {
    const { data } = await api.get(`/api/jira/issues/${key}/transitions`)
    return data
  },

  /**
   * Ejecuta una transición de workflow en un issue
   * @param {string} key - Key del issue (ej: "KAN-4")
   * @param {string} transitionId - ID de la transición a ejecutar
   * @returns {Promise} Issue actualizado con el nuevo estado
   */
  transitionIssue: async (key, transitionId) => {
    const { data } = await api.post(`/api/jira/issues/${key}/transition`, {
      transitionId
    })
    return data
  }
}
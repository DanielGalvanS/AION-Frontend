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
   * @returns {Promise<WorkflowAnalysisResponse>} Análisis completo del workflow
   */
  getWorkflowAnalysis: async (projectKey, sprintId = null) => {
    const params = { projectKey }
    if (sprintId) {
      params.sprintId = sprintId
    }

    const { data } = await api.get('/api/jira/workflow/analysis', { params })
    return data
  }
}

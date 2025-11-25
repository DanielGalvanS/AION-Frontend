import { api } from '@/lib/apiClient'

/**
 * Report Service - Generación de reportes con IA
 */
export const reportService = {
  /**
   * Genera un reporte basado en criterios
   * @param {Object} criteria
   * @param {string} criteria.type - 'productivity' | 'sprint' | 'issues' | 'custom'
   * @param {string} criteria.dateFrom - Fecha inicio
   * @param {string} criteria.dateTo - Fecha fin
   * @param {string[]} criteria.projects - Keys de proyectos
   * @param {string[]} criteria.metrics - Métricas a incluir
   * @param {string} criteria.groupBy - Agrupar por: 'day' | 'week' | 'user' | 'status'
   */
  generateReport: async (criteria) => {
    const { data } = await api.post('/api/reports/generate', criteria)
    return data
  },

  /**
   * Genera reporte usando lenguaje natural (IA)
   * @param {string} prompt - "Dame un reporte de bugs del último mes"
   */
  generateWithAI: async (prompt, context = {}) => {
    const { data } = await api.post('/api/reports/ai-generate', { prompt, context })
    return data
  },

  /**
   * Modifica un reporte existente con IA
   * @param {string} reportId - ID del reporte
   * @param {string} modification - "Agrega una columna de tiempo promedio"
   */
  modifyWithAI: async (reportId, modification) => {
    const { data } = await api.post(`/api/reports/${reportId}/ai-modify`, { modification })
    return data
  },

  /**
   * Exporta reporte a diferentes formatos
   * @param {string} reportId
   * @param {string} format - 'pdf' | 'excel' | 'csv' | 'sheets'
   */
  exportReport: async (reportId, format) => {
    const response = await api.get(`/api/reports/${reportId}/export`, {
      params: { format },
      responseType: format === 'sheets' ? 'json' : 'blob'
    })

    if (format === 'sheets') {
      return response.data // URL de Google Sheets
    }

    // Descargar archivo
    const blob = new Blob([response.data])
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report.${format === 'excel' ? 'xlsx' : format}`
    a.click()
    window.URL.revokeObjectURL(url)

    return { success: true }
  },

  /**
   * Obtiene preview del reporte (sin exportar)
   */
  getPreview: async (criteria) => {
    const { data } = await api.post('/api/reports/preview', criteria)
    return data
  },

  /**
   * Obtiene templates de reportes disponibles
   */
  getTemplates: async () => {
    const { data } = await api.get('/api/reports/templates')
    return data.templates || []
  }
}

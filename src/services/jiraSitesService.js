import { api } from '@/lib/apiClient'

/**
 * Jira Sites Service
 * Maneja múltiples sitios de Atlassian por usuario
 */
export const jiraSitesService = {
  /**
   * Obtiene todos los sitios de Jira conectados
   * @returns {Promise<Array>} Lista de sitios
   */
  getSites: async () => {
    const { data } = await api.get('/api/integrations/jira/sites')
    return data.sites || []
  },

  /**
   * Conecta un nuevo sitio (inicia OAuth)
   * @returns {Promise<string>} URL de OAuth
   */
  connectNewSite: async () => {
    const { data } = await api.get('/api/integrations/jira/connect')
    return data.authUrl
  },

  /**
   * Desconecta un sitio específico
   * @param {string} siteId - ID del sitio
   * @returns {Promise<Object>}
   */
  disconnectSite: async (siteId) => {
    const { data } = await api.delete(`/api/integrations/jira/sites/${siteId}`)
    return data
  },

  /**
   * Marca un sitio como predeterminado
   * @param {string} siteId - ID del sitio
   * @returns {Promise<Object>}
   */
  setDefaultSite: async (siteId) => {
    const { data } = await api.put(`/api/integrations/jira/sites/${siteId}/default`)
    return data
  },

  /**
   * Test de conexión de un sitio
   * @param {string} siteId - ID del sitio
   * @returns {Promise<Object>}
   */
  testSiteConnection: async (siteId) => {
    const { data } = await api.get(`/api/integrations/jira/sites/${siteId}/test`)
    return data
  }
}

import { api } from '@/lib/apiClient'

/**
 * Notifications Service
 * Maneja todas las operaciones relacionadas con notificaciones
 */
export const notificationsService = {
  /**
   * Obtiene lista de notificaciones del usuario actual
   * @param {Object} params - Filtros opcionales
   * @returns {Promise} Lista de notificaciones
   */
  getAll: async (params = {}) => {
    const { data } = await api.get('/api/notifications', { params })
    return data
  },

  /**
   * 🔥 Crea una nueva notificación
   * @param {Object} payload - Datos de la notificación
   * @returns {Promise} Notificación creada
   */
  create: async (payload) => {
    const { data } = await api.post('/api/notifications', payload)
    return data
  },

  /**
   * Marca una notificación como leída
   * @param {string} id - ID de la notificación
   * @returns {Promise} Notificación actualizada
   */
  markAsRead: async (id) => {
    const { data } = await api.patch(`/api/notifications/${id}/mark-read`)
    return data
  },

  /**
   * Marca todas las notificaciones como leídas
   * @returns {Promise} Confirmación
   */
  markAllAsRead: async () => {
    const { data } = await api.patch('/api/notifications/mark-all-read')
    return data
  },

  /**
   * Archiva una notificación
   * @param {string} id - ID de la notificación
   * @returns {Promise} Notificación actualizada
   */
  archive: async (id) => {
    const { data } = await api.patch(`/api/notifications/${id}/archive`)
    return data
  },

  /**
   * Elimina una notificación
   * @param {string} id - ID de la notificación
   * @returns {Promise} Confirmación de eliminación
   */
  delete: async (id) => {
    const { data } = await api.delete(`/api/notifications/${id}`)
    return data
  },
}

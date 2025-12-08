import { api } from '@/lib/apiClient'

/**
 * Users Service
 * Maneja todas las operaciones relacionadas con usuarios
 */
export const usersService = {
  /**
   * Obtiene lista de usuarios activos
   * @returns {Promise} Lista de usuarios
   */
  getAll: async () => {
    const { data } = await api.get('/api/users')
    return data
  },
}

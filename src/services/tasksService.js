import { api } from '@/lib/apiClient'

/**
 * Tasks Service
 * Maneja todas las operaciones relacionadas con tareas
 */
export const tasksService = {
  /**
   * Obtiene lista de tareas con filtros
   * @param {Object} params - Filtros y paginación
   * @returns {Promise} Lista de tareas y paginación
   */
  getAll: async (params = {}) => {
    const { data } = await api.get('/api/tasks', { params })
    return data
  },

  /**
   * Obtiene una tarea por ID
   * @param {string} id - ID de la tarea
   * @returns {Promise} Tarea con detalles completos
   */
  getById: async (id) => {
    const { data } = await api.get(`/api/tasks/${id}`)
    return data
  },

  /**
   * Crea una nueva tarea
   * @param {Object} taskData - Datos de la tarea
   * @returns {Promise} Tarea creada
   */
  create: async (taskData) => {
    const { data } = await api.post('/api/tasks', taskData)
    return data
  },

  /**
   * Actualiza una tarea existente
   * @param {string} id - ID de la tarea
   * @param {Object} taskData - Datos actualizados
   * @returns {Promise} Tarea actualizada
   */
  update: async (id, taskData) => {
    const { data } = await api.put(`/api/tasks/${id}`, taskData)
    return data
  },

  /**
   * Elimina una tarea
   * @param {string} id - ID de la tarea
   * @returns {Promise} Confirmación de eliminación
   */
  delete: async (id) => {
    const { data } = await api.delete(`/api/tasks/${id}`)
    return data
  },

  // --- COMENTARIOS ---

  /**
   * Obtiene comentarios de una tarea
   * @param {string} taskId - ID de la tarea
   * @returns {Promise} Lista de comentarios
   */
  getComments: async (taskId) => {
    const { data } = await api.get(`/api/tasks/${taskId}/comments`)
    return data
  },

  /**
   * Crea un comentario en una tarea
   * @param {string} taskId - ID de la tarea
   * @param {Object} commentData - Datos del comentario
   * @returns {Promise} Comentario creado
   */
  createComment: async (taskId, commentData) => {
    const { data } = await api.post(`/api/tasks/${taskId}/comments`, commentData)
    return data
  },

  /**
   * Elimina un comentario
   * @param {string} taskId - ID de la tarea
   * @param {string} commentId - ID del comentario
   * @returns {Promise} Confirmación de eliminación
   */
  deleteComment: async (taskId, commentId) => {
    const { data } = await api.delete(`/api/tasks/${taskId}/comments/${commentId}`)
    return data
  },

  // --- ARCHIVOS ADJUNTOS ---

  /**
   * Obtiene archivos adjuntos de una tarea
   * @param {string} taskId - ID de la tarea
   * @returns {Promise} Lista de archivos
   */
  getAttachments: async (taskId) => {
    const { data } = await api.get(`/api/tasks/${taskId}/attachments`)
    return data
  },

  /**
   * Sube un archivo a una tarea
   * @param {string} taskId - ID de la tarea
   * @param {File} file - Archivo a subir
   * @returns {Promise} Archivo subido
   */
  uploadAttachment: async (taskId, file) => {
    const formData = new FormData()
    formData.append('file', file)

    const { data } = await api.post(`/api/tasks/${taskId}/attachments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return data
  },

  /**
   * Elimina un archivo adjunto
   * @param {string} taskId - ID de la tarea
   * @param {string} attachmentId - ID del archivo
   * @returns {Promise} Confirmación de eliminación
   */
  deleteAttachment: async (taskId, attachmentId) => {
    const { data } = await api.delete(`/api/tasks/${taskId}/attachments/${attachmentId}`)
    return data
  },

  /**
   * Obtiene URL de descarga de un archivo
   * @param {string} attachmentId - ID del archivo
   * @returns {Promise} URL de descarga
   */
  getAttachmentDownloadUrl: async (attachmentId) => {
    const { data } = await api.get(`/api/attachments/${attachmentId}/download`)
    return data
  },

  async checkLogTask(logId) {
    const response = await api.get(`/api/tasks/check-log/${logId}`);
    return response.data;
  }
}

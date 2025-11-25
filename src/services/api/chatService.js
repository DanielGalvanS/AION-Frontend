import { api } from '@/lib/apiClient'

/**
 * Chat Service - Comunicación con el chatbot de IA
 * Los chats NO son persistentes por ahora
 */
export const chatService = {
  /**
   * Envía un mensaje al chatbot y recibe una respuesta estructurada
   * @param {Object} params
   * @param {string} params.message - Mensaje del usuario
   * @param {Object} params.context - Contexto adicional (proyecto actual, etc.)
   * @returns {Promise<AIResponse>}
   */
  sendMessage: async ({ message, context = {} }) => {
    const { data } = await api.post('/api/chat/message', {
      message,
      context
    })
    return data
  },

  /**
   * Envía mensaje con streaming de respuesta
   */
  sendMessageStream: async ({ message, context = {} }, { onChunk, onComplete, onError }) => {
    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ message, context })
      })

      if (!response.ok) throw new Error('Stream request failed')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        onChunk?.({ type: 'text', content: chunk })
      }

      onComplete?.()
    } catch (error) {
      onError?.(error)
    }
  },

  /**
   * Ejecuta una acción sugerida por la IA
   */
  executeAction: async (action) => {
    const { data } = await api.post('/api/chat/action', action)
    return data
  },

  /**
   * Obtiene sugerencias de autocompletado
   */
  getSuggestions: async (partial, context = {}) => {
    const { data } = await api.get('/api/chat/suggestions', {
      params: { partial, ...context }
    })
    return data.suggestions || []
  }
}

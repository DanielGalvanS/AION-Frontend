import { api, baseURL } from '@/lib/apiClient'
import { supabase } from '@/lib/supabaseClient'

const CHAT_API_BASE = baseURL !== '/api' ? `${baseURL}/api/chat` : '/api/chat'

async function buildAuthHeaders(extra = {}) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

async function streamChatRequest({ conversationId, message, signal }, { onChunk, onComplete, onError } = {}) {
  if (!conversationId) {
    const error = new Error('conversationId es requerido')
    onError?.(error)
    throw error
  }

  if (!message) {
    const error = new Error('message es requerido')
    onError?.(error)
    throw error
  }

  const headers = await buildAuthHeaders({ 'Content-Type': 'application/json' })

  const response = await fetch(`${CHAT_API_BASE}/message`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ conversation_id: conversationId, message }),
    signal
  })

  if (!response.ok) {
    const errorBody = await response.text().catch(() => response.statusText)
    const error = new Error(`API error (${response.status}): ${errorBody}`)
    onError?.(error)
    throw error
  }

  if (!response.body) {
    const error = new Error('El servidor no envió un stream SSE válido')
    onError?.(error)
    throw error
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  const processEvent = (event) => {
    if (!event.startsWith('data:')) {
      return
    }

    const payload = event.slice(5).trim()
    if (!payload) return

    if (payload === '[DONE]') {
      onComplete?.()
      throw Symbol.for('SSE_COMPLETE')
    }

    let parsed
    try {
      parsed = JSON.parse(payload)
    } catch (err) {
      console.warn('No se pudo parsear chunk SSE', err, payload)
      return
    }

    if (parsed.type === 'error') {
      const error = new Error(parsed.text || 'Error en el asistente')
      onError?.(error)
      throw error
    }

    onChunk?.(parsed)
  }

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      let boundary
      while ((boundary = buffer.indexOf('\n\n')) !== -1) {
        const rawEvent = buffer.slice(0, boundary).trim()
        buffer = buffer.slice(boundary + 2)

        if (rawEvent) {
          processEvent(rawEvent)
        }
      }
    }

    if (buffer.trim()) {
      processEvent(buffer.trim())
    }

    onComplete?.()
  } catch (error) {
    if (error === Symbol.for('SSE_COMPLETE') || error?.name === 'AbortError') {
      return
    }
    onError?.(error)
    throw error
  } finally {
    if (reader.releaseLock) {
      reader.releaseLock()
    }
  }
}

/**
 * Chat Service - Comunicación con el chatbot de IA vía API propia con SSE
 */
export const chatService = {
  /**
   * Obtiene o crea una conversación
   */
  upsertConversation: async ({ conversationId } = {}) => {
    const payload = conversationId ? { conversation_id: conversationId } : {}
    const { data } = await api.post('/api/chat/conversations', payload)
    return data.conversation
  },

  /**
   * Recupera los mensajes históricos de una conversación
   */
  getConversationMessages: async (conversationId) => {
    if (!conversationId) return []
    const { data } = await api.get(`/api/chat/conversations/${conversationId}/messages`)
    return data.messages || []
  },

  /**
   * Marca una conversación como inactiva
   */
  deleteConversation: async (conversationId) => {
    if (!conversationId) return
    await api.delete(`/api/chat/conversations/${conversationId}`)
  },

  /**
   * Envía un mensaje y espera a tener la respuesta completa (internamente usa streaming)
   */
  sendMessage: async ({ conversationId, message, context: _context = {}, signal } = {}) => {
    let content = ''
    const events = []

    await streamChatRequest(
      { conversationId, message, signal },
      {
        onChunk: (chunk) => {
          if (chunk?.type === 'event') {
            events.push({
              text: chunk.text,
              tool: chunk.tool,
              timestamp: new Date().toISOString()
            })
            return
          }

          if (chunk?.type !== 'assistant') return
          const text = chunk.text ?? chunk.message
          if (typeof text === 'string') {
            content += text
          }
        }
      }
    )

    return {
      type: 'text',
      content,
      metadata: events.length ? { events } : undefined,
      timestamp: new Date().toISOString()
    }
  },

  /**
   * Envía un mensaje y procesa la respuesta en streaming
   */
  sendMessageStream: async ({ conversationId, message, context: _context = {}, signal } = {}, callbacks = {}) => {
    await streamChatRequest(
      { conversationId, message, signal },
      callbacks
    )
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

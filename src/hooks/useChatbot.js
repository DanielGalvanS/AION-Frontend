import { useState, useCallback, useRef } from 'react'
import { chatService } from '@/services/api/chatService'

/**
 * Hook para manejar el chatbot con IA
 *
 * @param {Object} options
 * @param {Object} options.context - Contexto inicial (proyecto, usuario, etc.)
 * @param {boolean} options.useStreaming - Usar streaming de respuestas
 *
 * @example
 * const { messages, sendMessage, isLoading } = useChatbot({ context: { projectKey: 'ABC' } })
 */
export function useChatbot({ context: initialContext = {}, useStreaming = false } = {}) {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [context, setContext] = useState(initialContext)
  const [suggestions, setSuggestions] = useState([])
  const abortControllerRef = useRef(null)

  /**
   * Envía un mensaje al chatbot
   */
  const sendMessage = useCallback(async (text) => {
    if (!text.trim()) return

    // Agregar mensaje del usuario
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString()
    }
    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)
    setError(null)

    const aiMessageId = Date.now() + 1

    try {
      if (useStreaming) {
        // Placeholder solo para streaming (se va llenando con chunks)
        const aiMessage = {
          id: aiMessageId,
          role: 'assistant',
          content: '',
          type: 'text',
          isStreaming: true,
          timestamp: new Date().toISOString()
        }
        setMessages(prev => [...prev, aiMessage])

        // Streaming response
        await chatService.sendMessageStream(
          { message: text, context },
          {
            onChunk: (chunk) => {
              setMessages(prev => prev.map(msg =>
                msg.id === aiMessageId
                  ? { ...msg, content: msg.content + (chunk.content || ''), type: chunk.type || 'text' }
                  : msg
              ))
            },
            onComplete: () => {
              setMessages(prev => prev.map(msg =>
                msg.id === aiMessageId
                  ? { ...msg, isStreaming: false }
                  : msg
              ))
            },
            onError: (err) => {
              setError(err.message)
              setMessages(prev => prev.filter(msg => msg.id !== aiMessageId))
            }
          }
        )
      } else {
        // Non-streaming: NO crear placeholder, el loading indicator se encarga
        const response = await chatService.sendMessage({ message: text, context })

        // Agregar mensaje de IA con la respuesta completa
        setMessages(prev => [...prev, {
          id: aiMessageId,
          role: 'assistant',
          content: response.content,
          type: response.type || 'text',
          data: response.data,
          actions: response.actions,
          metadata: response.metadata,
          isStreaming: false,
          timestamp: new Date().toISOString()
        }])

        // Actualizar sugerencias si vienen en la respuesta
        if (response.metadata?.suggestions) {
          setSuggestions(response.metadata.suggestions)
        }
      }
    } catch (err) {
      setError(err.message || 'Error al enviar mensaje')
    } finally {
      setIsLoading(false)
    }
  }, [context, useStreaming])

  /**
   * Ejecuta una acción sugerida por la IA
   */
  const executeAction = useCallback(async (action) => {
    setIsLoading(true)
    try {
      const result = await chatService.executeAction(action)

      // Agregar resultado como mensaje
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: 'system',
        content: result.message || 'Acción ejecutada',
        type: 'action_result',
        data: result,
        timestamp: new Date().toISOString()
      }])

      return result
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Limpia el historial de mensajes
   */
  const clearMessages = useCallback(() => {
    setMessages([])
    setSuggestions([])
    setError(null)
  }, [])

  /**
   * Actualiza el contexto del chat
   */
  const updateContext = useCallback((newContext) => {
    setContext(prev => ({ ...prev, ...newContext }))
  }, [])

  /**
   * Cancela la solicitud actual (si hay streaming)
   */
  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
  }, [])

  /**
   * Obtiene sugerencias de autocompletado
   */
  const getSuggestions = useCallback(async (partial) => {
    try {
      const results = await chatService.getSuggestions(partial, context)
      return results
    } catch {
      return []
    }
  }, [context])

  return {
    // Estado
    messages,
    isLoading,
    error,
    context,
    suggestions,

    // Acciones
    sendMessage,
    executeAction,
    clearMessages,
    updateContext,
    cancel,
    getSuggestions,

    // Helpers
    lastMessage: messages[messages.length - 1],
    hasMessages: messages.length > 0
  }
}

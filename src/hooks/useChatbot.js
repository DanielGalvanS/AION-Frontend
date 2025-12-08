import { useState, useCallback, useRef, useEffect } from 'react'
import { chatService } from '@/services/api/chatService'

const CONVERSATION_STORAGE_KEY = 'aion.chat.conversationId'

const adaptMessageFromApi = (message) => {
  const metadata = message.metadata || {}

  return {
    id: message.id,
    role: message.role,
    content: message.content,
    type: message.type || metadata.type || 'text',
    data: metadata.data,
    actions: metadata.actions,
    metadata,
    timestamp: message.created_at
  }
}

/**
 * Hook para manejar el chatbot con IA usando el backend SSE
 *
 * @param {Object} options
 * @param {Object} options.context - Contexto inicial
 * @param {boolean} options.useStreaming - Habilita streaming en las respuestas
 * @param {Function} options.onAction - Callback cuando se ejecuta una accion MCP (tool call)
 */
export function useChatbot({ context: initialContext = {}, useStreaming = false, onAction } = {}) {
  const [messages, setMessages] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isBootstrapping, setIsBootstrapping] = useState(true)
  const [error, setError] = useState(null)
  const [context, setContext] = useState(initialContext)
  const [suggestions, setSuggestions] = useState([])
  const [conversationId, setConversationId] = useState(null)

  const abortControllerRef = useRef(null)
  const conversationRef = useRef(null)
  const initializingPromiseRef = useRef(null)

  const persistConversationId = useCallback((id) => {
    conversationRef.current = id
    setConversationId(id)
    if (typeof window !== 'undefined') {
      localStorage.setItem(CONVERSATION_STORAGE_KEY, id)
    }
  }, [])

  const dropConversationId = useCallback(() => {
    conversationRef.current = null
    setConversationId(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem(CONVERSATION_STORAGE_KEY)
    }
  }, [])

  const initializeConversation = useCallback(async ({ loadHistory = false, forceNew = false } = {}) => {
    if (!forceNew && conversationRef.current && !loadHistory) {
      return { conversationId: conversationRef.current, history: [] }
    }

    if (!forceNew && initializingPromiseRef.current) {
      return initializingPromiseRef.current
    }

    const initPromise = (async () => {
      const savedId = (!forceNew && typeof window !== 'undefined')
        ? (conversationRef.current || localStorage.getItem(CONVERSATION_STORAGE_KEY))
        : null

      let conversation
      try {
        conversation = await chatService.upsertConversation({ conversationId: savedId || undefined })
      } catch (err) {
        if (savedId && err?.response?.status === 404) {
          dropConversationId()
          conversation = await chatService.upsertConversation()
        } else {
          throw err
        }
      }

      persistConversationId(conversation.id)

      let history = []
      if (loadHistory) {
        history = await chatService.getConversationMessages(conversation.id)
      }

      return { conversationId: conversation.id, history }
    })()

    if (!forceNew) {
      initializingPromiseRef.current = initPromise
    }

    const result = await initPromise

    if (!forceNew) {
      initializingPromiseRef.current = null
    }

    return result
  }, [dropConversationId, persistConversationId])

  useEffect(() => {
    let cancelled = false

    const bootstrap = async () => {
      setIsBootstrapping(true)
      try {
        const { history } = await initializeConversation({ loadHistory: true })
        if (!cancelled && history?.length) {
          // Solo establecer historial si no hay mensajes ya en el estado
          setMessages(prev => prev.length > 0 ? prev : history.map(adaptMessageFromApi))
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Error inicializando el chat:', err)
          setError('No se pudo cargar el historial del chat')
        }
      } finally {
        if (!cancelled) {
          setIsBootstrapping(false)
        }
      }
    }

    bootstrap()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const sendMessage = useCallback(async (text) => {
    const trimmed = text.trim()
    if (!trimmed) return

    const timestamp = new Date().toISOString()
    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: trimmed,
      timestamp
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)
    setError(null)

    const aiMessageId = userMessage.id + 1

    const updateAssistantMessage = (updater) => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === aiMessageId ? updater(msg) : msg
        )
      )
    }

    try {
      const { conversationId: activeConversationId } = await initializeConversation()

      if (useStreaming) {
        const aiMessage = {
          id: aiMessageId,
          role: 'assistant',
          content: '',
          type: 'text',
          metadata: { events: [] },
          isStreaming: true,
          timestamp: new Date().toISOString()
        }
        setMessages(prev => [...prev, aiMessage])

        const controller = new AbortController()
        abortControllerRef.current = controller

        await chatService.sendMessageStream(
          { conversationId: activeConversationId, message: trimmed, signal: controller.signal },
          {
            onChunk: (chunk) => {
              if (chunk?.type === 'event') {
                updateAssistantMessage((msg) => {
                  const existingEvents = Array.isArray(msg.metadata?.events) ? msg.metadata.events : []
                  const nextEvent = {
                    id: `${msg.id}-event-${existingEvents.length + 1}`,
                    text: chunk.text || 'Procesando...',
                    tool: chunk.tool,
                    timestamp: new Date().toISOString()
                  }
                  return {
                    ...msg,
                    metadata: {
                      ...msg.metadata,
                      events: [...existingEvents, nextEvent]
                    }
                  }
                })

                // Notificar al WorkflowContext si hay callback
                if (onAction && chunk.tool) {
                  onAction({ tool: chunk.tool, text: chunk.text })
                }
                return
              }

              if (chunk?.type !== 'assistant') return
              const chunkText = chunk.text ?? chunk.message
              if (!chunkText) return

              updateAssistantMessage((msg) => ({
                ...msg,
                content: msg.content + chunkText
              }))
            },
            onComplete: () => {
                updateAssistantMessage((msg) => ({
                  ...msg,
                  isStreaming: false
                }))
            }
          }
        )
      } else {
        const response = await chatService.sendMessage({
          conversationId: activeConversationId,
          message: trimmed
        })

        setMessages(prev => [...prev, {
          id: aiMessageId,
          role: 'assistant',
          content: response.content,
          type: response.type || 'text',
          data: response.data,
          actions: response.actions,
          metadata: response.metadata,
          isStreaming: false,
          timestamp: response.timestamp
        }])

        if (response.metadata?.suggestions) {
          setSuggestions(response.metadata.suggestions)
        }
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        setMessages(prev => prev.filter(msg => msg.id !== aiMessageId))
        return
      }
      console.error('Error al enviar mensaje:', err)
      setError(err.message || 'Error al enviar mensaje')
      setMessages(prev => prev.filter(msg => msg.id !== aiMessageId))
    } finally {
      setIsLoading(false)
      if (abortControllerRef.current) {
        abortControllerRef.current = null
      }
    }
  }, [initializeConversation, useStreaming])

  const executeAction = useCallback(async (action) => {
    setIsLoading(true)
    try {
      const result = await chatService.executeAction(action)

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

  const clearMessages = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }

    setMessages([])
    setSuggestions([])
    setError(null)

    const currentConversationId = conversationRef.current
    if (currentConversationId) {
      try {
        await chatService.deleteConversation(currentConversationId)
      } catch (err) {
        console.warn('No se pudo eliminar la conversación actual', err)
      }
    }

    dropConversationId()
    setIsBootstrapping(true)
    try {
      await initializeConversation({ forceNew: true })
    } catch (err) {
      console.error('Error re-creando la conversación:', err)
    } finally {
      setIsBootstrapping(false)
    }
  }, [dropConversationId, initializeConversation])

  const updateContext = useCallback((newContext) => {
    setContext(prev => ({ ...prev, ...newContext }))
  }, [])

  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      setIsLoading(false)
    }
  }, [])

  const getSuggestions = useCallback(async (partial) => {
    try {
      const results = await chatService.getSuggestions(partial, context)
      return results
    } catch {
      return []
    }
  }, [context])

  return {
    messages,
    isLoading,
    isBootstrapping,
    error,
    context,
    suggestions,
    conversationId,

    sendMessage,
    executeAction,
    clearMessages,
    updateContext,
    cancel,
    getSuggestions,

    lastMessage: messages[messages.length - 1],
    hasMessages: messages.length > 0
  }
}

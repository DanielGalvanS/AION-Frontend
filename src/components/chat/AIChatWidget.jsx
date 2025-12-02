import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  MessageSquare,
  X,
  Send,
  Loader2,
  Minimize2,
  Maximize2,
  Sparkles,
  RefreshCw
} from 'lucide-react'
import { useChatbot } from '@/hooks/useChatbot'
import { useWorkflowContext } from '@/lib/WorkflowContext'
import ChatMessage from './ChatMessage'

/**
 * Widget de chat con IA mejorado
 *
 * Características:
 * - Animaciones suaves y placenteras
 * - Respuestas estructuradas
 * - Sugerencias de comandos
 * - Minimizable/expandible
 */
export function AIChatWidget({ context = {}, position = 'bottom-right' }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [input, setInput] = useState('')
  const [isAnimating, setIsAnimating] = useState(false)

  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Conectar con WorkflowContext para notificar acciones
  const { notifyAction } = useWorkflowContext()

  const {
    messages,
    isLoading,
    isBootstrapping,
    error,
    suggestions,
    sendMessage,
    executeAction,
    clearMessages
  } = useChatbot({ context, useStreaming: true, onAction: notifyAction })

  const hasStreamingAssistant = messages.some(msg => msg.role === 'assistant' && msg.isStreaming)

  // Auto-scroll cuando hay nuevos mensajes
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen])

  // Focus en input cuando se abre
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [isOpen])

  // Manejar animación de apertura/cierre
  const handleToggle = () => {
    if (isOpen) {
      setIsAnimating(true)
      setTimeout(() => {
        setIsOpen(false)
        setIsAnimating(false)
      }, 200)
    } else {
      setIsOpen(true)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading || isBootstrapping) return

    const text = input.trim()
    setInput('')
    await sendMessage(text)
  }

  const handleSuggestionClick = (suggestion) => {
    setInput(suggestion)
    inputRef.current?.focus()
  }

  const handleAction = async (action) => {
    try {
      await executeAction(action)
    } catch (err) {
      console.error('Action failed:', err)
    }
  }

  const positionClasses = {
    'bottom-right': 'bottom-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'top-right': 'top-6 right-6',
    'top-left': 'top-6 left-6'
  }

  // Quick suggestions
  const quickSuggestions = [
    '¿Cuántos bugs hay abiertos?',
    'Crea un issue de tipo Bug',
    'Muéstrame métricas del sprint',
    'Analiza el workflow'
  ]

  const isBusy = isLoading || isBootstrapping

  return (
    <div className={`fixed ${positionClasses[position]} z-50`}>
      {/* Chat Window - Posicionado arriba del botón */}
      {isOpen && (
        <div
          className={`
            absolute bottom-16 right-0
            flex flex-col overflow-hidden
            bg-white rounded-2xl
            shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]
            border border-gray-200/50
            transform-gpu origin-bottom-right
            transition-all duration-300 ease-out
            ${isAnimating
              ? 'opacity-0 scale-95'
              : 'opacity-100 scale-100'
            }
            ${isExpanded ? 'w-[500px] h-[600px]' : 'w-[380px] h-[500px]'}
          `}
          style={{
            animation: !isAnimating ? 'chatSlideIn 0.3s ease-out' : undefined
          }}
        >
          {/* Header suave light - colores del proyecto */}
          <div className="
            relative flex items-center justify-between px-4 py-3.5
            bg-gradient-to-r from-slate-50 via-indigo-50 to-blue-50
            border-b border-indigo-200/50
          ">
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-5 h-5 text-indigo-600" />
              <span className="font-semibold text-slate-800 tracking-tight">Asistente</span>
            </div>

            <div className="flex items-center gap-0.5">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-slate-400 hover:text-indigo-600 hover:bg-indigo-100/50 rounded-lg transition-all duration-200"
                onClick={clearMessages}
                title="Limpiar chat"
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-slate-400 hover:text-indigo-600 hover:bg-indigo-100/50 rounded-lg transition-all duration-200"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-slate-400 hover:text-indigo-600 hover:bg-indigo-100/50 rounded-lg transition-all duration-200"
                onClick={handleToggle}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white">
            {isBootstrapping ? (
              <div className="flex items-center justify-center gap-3 py-8 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Preparando tu conversación...
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-6 animate-fadeIn">
                <div className="relative inline-block mb-4">
                  <Sparkles className="w-14 h-14 text-purple-300" />
                  <div className="absolute inset-0 bg-purple-400/20 rounded-full blur-xl animate-pulse" />
                </div>
                <p className="text-gray-700 font-medium mb-2">¡Hola! Soy tu asistente de AION.</p>
                <p className="text-sm text-gray-500 mb-5">¿En qué puedo ayudarte hoy?</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {quickSuggestions.map((suggestion, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      className="
                        text-xs border-indigo-200 text-indigo-700
                        hover:bg-indigo-100 hover:border-indigo-300 hover:text-indigo-800 hover:scale-105
                        transition-all duration-200
                        animate-fadeInUp
                      "
                      style={{ animationDelay: `${i * 75}ms` }}
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, index) => {
                  // Solo animar los últimos 2 mensajes (el del usuario y la respuesta)
                  const isRecent = index >= messages.length - 2
                  return (
                    <div
                      key={msg.id}
                      className={isRecent ? 'animate-messageIn' : ''}
                    >
                      <ChatMessage
                        message={msg}
                        onAction={handleAction}
                      />
                    </div>
                  )
                })}
              </>
            )}

            {/* Typing indicator - mejorado con animaciones */}
            {isLoading && !hasStreamingAssistant && (
              <div className="flex gap-3 animate-fadeIn">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-500 via-indigo-500 to-indigo-600 flex items-center justify-center shadow-md animate-breathing">
                    <Sparkles className="w-4 h-4 text-white animate-sparkle" />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {/* Bubble con efecto shimmer */}
                  <div className="relative px-4 py-3 bg-white rounded-2xl rounded-bl-md shadow-sm border border-gray-100 overflow-hidden min-w-[180px]">
                    {/* Shimmer overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-50/60 to-transparent animate-shimmer-slow" />

                    {/* Skeleton lines */}
                    <div className="space-y-2">
                      <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-full w-[90%] animate-pulse-soft" />
                      <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-full w-[70%] animate-pulse-soft" style={{ animationDelay: '150ms' }} />
                      <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-full w-[50%] animate-pulse-soft" style={{ animationDelay: '300ms' }} />
                    </div>

                    {/* Typing dots overlay */}
                    <div className="flex items-center gap-1.5 mt-3 pt-2 border-t border-gray-100/50">
                      <span className="text-xs text-gray-400">Pensando</span>
                      <span className="flex gap-0.5">
                        <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce-dot" style={{ animationDelay: '0ms' }} />
                        <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce-dot" style={{ animationDelay: '150ms' }} />
                        <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce-dot" style={{ animationDelay: '300ms' }} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="text-sm text-red-500 text-center py-2 bg-red-50 rounded-lg animate-shake">
                {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50/50">
              <div className="flex flex-wrap gap-1.5">
                {suggestions.slice(0, 3).map((suggestion, i) => (
                  <Button
                    key={i}
                    variant="ghost"
                    size="sm"
                    className="
                      text-xs h-7 px-3
                      text-indigo-600 hover:text-indigo-700
                      bg-indigo-50 hover:bg-indigo-100
                      rounded-full
                      transition-all duration-200 hover:scale-105
                    "
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-gray-100 bg-white">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Escribe tu mensaje..."
                  disabled={isBusy}
                  className="
                    pr-4 rounded-xl border-gray-200
                    focus:border-indigo-400 focus:ring-indigo-400/20
                    transition-all duration-200
                    placeholder:text-gray-400
                  "
                />
              </div>
              <Button
                type="submit"
                disabled={isBusy || !input.trim()}
                className="
                  bg-indigo-600 hover:bg-indigo-700
                  rounded-xl px-4
                  shadow-lg shadow-indigo-500/25
                  transition-all duration-200
                  hover:scale-105 hover:shadow-xl hover:shadow-indigo-500/30
                  disabled:opacity-50 disabled:hover:scale-100
                "
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Toggle Button - Mejorado con animaciones */}
      <Button
        onClick={handleToggle}
        className={`
          h-14 w-14 rounded-full
          shadow-lg
          transition-all duration-300 ease-out
          hover:scale-110 hover:shadow-xl
          active:scale-95
          ${isOpen
            ? 'bg-slate-600 hover:bg-slate-700 shadow-slate-500/25'
            : 'bg-gradient-to-br from-slate-600 via-indigo-600 to-indigo-700 shadow-indigo-500/40 hover:shadow-indigo-500/50'
          }
        `}
      >
        <div className={`transition-all duration-300 ${isOpen ? 'rotate-90' : 'rotate-0'}`}>
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <MessageSquare className="w-6 h-6 animate-pulse" />
          )}
        </div>

        {/* Pulse effect cuando está cerrado */}
        {!isOpen && (
          <>
            <span className="absolute inset-0 rounded-full bg-indigo-400 animate-ping opacity-20" />
            <span className="absolute inset-0 rounded-full bg-indigo-500 animate-pulse opacity-10" />
          </>
        )}
      </Button>

      {/* Estilos de animación */}
      <style>{`
        @keyframes chatSlideIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes messageIn {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes shimmer {
          to {
            transform: translateX(200%);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.4s ease-out forwards;
          opacity: 0;
        }

        .animate-messageIn {
          animation: messageIn 0.3s ease-out forwards;
        }

        .animate-shimmer {
          animation: shimmer 3s infinite;
        }

        .animate-shake {
          animation: shake 0.3s ease-out;
        }

        @keyframes typingDot {
          0%, 60%, 100% {
            opacity: 0.3;
            transform: scale(1);
          }
          30% {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        .animate-typing-dot {
          animation: typingDot 1.4s ease-in-out infinite;
        }

        /* Nuevas animaciones para el indicador de espera */
        @keyframes breathing {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.3);
          }
          50% {
            transform: scale(1.08);
            box-shadow: 0 8px 15px -3px rgba(99, 102, 241, 0.4);
          }
        }

        @keyframes sparkle {
          0%, 100% {
            opacity: 1;
            transform: rotate(0deg) scale(1);
          }
          25% {
            opacity: 0.8;
            transform: rotate(5deg) scale(1.1);
          }
          50% {
            opacity: 1;
            transform: rotate(0deg) scale(1);
          }
          75% {
            opacity: 0.8;
            transform: rotate(-5deg) scale(1.1);
          }
        }

        @keyframes shimmerSlow {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }

        @keyframes pulseSoft {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }

        @keyframes bounceDot {
          0%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-4px);
          }
        }

        .animate-breathing {
          animation: breathing 2s ease-in-out infinite;
        }

        .animate-sparkle {
          animation: sparkle 2s ease-in-out infinite;
        }

        .animate-shimmer-slow {
          animation: shimmerSlow 2.5s ease-in-out infinite;
        }

        .animate-pulse-soft {
          animation: pulseSoft 1.5s ease-in-out infinite;
        }

        .animate-bounce-dot {
          animation: bounceDot 1.2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}

export default AIChatWidget

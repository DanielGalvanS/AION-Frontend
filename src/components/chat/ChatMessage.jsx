import React from 'react'
import { Loader2, Bot, User, Sparkles } from 'lucide-react'
import AIResponseRenderer from './AIResponseRenderer'

/**
 * Componente de mensaje de chat mejorado
 * Con animaciones suaves y diseño moderno
 */
export function ChatMessage({ message, onAction }) {
  const { role, content, type, data, actions, isStreaming, timestamp } = message

  const isUser = role === 'user'
  const isSystem = role === 'system'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar con efecto */}
      <div className="relative flex-shrink-0">
        <div
          className={`
            w-8 h-8 rounded-full flex items-center justify-center
            transition-all duration-300
            ${isUser
              ? 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30'
              : 'bg-gradient-to-br from-slate-500 via-indigo-500 to-indigo-600 shadow-lg shadow-indigo-500/30'
            }
          `}
        >
          {isUser ? (
            <User className="w-4 h-4 text-white" />
          ) : (
            <Sparkles className="w-4 h-4 text-white" />
          )}
        </div>
        {/* Indicador de actividad para AI */}
        {!isUser && isStreaming && (
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white animate-pulse" />
        )}
      </div>

      {/* Contenido del mensaje */}
      <div className={`flex-1 max-w-[85%] ${isUser ? 'text-right' : ''}`}>
        <div
          className={`
            inline-block rounded-2xl px-4 py-2.5
            transition-all duration-200
            ${isUser
              ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-md shadow-md shadow-blue-500/20'
              : isSystem
              ? 'bg-gray-100 text-gray-700 rounded-bl-md'
              : 'bg-white text-gray-800 rounded-bl-md shadow-sm border border-gray-100'
            }
          `}
        >
          {/* Mensaje de texto simple */}
          {(!type || type === 'text') && (
            <div className={`text-sm whitespace-pre-wrap leading-relaxed ${isUser ? '' : 'text-gray-700'}`}>
              {content}
            </div>
          )}

          {/* Streaming indicator */}
          {isStreaming && (
            <div className="flex items-center gap-2 text-sm">
              <span>{content}</span>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>

        {/* Respuestas estructuradas de IA (fuera del bubble) */}
        {!isUser && type && type !== 'text' && (
          <div className="mt-3 animate-fadeIn">
            <AIResponseRenderer
              response={{ type, content, data, actions }}
              onAction={onAction}
            />
          </div>
        )}

        {/* Acciones disponibles */}
        {!isUser && actions && actions.length > 0 && type === 'text' && (
          <div className="mt-3 animate-fadeIn">
            <AIResponseRenderer
              response={{ type: 'action', actions }}
              onAction={onAction}
            />
          </div>
        )}

        {/* Timestamp */}
        {timestamp && (
          <div className={`text-[10px] text-gray-400 mt-1.5 ${isUser ? 'text-right' : ''}`}>
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  )
}

export default ChatMessage

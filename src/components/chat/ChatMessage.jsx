import React from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Loader2, Bot, User } from 'lucide-react'
import AIResponseRenderer from './AIResponseRenderer'

/**
 * Componente de mensaje de chat mejorado
 * Soporta mensajes de texto y respuestas estructuradas de IA
 */
export function ChatMessage({ message, onAction }) {
  const { role, content, type, data, actions, isStreaming, timestamp } = message

  const isUser = role === 'user'
  const isSystem = role === 'system'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <Avatar className={`w-8 h-8 flex-shrink-0 ${isUser ? 'bg-blue-600' : 'bg-purple-600'}`}>
        <AvatarFallback>
          {isUser ? (
            <User className="w-4 h-4 text-white" />
          ) : (
            <Bot className="w-4 h-4 text-white" />
          )}
        </AvatarFallback>
      </Avatar>

      {/* Contenido del mensaje */}
      <div className={`flex-1 max-w-[85%] ${isUser ? 'text-right' : ''}`}>
        <div
          className={`inline-block rounded-2xl px-4 py-2 ${
            isUser
              ? 'bg-blue-600 text-white rounded-br-md'
              : isSystem
              ? 'bg-gray-100 text-gray-700 rounded-bl-md'
              : 'bg-gray-100 text-gray-800 rounded-bl-md'
          }`}
        >
          {/* Mensaje de texto simple */}
          {(!type || type === 'text') && (
            <div className="text-sm whitespace-pre-wrap">{content}</div>
          )}

          {/* Streaming indicator */}
          {isStreaming && (
            <div className="flex items-center gap-2 text-sm">
              <span>{content}</span>
              <Loader2 className="w-3 h-3 animate-spin" />
            </div>
          )}
        </div>

        {/* Respuestas estructuradas de IA (fuera del bubble) */}
        {!isUser && type && type !== 'text' && (
          <div className="mt-2">
            <AIResponseRenderer
              response={{ type, content, data, actions }}
              onAction={onAction}
            />
          </div>
        )}

        {/* Acciones disponibles */}
        {!isUser && actions && actions.length > 0 && type === 'text' && (
          <div className="mt-2">
            <AIResponseRenderer
              response={{ type: 'action', actions }}
              onAction={onAction}
            />
          </div>
        )}

        {/* Timestamp */}
        {timestamp && (
          <div className={`text-xs text-gray-400 mt-1 ${isUser ? 'text-right' : ''}`}>
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatMessage

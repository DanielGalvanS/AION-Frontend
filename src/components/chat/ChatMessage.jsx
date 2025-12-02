import React, { useState } from 'react'
import { User, Sparkles, CheckCircle2, Loader2, ChevronDown, ChevronUp, Link2, AlertCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import AIResponseRenderer from './AIResponseRenderer'

// Patrones para detectar errores/necesidad de conexión de Jira
const JIRA_CONNECTION_PATTERNS = [
  /no tienes? jira conectad[oa]/i,
  /conecta tu cuenta de jira/i,
  /necesitas? conectar jira/i,
  /jira no está conectad[oa]/i,
  /sin conexión a jira/i,
  /connect your jira/i,
  /jira is not connected/i,
]

const JIRA_TOKEN_ERROR_PATTERNS = [
  /token.*expir/i,
  /token.*invalid/i,
  /sesión.*expirad/i,
  /session.*expired/i,
  /unauthorized.*jira/i,
  /jira.*unauthorized/i,
  /reconecta.*jira/i,
  /reconnect.*jira/i,
  /credenciales.*jira.*inválid/i,
  /jira.*credentials.*invalid/i,
  /error de autenticación.*jira/i,
  /jira.*authentication.*error/i,
]

// Mapeo de herramientas Jira a labels amigables
const JIRA_TOOL_LABELS = {
  jira_search: '🔍 Buscando en Jira',
  jira_get_issue: '📋 Obteniendo issue',
  jira_create_issue: '📝 Creando issue',
  jira_update_issue: '✏️ Actualizando issue',
  jira_transition_issue: '🔄 Cambiando estado',
  jira_add_comment: '💬 Agregando comentario',
  jira_get_projects: '📁 Obteniendo proyectos',
  jira_get_transitions: '🔀 Obteniendo transiciones',
  jira_assign_issue: '👤 Asignando issue',
}

/**
 * Detecta si el contenido necesita conexión de Jira
 */
const detectJiraConnectionNeeded = (text) => {
  if (!text) return { needed: false, type: null }

  for (const pattern of JIRA_CONNECTION_PATTERNS) {
    if (pattern.test(text)) {
      return { needed: true, type: 'connect' }
    }
  }

  for (const pattern of JIRA_TOKEN_ERROR_PATTERNS) {
    if (pattern.test(text)) {
      return { needed: true, type: 'reconnect' }
    }
  }

  return { needed: false, type: null }
}

/**
 * Componente de mensaje de chat mejorado
 * Con timeline compacto integrado y expandible
 */
export function ChatMessage({ message, onAction }) {
  const { role, content, type, data, actions, isStreaming, timestamp, metadata } = message
  const [showEvents, setShowEvents] = useState(false)
  const navigate = useNavigate()

  const isUser = role === 'user'
  const isSystem = role === 'system'
  const statusEvents = Array.isArray(metadata?.events) ? metadata.events : []
  const hasEvents = statusEvents.length > 0

  const formatEventTime = (value) => {
    if (!value) return null
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return null
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  const formatToolLabel = (tool) => {
    if (!tool) return null
    // Usar label amigable para herramientas de Jira
    if (JIRA_TOOL_LABELS[tool]) {
      return JIRA_TOOL_LABELS[tool]
    }
    return tool.replace(/[-_]/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
  }

  // Detectar si el mensaje necesita acción de Jira
  const jiraAction = !isUser && !isStreaming ? detectJiraConnectionNeeded(content) : { needed: false, type: null }

  const handleJiraAction = () => {
    navigate('/integrations')
  }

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
      <div className={`max-w-[85%] ${isUser ? 'flex flex-col items-end' : ''}`}>
        {/* Bubble del mensaje con timeline integrado */}
        <div
          className={`
            inline-block rounded-2xl overflow-hidden
            transition-all duration-200
            ${isUser
              ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-md shadow-md shadow-blue-500/20'
              : isSystem
                ? 'bg-gray-100 text-gray-700 rounded-bl-md'
                : 'bg-white text-gray-800 rounded-bl-md shadow-sm border border-gray-100'
            }
          `}
        >
          {/* Timeline de eventos - DENTRO del bubble, solo visible durante streaming */}
          {!isUser && hasEvents && isStreaming && (
            <div className="px-4 pt-3 pb-2 bg-gradient-to-br from-slate-50/50 to-indigo-50/30 border-b border-indigo-100/50 animate-slideDown">
              <div className="flex items-start gap-2">
                {/* Línea vertical del timeline */}
                <div className="flex flex-col items-center pt-0.5">
                  {statusEvents.map((event, index) => {
                    const isActive = index === statusEvents.length - 1
                    const isLast = index === statusEvents.length - 1

                    return (
                      <React.Fragment key={event.id || `${message.id}-dot-${index}`}>
                        {/* Punto del timeline */}
                        <div className="relative flex items-center justify-center">
                          {isActive ? (
                            <Loader2 className="w-3 h-3 text-indigo-500 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          )}
                        </div>

                        {/* Línea conectora */}
                        {!isLast && (
                          <div className="w-0.5 h-3 bg-gradient-to-b from-indigo-200 to-indigo-100" />
                        )}
                      </React.Fragment>
                    )
                  })}
                </div>

                {/* Contenido de eventos */}
                <div className="flex flex-col gap-2 min-w-0 flex-1">
                  {statusEvents.map((event, index) => {
                    const isActive = index === statusEvents.length - 1
                    const eventTime = formatEventTime(event.timestamp)
                    const toolLabel = formatToolLabel(event.tool)

                    return (
                      <div
                        key={event.id || `${message.id}-event-${index}`}
                        className={`
                          flex items-center gap-2 min-h-[20px]
                          transition-all duration-200
                          ${isActive ? 'opacity-100' : 'opacity-75'}
                        `}
                      >
                        <div className="flex-1 min-w-0 flex items-baseline gap-2">
                          <span className={`
                            text-xs leading-tight font-medium truncate
                            ${isActive ? 'text-indigo-700' : 'text-slate-600'}
                          `}>
                            {event.text || 'Procesando...'}
                          </span>

                          {toolLabel && (
                            <span className={`
                              text-[9px] uppercase tracking-wider font-semibold whitespace-nowrap
                              ${isActive ? 'text-indigo-400' : 'text-slate-400'}
                            `}>
                              {toolLabel}
                            </span>
                          )}
                        </div>

                        {eventTime && (
                          <span className="text-[9px] text-slate-400 whitespace-nowrap tabular-nums">
                            {eventTime}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Botón para expandir/colapsar eventos (solo visible cuando NO está streaming) */}
          {!isUser && hasEvents && !isStreaming && (
            <button
              onClick={() => setShowEvents(!showEvents)}
              className="w-full px-4 py-2 flex items-center justify-between gap-2 bg-gradient-to-r from-slate-50 to-indigo-50/30 border-b border-indigo-100/50 hover:from-slate-100 hover:to-indigo-50/50 transition-all duration-200 group"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-xs font-medium text-slate-600">
                  {statusEvents.length} {statusEvents.length === 1 ? 'acción ejecutada' : 'acciones ejecutadas'}
                </span>
              </div>
              {showEvents ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
              )}
            </button>
          )}

          {/* Timeline expandido (cuando showEvents es true) */}
          {!isUser && hasEvents && !isStreaming && showEvents && (
            <div className="px-4 py-3 bg-gradient-to-br from-slate-50/50 to-indigo-50/30 border-b border-indigo-100/50 animate-expandDown">
              <div className="flex items-start gap-2">
                {/* Línea vertical del timeline */}
                <div className="flex flex-col items-center pt-0.5">
                  {statusEvents.map((event, index) => {
                    const isLast = index === statusEvents.length - 1

                    return (
                      <React.Fragment key={event.id || `${message.id}-expanded-dot-${index}`}>
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        {!isLast && (
                          <div className="w-0.5 h-3 bg-gradient-to-b from-indigo-200 to-indigo-100" />
                        )}
                      </React.Fragment>
                    )
                  })}
                </div>

                {/* Contenido de eventos */}
                <div className="flex flex-col gap-2 min-w-0 flex-1">
                  {statusEvents.map((event, index) => {
                    const eventTime = formatEventTime(event.timestamp)
                    const toolLabel = formatToolLabel(event.tool)

                    return (
                      <div
                        key={event.id || `${message.id}-expanded-event-${index}`}
                        className="flex items-center gap-2 min-h-[20px] opacity-75 hover:opacity-100 transition-opacity"
                      >
                        <div className="flex-1 min-w-0 flex items-baseline gap-2">
                          <span className="text-xs leading-tight font-medium text-slate-600 truncate">
                            {event.text || 'Procesando...'}
                          </span>

                          {toolLabel && (
                            <span className="text-[9px] uppercase tracking-wider font-semibold text-slate-400 whitespace-nowrap">
                              {toolLabel}
                            </span>
                          )}
                        </div>

                        {eventTime && (
                          <span className="text-[9px] text-slate-400 whitespace-nowrap tabular-nums">
                            {eventTime}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Contenido del mensaje */}
          <div className="px-4 py-2.5">
            {/* Indicador cuando está streaming pero sin contenido aún */}
            {isStreaming && !content && (
              <div className="flex items-center gap-2 text-gray-400 min-w-[120px]">
                <span className="text-sm">Escribiendo</span>
                <span className="flex gap-0.5">
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
              </div>
            )}

            {/* Mensaje de texto simple */}
            {(!type || type === 'text') && content && (
              isUser ? (
                <div className="text-sm whitespace-pre-wrap leading-relaxed">
                  {content}
                </div>
              ) : (
                <div className="text-sm leading-relaxed text-gray-700">
                  <AIResponseRenderer
                    response={{ type: 'text', content }}
                    onAction={onAction}
                  />
                </div>
              )
            )}

            {/* Streaming indicator - cuando hay contenido y sigue llegando más */}
            {isStreaming && content && (
              <div className="flex items-center gap-1 mt-1.5">
                <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            )}
          </div>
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

        {/* Botón de acción de Jira cuando se detecta error de conexión */}
        {jiraAction.needed && (
          <div className="mt-3 animate-fadeIn">
            <div className="inline-flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-blue-700">
                {jiraAction.type === 'reconnect'
                  ? 'Tu sesión de Jira ha expirado'
                  : 'Jira no está conectado'}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={handleJiraAction}
                className="ml-2 h-7 text-xs border-blue-300 text-blue-700 hover:bg-blue-100 hover:border-blue-400"
              >
                <Link2 className="w-3 h-3 mr-1" />
                {jiraAction.type === 'reconnect' ? 'Reconectar Jira' : 'Conectar Jira'}
              </Button>
            </div>
          </div>
        )}

        {/* Timestamp */}
        {timestamp && (
          <div className="text-[10px] text-gray-400 mt-1.5">
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideDown {
          from { 
            opacity: 0; 
            max-height: 0;
            transform: translateY(-10px);
          }
          to { 
            opacity: 1; 
            max-height: 500px;
            transform: translateY(0);
          }
        }
        
        @keyframes expandDown {
          from { 
            opacity: 0;
            max-height: 0;
          }
          to { 
            opacity: 1;
            max-height: 500px;
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        
        .animate-slideDown {
          animation: slideDown 0.3s ease-out forwards;
        }
        
        .animate-expandDown {
          animation: expandDown 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  )
}

export default ChatMessage
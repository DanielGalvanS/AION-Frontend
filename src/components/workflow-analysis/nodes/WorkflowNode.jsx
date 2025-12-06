import React, { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import { AlertTriangle, Clock, FileText } from 'lucide-react'

/**
 * Nodo personalizado para el workflow de ReactFlow
 */
function WorkflowNode({ data, selected }) {
  const { name, avgTimeHours, issueCount, isBottleneck, category } = data

  const getCategoryStyles = () => {
    switch (category) {
      case 'todo':
        return 'bg-gray-50 border-gray-300'
      case 'in_progress':
        return 'bg-blue-50 border-blue-300'
      case 'done':
        return 'bg-green-50 border-green-300'
      default:
        return 'bg-white border-gray-200'
    }
  }

  const formatTime = (hours) => {
    if (!hours || hours === 0) return '-'
    if (hours < 1) return `${Math.round(hours * 60)}m`
    if (hours < 24) return `${hours.toFixed(1)}h`
    const days = hours / 24
    if (days < 7) return `${days.toFixed(1)}d`
    return `${(days / 7).toFixed(1)}w`
  }

  return (
    <div
      className={`
        px-4 py-3 rounded-xl border-2 shadow-sm min-w-[140px]
        transition-all duration-200
        ${isBottleneck
          ? 'bg-red-50 border-red-400 shadow-red-200/50 shadow-lg animate-pulse-subtle'
          : getCategoryStyles()
        }
        ${selected ? 'ring-2 ring-indigo-400 ring-offset-2' : ''}
      `}
    >
      {/* Handle izquierdo (entrada) */}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white"
      />

      {/* Contenido del nodo */}
      <div className="flex flex-col gap-1.5">
        {/* Nombre */}
        <div className="flex items-center gap-1.5">
          {isBottleneck && (
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
          )}
          <span className={`font-semibold text-sm ${isBottleneck ? 'text-red-700' : 'text-gray-800'}`}>
            {name}
          </span>
        </div>

        {/* Métricas */}
        <div className="flex items-center justify-between gap-3 text-xs">
          <div className={`flex items-center gap-1 ${isBottleneck ? 'text-red-600' : 'text-gray-500'}`}>
            <Clock className="w-3 h-3" />
            <span>{formatTime(avgTimeHours)}</span>
          </div>
          <div className={`
            flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs font-medium
            ${isBottleneck
              ? 'bg-red-200 text-red-700'
              : 'bg-gray-200 text-gray-700'
            }
          `}>
            <FileText className="w-3 h-3" />
            <span>{issueCount || 0}</span>
          </div>
        </div>
      </div>

      {/* Handle derecho (salida) */}
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-gray-400 !border-2 !border-white"
      />

      {/* Estilos de animación */}
      <style>{`
        @keyframes pulse-subtle {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
          50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
        }
        .animate-pulse-subtle {
          animation: pulse-subtle 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}

export default memo(WorkflowNode)

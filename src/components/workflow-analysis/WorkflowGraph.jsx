import React, { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { AlertTriangle, Clock, CheckCircle2, ArrowRight } from 'lucide-react'

/**
 * Visualización del grafo de workflow de Jira
 *
 * Muestra estados y transiciones con métricas
 * Nota: Para una versión más avanzada, usar ReactFlow
 *
 * @param {Object} props
 * @param {Object} props.graph - { nodes: WorkflowNode[], edges: WorkflowEdge[] }
 */
export function WorkflowGraph({ graph, onNodeClick }) {
  if (!graph?.nodes || graph.nodes.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-gray-500">
          No hay datos de workflow disponibles
        </CardContent>
      </Card>
    )
  }

  // Agrupar nodos por categoría
  const groupedNodes = useMemo(() => {
    const groups = {
      todo: [],
      in_progress: [],
      done: []
    }
    graph.nodes.forEach(node => {
      const category = node.category || 'in_progress'
      if (groups[category]) {
        groups[category].push(node)
      }
    })
    return groups
  }, [graph.nodes])

  // Calcular posiciones de edges
  const edgesMap = useMemo(() => {
    const map = new Map()
    graph.edges?.forEach(edge => {
      const key = `${edge.source}-${edge.target}`
      map.set(key, edge)
    })
    return map
  }, [graph.edges])

  const getCategoryColor = (category) => {
    switch (category) {
      case 'todo': return 'border-gray-400 bg-gray-50'
      case 'in_progress': return 'border-blue-400 bg-blue-50'
      case 'done': return 'border-green-400 bg-green-50'
      default: return 'border-gray-300 bg-white'
    }
  }

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'todo': return 'Por Hacer'
      case 'in_progress': return 'En Progreso'
      case 'done': return 'Completado'
      default: return category
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <span>Flujo de Trabajo</span>
          {graph.metrics && (
            <Badge variant="outline" className="text-xs font-normal">
              {graph.metrics.totalIssues} issues analizados
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="flex gap-8 overflow-x-auto pb-4">
            {/* Columnas por categoría */}
            {['todo', 'in_progress', 'done'].map(category => (
              <div key={category} className="flex-shrink-0 min-w-[200px]">
                {/* Header de columna */}
                <div className="text-xs font-medium text-gray-500 mb-3 text-center uppercase tracking-wider">
                  {getCategoryLabel(category)}
                </div>

                {/* Nodos */}
                <div className="space-y-3">
                  {groupedNodes[category].map(node => (
                    <WorkflowNode
                      key={node.id}
                      node={node}
                      categoryColor={getCategoryColor(category)}
                      onClick={() => onNodeClick?.(node)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Leyenda */}
          <div className="mt-4 pt-4 border-t flex items-center gap-4 text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-red-100 border border-red-400" />
              <span>Cuello de botella</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Tiempo promedio en estado</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-mono bg-gray-100 px-1 rounded">n</span>
              <span>Issues actuales</span>
            </div>
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  )
}

/**
 * Nodo individual del workflow
 */
function WorkflowNode({ node, categoryColor, onClick }) {
  const isBottleneck = node.isBottleneck
  const avgTime = formatTime(node.avgTimeHours)

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={`
            p-3 rounded-lg border-2 cursor-pointer transition-all
            hover:shadow-md hover:scale-[1.02]
            ${isBottleneck ? 'border-red-400 bg-red-50' : categoryColor}
          `}
          onClick={onClick}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate flex items-center gap-1">
                {node.name}
                {isBottleneck && (
                  <AlertTriangle className="w-3 h-3 text-red-500 flex-shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {avgTime}
                </span>
              </div>
            </div>
            <Badge
              variant="secondary"
              className={`text-xs ${isBottleneck ? 'bg-red-200 text-red-700' : ''}`}
            >
              {node.issueCount || 0}
            </Badge>
          </div>
        </div>
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-xs">
        <div className="space-y-1">
          <div className="font-medium">{node.name}</div>
          <div className="text-xs space-y-0.5">
            <div>Tiempo promedio: {avgTime}</div>
            <div>Issues actuales: {node.issueCount || 0}</div>
            {isBottleneck && (
              <div className="text-red-600 font-medium">
                ⚠️ Identificado como cuello de botella
              </div>
            )}
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

/**
 * Formatea horas a string legible
 */
function formatTime(hours) {
  if (!hours || hours === 0) return '-'
  if (hours < 1) return `${Math.round(hours * 60)}m`
  if (hours < 24) return `${hours.toFixed(1)}h`
  const days = hours / 24
  if (days < 7) return `${days.toFixed(1)}d`
  return `${(days / 7).toFixed(1)}w`
}

export default WorkflowGraph

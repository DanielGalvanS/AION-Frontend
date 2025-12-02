import React, { useMemo, useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Activity,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Circle,
  GitBranch,
  GitCompare,
  User,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react'

/**
 * Visualización de workflow estilo Git Graph
 * Con tooltips detallados y comparación de sprints
 */
export function WorkflowFlowGraph({
  sprints = [], // Lista de sprints disponibles
  currentSprintId, // Sprint actualmente seleccionado
  onSprintChange, // Callback cuando cambia el sprint
  onNodeClick
}) {
  // Estado para sprint seleccionado y comparación
  const [selectedSprintId, setSelectedSprintId] = useState(currentSprintId)
  const [compareSprintId, setCompareSprintId] = useState(null)
  const [showComparison, setShowComparison] = useState(false)

  // Estado para tooltip
  const [hoveredNode, setHoveredNode] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const svgRef = useRef(null)

  // Obtener datos del sprint seleccionado
  const selectedSprint = sprints.find(s => s.id === selectedSprintId) || sprints[0]
  const compareSprint = compareSprintId ? sprints.find(s => s.id === compareSprintId) : null

  const graph = selectedSprint?.workflow || {}
  const nodes = graph?.nodes || []
  const edges = graph?.edges || []
  const metrics = graph?.metrics || {}

  const previousNodes = compareSprint?.workflow?.nodes || []
  const previousMetrics = compareSprint?.workflow?.metrics || {}

  // Cuando cambia el sprint, notificar al padre
  const handleSprintChange = (sprintId) => {
    setSelectedSprintId(sprintId)
    onSprintChange?.(sprintId)
  }

  // Cuando activa comparación, seleccionar el sprint anterior por defecto
  const handleToggleComparison = () => {
    if (!showComparison) {
      // Al activar, seleccionar el sprint anterior al actual
      const currentIndex = sprints.findIndex(s => s.id === selectedSprintId)
      if (currentIndex > 0) {
        setCompareSprintId(sprints[currentIndex - 1].id)
      } else if (sprints.length > 1) {
        setCompareSprintId(sprints[1].id)
      }
    }
    setShowComparison(!showComparison)
  }

  // Organizar nodos por categoría y calcular posiciones
  const { nodePositions, lanes } = useMemo(() => {
    const positions = new Map()
    const laneMap = { todo: 0, in_progress: 1, done: 2 }

    // Agrupar por categoría
    const grouped = { todo: [], in_progress: [], done: [] }
    nodes.forEach(node => {
      const cat = node.category || 'in_progress'
      if (grouped[cat]) grouped[cat].push(node)
    })

    // Calcular posiciones X basadas en orden
    let xPos = 0
    const nodeOrder = [...grouped.todo, ...grouped.in_progress, ...grouped.done]

    nodeOrder.forEach((node, idx) => {
      positions.set(node.id, {
        x: 60 + idx * 120,
        y: laneMap[node.category || 'in_progress'],
        node
      })
    })

    return {
      nodePositions: positions,
      lanes: [0, 1, 2] // Solo índices de lanes, sin labels
    }
  }, [nodes])

  // Generar paths SVG para las conexiones
  const connections = useMemo(() => {
    return edges.map((edge, idx) => {
      const source = nodePositions.get(edge.source)
      const target = nodePositions.get(edge.target)

      if (!source || !target) return null

      const isReturn = source.x > target.x // Es un "regreso"
      const sourceY = 40 + source.y * 60
      const targetY = 40 + target.y * 60

      // Crear curva bezier suave
      const midX = (source.x + target.x) / 2

      let path
      if (isReturn) {
        // Curva hacia arriba para regresos
        const curveY = Math.min(sourceY, targetY) - 30
        path = `M ${source.x} ${sourceY}
                Q ${source.x} ${curveY}, ${midX} ${curveY}
                Q ${target.x} ${curveY}, ${target.x} ${targetY}`
      } else if (sourceY !== targetY) {
        // Curva suave entre diferentes lanes
        path = `M ${source.x} ${sourceY}
                C ${source.x + 40} ${sourceY}, ${target.x - 40} ${targetY}, ${target.x} ${targetY}`
      } else {
        // Línea recta en el mismo lane
        path = `M ${source.x} ${sourceY} L ${target.x} ${targetY}`
      }

      return {
        id: `edge-${idx}`,
        path,
        isReturn,
        count: edge.transitionCount
      }
    }).filter(Boolean)
  }, [edges, nodePositions])

  // Calcular ancho del SVG
  const svgWidth = Math.max(600, nodes.length * 120 + 160)

  // Mapear datos del sprint anterior para comparación
  const previousNodeMap = useMemo(() => {
    const map = new Map()
    previousNodes.forEach(node => {
      map.set(node.id, node)
    })
    return map
  }, [previousNodes])

  // Calcular diferencias para comparación
  const getComparison = (node) => {
    const prev = previousNodeMap.get(node.id)
    if (!prev) return null

    const timeDiff = node.avgTimeHours - (prev.avgTimeHours || 0)
    const countDiff = node.issueCount - (prev.issueCount || 0)

    return {
      timeDiff,
      countDiff,
      timeImproved: timeDiff < 0,
      countImproved: countDiff < 0,
      prevTime: prev.avgTimeHours,
      prevCount: prev.issueCount
    }
  }

  // Handler para hover en nodos
  const handleNodeHover = (node, event) => {
    if (!node) {
      setHoveredNode(null)
      return
    }

    // Usar posición fija relativa al viewport
    setTooltipPos({
      x: event.clientX,
      y: event.clientY
    })
    setHoveredNode(node)
  }

  if (nodes.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-gray-500">
          <GitBranch className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p>No hay datos de workflow disponibles</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3 border-b bg-slate-50/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <CardTitle className="text-base flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-indigo-500" />
              Workflow
            </CardTitle>

            {/* Selector de Sprint */}
            {sprints.length > 0 && (
              <div className="flex items-center gap-2">
                <select
                  value={selectedSprintId}
                  onChange={(e) => handleSprintChange(e.target.value)}
                  className="text-sm border border-gray-200 rounded-md px-3 py-1.5 bg-white outline-none focus:border-indigo-500 font-medium"
                >
                  {sprints.map(sprint => (
                    <option key={sprint.id} value={sprint.id}>
                      {sprint.name} {sprint.isCurrent && '(Actual)'}
                    </option>
                  ))}
                </select>

                {/* Botón de comparar */}
                <Button
                  variant={showComparison ? "default" : "outline"}
                  size="sm"
                  onClick={handleToggleComparison}
                  className={`text-xs gap-1.5 ${showComparison ? 'bg-indigo-600 hover:bg-indigo-700' : ''}`}
                  disabled={sprints.length < 2}
                >
                  <GitCompare className="w-3.5 h-3.5" />
                  Comparar
                </Button>

                {/* Selector de sprint a comparar */}
                {showComparison && (
                  <select
                    value={compareSprintId || ''}
                    onChange={(e) => setCompareSprintId(e.target.value)}
                    className="text-sm border border-indigo-200 rounded-md px-3 py-1.5 bg-indigo-50 outline-none focus:border-indigo-500"
                  >
                    {sprints
                      .filter(s => s.id !== selectedSprintId)
                      .map(sprint => (
                        <option key={sprint.id} value={sprint.id}>
                          vs {sprint.name}
                        </option>
                      ))}
                  </select>
                )}
              </div>
            )}
          </div>

          {/* Métricas */}
          {metrics && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs gap-1 bg-white">
                <TrendingUp className="w-3 h-3 text-green-500" />
                {metrics.throughput}/sem
                {showComparison && previousMetrics.throughput != null && (
                  <span className={`ml-1 ${metrics.throughput > previousMetrics.throughput ? 'text-green-600' : metrics.throughput < previousMetrics.throughput ? 'text-red-500' : 'text-gray-500'}`}>
                    ({metrics.throughput > previousMetrics.throughput ? '+' : ''}{metrics.throughput - previousMetrics.throughput})
                  </span>
                )}
              </Badge>
              <Badge variant="outline" className="text-xs gap-1 bg-white">
                <Clock className="w-3 h-3 text-blue-500" />
                {metrics.avgCycleTime}d
                {showComparison && previousMetrics.avgCycleTime != null && (
                  <span className={`ml-1 ${metrics.avgCycleTime < previousMetrics.avgCycleTime ? 'text-green-600' : metrics.avgCycleTime > previousMetrics.avgCycleTime ? 'text-red-500' : 'text-gray-500'}`}>
                    ({metrics.avgCycleTime < previousMetrics.avgCycleTime ? '' : '+'}{(metrics.avgCycleTime - previousMetrics.avgCycleTime).toFixed(1)})
                  </span>
                )}
              </Badge>
              <Badge className="text-xs bg-indigo-100 text-indigo-700 hover:bg-indigo-100">
                {metrics.totalIssues} issues
              </Badge>
            </div>
          )}
        </div>

        {/* Info del sprint seleccionado */}
        {selectedSprint && (
          <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
            <span>{selectedSprint.startDate} - {selectedSprint.endDate}</span>
            {selectedSprint.isCurrent && (
              <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200">
                Sprint Activo
              </Badge>
            )}
            {showComparison && compareSprint && (
              <span className="text-indigo-600">
                Comparando con: {compareSprint.name} ({compareSprint.startDate} - {compareSprint.endDate})
              </span>
            )}
          </div>
        )}
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <div className="min-w-fit p-6">
            {/* SVG del grafo */}
            <div className="relative">
            <svg
              ref={svgRef}
              width={svgWidth}
              height="220"
              className="overflow-visible"
              onMouseLeave={() => setHoveredNode(null)}
            >
              {/* Definiciones para gradientes y markers */}
              <defs>
                {/* Gradiente para líneas principales */}
                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#94a3b8" />
                  <stop offset="50%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#22c55e" />
                </linearGradient>

                {/* Gradiente para línea de retorno */}
                <linearGradient id="returnGradient" x1="100%" y1="0%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#f97316" />
                  <stop offset="100%" stopColor="#ef4444" />
                </linearGradient>

                {/* Marker para flechas */}
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 10 3.5, 0 7"
                    fill="#6366f1"
                  />
                </marker>

                <marker
                  id="arrowhead-return"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon
                    points="0 0, 10 3.5, 0 7"
                    fill="#f97316"
                  />
                </marker>

                {/* Filtro de glow */}
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>

              {/* Líneas de lane (fondo) */}
              {lanes.map((lane, idx) => (
                <g key={idx}>
                  {/* Línea horizontal del lane */}
                  <line
                    x1="20"
                    y1={40 + idx * 60}
                    x2={svgWidth - 20}
                    y2={40 + idx * 60}
                    stroke="#e2e8f0"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                </g>
              ))}

              {/* Conexiones/Edges */}
              {connections.map((conn) => (
                <g key={conn.id}>
                  {/* Línea de conexión */}
                  <path
                    d={conn.path}
                    fill="none"
                    stroke={conn.isReturn ? 'url(#returnGradient)' : '#6366f1'}
                    strokeWidth={Math.min(Math.max(conn.count / 15, 1.5), 3)}
                    strokeLinecap="round"
                    markerEnd={conn.isReturn ? 'url(#arrowhead-return)' : 'url(#arrowhead)'}
                    className="transition-all duration-300"
                    style={{
                      opacity: 0.7
                    }}
                  />
                  {/* Animación de flujo */}
                  <path
                    d={conn.path}
                    fill="none"
                    stroke={conn.isReturn ? '#fbbf24' : '#818cf8'}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="8 16"
                    className="animate-flow"
                  />
                </g>
              ))}

              {/* Nodos */}
              {Array.from(nodePositions.values()).map(({ x, y, node }) => {
                const yPos = 40 + y * 60
                const isBottleneck = node.isBottleneck
                const comparison = showComparison ? getComparison(node) : null

                return (
                  <g
                    key={node.id}
                    className="cursor-pointer group"
                    onClick={() => onNodeClick?.(node)}
                    onMouseEnter={(e) => handleNodeHover(node, e)}
                    onMouseMove={(e) => handleNodeHover(node, e)}
                    onMouseLeave={() => setHoveredNode(null)}
                  >

                    {/* Círculo principal del nodo */}
                    <circle
                      cx={x}
                      cy={yPos}
                      r="16"
                      fill={isBottleneck ? '#fef2f2' : '#fff'}
                      stroke={isBottleneck ? '#ef4444' : getNodeColor(node.category)}
                      strokeWidth="3"
                      className="transition-all duration-200 group-hover:scale-110"
                      style={{ transformOrigin: `${x}px ${yPos}px` }}
                    />

                    {/* Icono interior */}
                    <g transform={`translate(${x - 6}, ${yPos - 6})`}>
                      {isBottleneck ? (
                        <AlertTriangle className="w-3 h-3 text-red-500" width="12" height="12" />
                      ) : node.category === 'done' ? (
                        <CheckCircle2 className="w-3 h-3 text-green-500" width="12" height="12" />
                      ) : (
                        <Circle className="w-3 h-3" width="12" height="12" fill={getNodeColor(node.category)} />
                      )}
                    </g>

                    {/* Etiqueta del nodo */}
                    <g className="transition-opacity">
                      {/* Fondo de la etiqueta */}
                      <rect
                        x={x - 45}
                        y={yPos + 22}
                        width="90"
                        height="36"
                        rx="6"
                        fill="white"
                        stroke={isBottleneck ? '#fecaca' : '#e2e8f0'}
                        strokeWidth="1"
                        className="group-hover:stroke-indigo-300 transition-colors"
                      />

                      {/* Nombre del estado */}
                      <text
                        x={x}
                        y={yPos + 38}
                        fontSize="11"
                        fontWeight="600"
                        fill={isBottleneck ? '#dc2626' : '#334155'}
                        textAnchor="middle"
                      >
                        {truncate(node.name, 12)}
                      </text>

                      {/* Métricas */}
                      <text
                        x={x}
                        y={yPos + 52}
                        fontSize="9"
                        fill="#64748b"
                        textAnchor="middle"
                      >
                        {formatTime(node.avgTimeHours)} · {node.currentIssueCount ?? node.issueCount} issues
                      </text>
                    </g>

                    {/* Badge de cantidad (círculo pequeño) */}
                    <circle
                      cx={x + 12}
                      cy={yPos - 12}
                      r="10"
                      fill={isBottleneck ? '#ef4444' : '#6366f1'}
                      className="transition-transform group-hover:scale-110"
                      style={{ transformOrigin: `${x + 12}px ${yPos - 12}px` }}
                    />
                    <text
                      x={x + 12}
                      y={yPos - 8}
                      fontSize="8"
                      fontWeight="bold"
                      fill="white"
                      textAnchor="middle"
                    >
                      {node.currentIssueCount ?? node.issueCount}
                    </text>

                    {/* Indicador de comparación */}
                    {comparison && (
                      <g transform={`translate(${x - 12}, ${yPos - 18})`}>
                        <circle
                          r="8"
                          cx="0"
                          cy="0"
                          fill={comparison.timeImproved ? '#22c55e' : comparison.timeDiff === 0 ? '#94a3b8' : '#ef4444'}
                          className="transition-all"
                        />
                        <text
                          x="0"
                          y="3"
                          fontSize="10"
                          fontWeight="bold"
                          fill="white"
                          textAnchor="middle"
                        >
                          {comparison.timeImproved ? '↓' : comparison.timeDiff === 0 ? '−' : '↑'}
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}
            </svg>

            </div>

            {/* Leyenda */}
            <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-slate-400" />
                <span>Por hacer</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-indigo-500" />
                <span>En progreso</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span>Completado</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                <span>Cuello de botella</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-0.5 bg-gradient-to-r from-orange-400 to-red-400 rounded" />
                <span>Retorno</span>
              </div>
              {showComparison && (
                <>
                  <div className="border-l pl-4 flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center text-white text-[8px] font-bold">↓</div>
                    <span>Mejoró</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-white text-[8px] font-bold">↑</div>
                    <span>Empeoró</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>

      {/* Estilos de animación */}
      <style>{`
        @keyframes flow {
          from { stroke-dashoffset: 24; }
          to { stroke-dashoffset: 0; }
        }
        .animate-flow {
          animation: flow 1s linear infinite;
        }
      `}</style>

      {/* Tooltip - Position fixed para que se muestre sobre todo */}
      {hoveredNode && (
        <div
          className="fixed z-[9999] pointer-events-none"
          style={{
            left: tooltipPos.x + 15,
            top: tooltipPos.y + 10,
          }}
        >
          <div className="bg-white rounded-lg shadow-2xl border border-slate-200 p-4 w-72 max-h-[400px] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-3 pb-2 border-b">
              <h4 className="font-semibold text-slate-800">{hoveredNode.name}</h4>
              {hoveredNode.isBottleneck && (
                <Badge variant="destructive" className="text-xs">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Bottleneck
                </Badge>
              )}
            </div>

            {/* Métricas actuales */}
            <div className="space-y-2 mb-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Tiempo promedio
                </span>
                <span className="font-medium text-slate-700">
                  {formatTime(hoveredNode.avgTimeHours)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5" />
                  Actualmente aquí
                </span>
                <span className="font-medium text-slate-700">{hoveredNode.currentIssueCount ?? hoveredNode.issueCount}</span>
              </div>
              {hoveredNode.currentIssueCount !== undefined && hoveredNode.issueCount !== hoveredNode.currentIssueCount && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400 text-xs">Total histórico</span>
                  <span className="text-slate-500 text-xs">{hoveredNode.issueCount}</span>
                </div>
              )}
              {hoveredNode.targetTime && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Target</span>
                  <span className={`font-medium ${hoveredNode.avgTimeHours > hoveredNode.targetTime ? 'text-red-500' : 'text-green-500'}`}>
                    {formatTime(hoveredNode.targetTime)}
                    {hoveredNode.avgTimeHours > hoveredNode.targetTime ? ' (excedido)' : ' (ok)'}
                  </span>
                </div>
              )}
            </div>

            {/* Comparación con sprint seleccionado */}
            {showComparison && compareSprint && getComparison(hoveredNode) && (
              <div className="pt-2 border-t">
                <p className="text-xs font-medium text-slate-500 mb-2">vs {compareSprint.name}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className={`rounded-md p-2 text-center ${getComparison(hoveredNode).timeImproved ? 'bg-green-50' : 'bg-red-50'}`}>
                    <div className={`text-xs ${getComparison(hoveredNode).timeImproved ? 'text-green-600' : 'text-red-600'}`}>
                      {getComparison(hoveredNode).timeImproved ? <ArrowDown className="w-3 h-3 inline" /> : <ArrowUp className="w-3 h-3 inline" />}
                      {' '}{Math.abs(getComparison(hoveredNode).timeDiff).toFixed(1)}h
                    </div>
                    <div className="text-[10px] text-slate-500">Tiempo</div>
                  </div>
                  <div className={`rounded-md p-2 text-center ${getComparison(hoveredNode).countImproved ? 'bg-green-50' : getComparison(hoveredNode).countDiff === 0 ? 'bg-slate-50' : 'bg-red-50'}`}>
                    <div className={`text-xs ${getComparison(hoveredNode).countImproved ? 'text-green-600' : getComparison(hoveredNode).countDiff === 0 ? 'text-slate-500' : 'text-red-600'}`}>
                      {getComparison(hoveredNode).countDiff > 0 ? '+' : ''}{getComparison(hoveredNode).countDiff}
                    </div>
                    <div className="text-[10px] text-slate-500">Issues</div>
                  </div>
                </div>
              </div>
            )}

            {/* Issues de ejemplo */}
            {hoveredNode.issues && hoveredNode.issues.length > 0 && (
              <div className="pt-2 mt-2 border-t">
                <p className="text-xs font-medium text-slate-500 mb-2">Issues en este estado</p>
                <div className="space-y-1.5 max-h-24 overflow-y-auto">
                  {hoveredNode.issues.slice(0, 3).map((issue, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs bg-slate-50 rounded px-2 py-1">
                      <span className="text-indigo-600 font-medium">{issue.key}</span>
                      <span className="text-slate-600 truncate flex-1">{issue.summary}</span>
                    </div>
                  ))}
                  {hoveredNode.issues.length > 3 && (
                    <p className="text-xs text-slate-400 text-center">+{hoveredNode.issues.length - 3} más</p>
                  )}
                </div>
              </div>
            )}

            {/* Responsables */}
            {hoveredNode.assignees && hoveredNode.assignees.length > 0 && (
              <div className="pt-2 mt-2 border-t">
                <p className="text-xs font-medium text-slate-500 mb-2">Responsables</p>
                <div className="flex flex-wrap gap-1">
                  {hoveredNode.assignees.map((assignee, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 rounded-full px-2 py-0.5">
                      <User className="w-3 h-3" />
                      {assignee.name}
                      <span className="text-indigo-400">({assignee.count})</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}

// Helpers
function getNodeColor(category) {
  switch (category) {
    case 'todo': return '#94a3b8'
    case 'in_progress': return '#6366f1'
    case 'done': return '#22c55e'
    default: return '#94a3b8'
  }
}

function formatTime(hours) {
  if (!hours || hours === 0) return '-'
  if (hours < 1) return `${Math.round(hours * 60)}m`
  if (hours < 24) return `${hours.toFixed(1)}h`
  const days = hours / 24
  if (days < 7) return `${days.toFixed(1)}d`
  return `${(days / 7).toFixed(1)}w`
}

function truncate(str, len) {
  if (!str) return ''
  return str.length > len ? str.slice(0, len) + '...' : str
}

export default WorkflowFlowGraph

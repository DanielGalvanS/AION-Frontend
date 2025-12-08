import React, { createContext, useContext, useState, useCallback, useRef } from 'react'

/**
 * Acciones MCP que afectan el workflow y requieren refetch
 */
const WORKFLOW_AFFECTING_ACTIONS = [
  'jira_transition_issue',
  'jira_create_issue',
  'jira_update_issue',
  'jira_assign_issue',
  'jira_delete_issue'
]

/**
 * Contexto para compartir estado del workflow entre chat y componentes
 */
const WorkflowContext = createContext(null)

/**
 * Provider del contexto de workflow
 */
export function WorkflowProvider({ children }) {
  // Estado del workflow actual
  const [workflowData, setWorkflowData] = useState(null)
  const [highlightedNodes, setHighlightedNodes] = useState([])
  const [selectedNode, setSelectedNode] = useState(null)
  const [lastAction, setLastAction] = useState(null)

  // Contador para forzar refetch
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  // Callbacks registrados para refetch
  const refetchCallbacksRef = useRef(new Set())

  /**
   * Registrar un callback para ser llamado cuando hay que refetch
   */
  const registerRefetchCallback = useCallback((callback) => {
    refetchCallbacksRef.current.add(callback)
    return () => {
      refetchCallbacksRef.current.delete(callback)
    }
  }, [])

  /**
   * Disparar refetch en todos los componentes registrados
   */
  const triggerRefetch = useCallback((reason = 'manual') => {
    console.log('[WorkflowContext] Triggering refetch:', reason)
    setRefreshTrigger(prev => prev + 1)

    // Llamar todos los callbacks registrados
    refetchCallbacksRef.current.forEach(callback => {
      try {
        callback(reason)
      } catch (err) {
        console.error('[WorkflowContext] Error en refetch callback:', err)
      }
    })
  }, [])

  /**
   * Notificar una accion del chat (desde useChatbot)
   * Si es una accion que afecta el workflow, dispara refetch
   */
  const notifyAction = useCallback((action) => {
    const { tool, type } = action || {}
    const actionType = tool || type

    console.log('[WorkflowContext] Action notified:', actionType)
    setLastAction({ ...action, timestamp: new Date().toISOString() })

    // Verificar si esta accion afecta el workflow
    if (actionType && WORKFLOW_AFFECTING_ACTIONS.includes(actionType)) {
      // Delay pequeño para dar tiempo al backend de procesar
      setTimeout(() => {
        triggerRefetch(actionType)
      }, 500)
    }
  }, [triggerRefetch])

  /**
   * Resaltar nodos en el grafo (usado desde el chat)
   */
  const highlightNodes = useCallback((nodeIds) => {
    setHighlightedNodes(Array.isArray(nodeIds) ? nodeIds : [nodeIds])

    // Auto-limpiar despues de 5 segundos
    setTimeout(() => {
      setHighlightedNodes([])
    }, 5000)
  }, [])

  /**
   * Limpiar highlights
   */
  const clearHighlights = useCallback(() => {
    setHighlightedNodes([])
  }, [])

  /**
   * Seleccionar un nodo (para mostrar detalles)
   */
  const selectNode = useCallback((node) => {
    setSelectedNode(node)
  }, [])

  /**
   * Actualizar datos del workflow
   */
  const updateWorkflowData = useCallback((data) => {
    setWorkflowData(data)
  }, [])

  const value = {
    // Estado
    workflowData,
    highlightedNodes,
    selectedNode,
    lastAction,
    refreshTrigger,

    // Acciones
    updateWorkflowData,
    highlightNodes,
    clearHighlights,
    selectNode,
    triggerRefetch,
    notifyAction,
    registerRefetchCallback,

    // Constantes
    WORKFLOW_AFFECTING_ACTIONS
  }

  return (
    <WorkflowContext.Provider value={value}>
      {children}
    </WorkflowContext.Provider>
  )
}

/**
 * Hook para usar el contexto de workflow
 */
export function useWorkflowContext() {
  const context = useContext(WorkflowContext)
  if (!context) {
    // Retornar un objeto noop si no hay provider (para compatibilidad)
    return {
      workflowData: null,
      highlightedNodes: [],
      selectedNode: null,
      lastAction: null,
      refreshTrigger: 0,
      updateWorkflowData: () => {},
      highlightNodes: () => {},
      clearHighlights: () => {},
      selectNode: () => {},
      triggerRefetch: () => {},
      notifyAction: () => {},
      registerRefetchCallback: () => () => {},
      WORKFLOW_AFFECTING_ACTIONS: []
    }
  }
  return context
}

export default WorkflowContext

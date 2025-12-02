# Workflow Analysis - Frontend Implementation Context

## Overview

El módulo de Workflow Analysis analiza flujos de trabajo de Jira, detecta cuellos de botella y genera sugerencias de optimización con IA.

**Arquitectura:**
```
Frontend (React) → Backend (Node.js) → MCP (Python) → Jira API
```

---

## Endpoints Disponibles

### 1. Análisis de Workflow

```
GET /api/jira/workflow/analysis
```

**Query Params:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| projectKey | string | ✅ | Clave del proyecto (ej: "SCRUM") |
| sprintId | string | ❌ | ID del sprint a analizar |
| includeSuggestions | string | ❌ | "true" (default) o "false" |

**Response:**
```typescript
interface WorkflowAnalysisResponse {
  ok: boolean;
  workflow: {
    nodes: WorkflowNode[];
    edges: WorkflowEdge[];
    metrics: WorkflowMetrics;
  };
  bottlenecks: Bottleneck[];
  suggestions: Suggestion[];
  meta: {
    projectKey: string;
    sprintId: string | null;
    analyzedAt: string; // ISO date
    issuesAnalyzed: number;
  };
}
```

---

### 2. Obtener Flujo Óptimo Guardado

```
GET /api/jira/workflow/optimal-flow
```

**Query Params:**
| Param | Type | Required |
|-------|------|----------|
| projectKey | string | ✅ |

**Response:**
```typescript
interface GetOptimalFlowResponse {
  ok: boolean;
  optimalFlow: OptimalFlow | null;
}

interface OptimalFlow {
  id: string;
  projectKey: string;
  name: string;
  states: OptimalState[];
  targetMetrics: TargetMetrics;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface OptimalState {
  id: string;
  name: string;
  targetTimeHours: number;
  wipLimit: number | null; // null para estados "todo" y "done"
}

interface TargetMetrics {
  avgCycleTime: number;
  throughput: number;
  flowEfficiency: number;
}
```

---

### 3. Guardar Flujo Óptimo

```
POST /api/jira/workflow/optimal-flow
```

**Body:**
```typescript
interface SaveOptimalFlowRequest {
  projectKey: string;
  name?: string;
  states: OptimalState[];
  targetMetrics?: TargetMetrics;
}
```

**Response:**
```typescript
interface SaveOptimalFlowResponse {
  ok: boolean;
  optimalFlow: OptimalFlow;
}
```

---

### 4. Sugerir Flujo Óptimo (IA)

```
POST /api/jira/workflow/suggest-optimal
```

**Body:**
```typescript
interface SuggestOptimalRequest {
  projectKey: string;
}
```

**Response:**
```typescript
interface SuggestOptimalResponse {
  ok: boolean;
  proposal: {
    states: OptimalState[];
    targetMetrics: TargetMetrics;
    reasoning: string; // Explicación de la IA
  };
  currentMetrics: {
    avgCycleTime: number;
    throughput: number;
    flowEfficiency: number;
    currentWIP: number;
  };
  expectedImprovement: {
    cycleTimeReduction: number; // 0-1 (porcentaje)
    throughputIncrease: number; // 0-1 (porcentaje)
  };
}
```

---

### 5. Comparar con Flujo Óptimo

```
GET /api/jira/workflow/compare-optimal
```

**Query Params:**
| Param | Type | Required |
|-------|------|----------|
| projectKey | string | ✅ |

**Response:**
```typescript
interface CompareOptimalResponse {
  ok: boolean;
  current: {
    metrics: WorkflowMetrics;
    stateMetrics: StateMetric[];
  };
  optimal: {
    metrics: TargetMetrics;
    states: OptimalState[];
  };
  deviations: Deviation[];
  summary: {
    totalDeviations: number;
    criticalDeviations: number;
    onTrack: boolean;
  };
}

interface StateMetric {
  id: string;
  name: string;
  avgTimeHours: number;
  currentCount: number;
}

interface Deviation {
  type: 'sla_breach' | 'wip_exceeded';
  stateId: string;
  stateName: string;
  current: number;
  target?: number; // Para sla_breach
  limit?: number;  // Para wip_exceeded
  severity: 'critical' | 'warning';
  message: string;
}
```

---

## Data Types

### WorkflowNode

```typescript
interface WorkflowNode {
  id: string;                    // ej: "in_progress"
  name: string;                  // ej: "In Progress"
  category: 'todo' | 'in_progress' | 'done' | 'blocked';

  // Métricas de tiempo
  avgTimeHours: number;
  medianTimeHours: number;
  minTimeHours: number;
  maxTimeHours: number;
  stdDeviation: number;

  // Conteos
  currentIssueCount: number;     // Issues actualmente en este estado
  totalIssueCount: number;       // Total de issues que pasaron
  visitCount: number;            // Veces que issues visitaron este estado

  // Issues actuales (máximo 10)
  issues: {
    key: string;
    summary: string;
    assignee: string;
  }[];

  // Top assignees en este estado
  assignees: {
    name: string;
    issue_count: number;
  }[];

  // Bottleneck info
  isBottleneck: boolean;
  bottleneckSeverity: 'critical' | 'high' | 'medium' | null;
  bottleneckReason: string | null;
}
```

### WorkflowEdge

```typescript
interface WorkflowEdge {
  source: string;              // ID del nodo origen
  target: string;              // ID del nodo destino
  transitionCount: number;     // Cantidad de transiciones
  avgTransitionTime: number;   // Tiempo promedio antes de transición
  issues: string[];            // Keys de issues (máximo 10)
  isReturnFlow: boolean;       // true = retroceso en el workflow
  returnFlowPercentage: number; // % de retrocesos del total
}
```

### WorkflowMetrics

```typescript
interface WorkflowMetrics {
  avgCycleTime: number;        // Horas promedio de issue creado a done
  medianCycleTime: number;
  throughput: number;          // Issues completados por semana
  throughputTrend: number | null; // Tendencia (requiere históricos)
  currentWIP: number;          // Issues en progreso ahora
  recommendedWIP: number;      // Basado en Little's Law
  flowEfficiency: number;      // 0-1, tiempo activo vs tiempo total
  returnFlowRate: number;      // % de retrocesos
  totalIssues: number;
  completedIssues: number;
  completionRate: number;      // 0-100%
}
```

### Bottleneck

```typescript
interface Bottleneck {
  id: string;
  type: 'time_excess' | 'accumulation' | 'return_flow';
  nodeId?: string;             // Para time_excess y accumulation
  nodeName?: string;
  sourceId?: string;           // Para return_flow
  targetId?: string;
  severity: 'critical' | 'high' | 'medium';
  title: string;
  description: string;
  impact?: {
    issuesAffected: number;
    hoursWasted?: number;
  };
}
```

### Suggestion

```typescript
interface Suggestion {
  id: string;                  // ej: "suggestion-1"
  category: 'bottleneck' | 'efficiency' | 'workflow' | 'team';
  priority: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  summary: string;
  steps: string[];             // Pasos accionables
  expectedImpact: {
    cycleTimeReduction?: number; // 0-1
    throughputIncrease?: number; // 0-1
  };
  automatable: boolean;
  mcpAction?: {                // Si automatable=true
    tool: string;
    params: Record<string, any>;
  };
}
```

---

## Componentes Sugeridos

### 1. WorkflowFlowGraph

Visualización del workflow como grafo dirigido.

**Props:**
```typescript
interface WorkflowFlowGraphProps {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  onNodeClick?: (node: WorkflowNode) => void;
  onEdgeClick?: (edge: WorkflowEdge) => void;
  highlightBottlenecks?: boolean;
}
```

**Librerías recomendadas:**
- `reactflow` - Para grafos interactivos
- `d3` - Para visualizaciones personalizadas

**Consideraciones visuales:**
- Nodos con `isBottleneck=true` deben destacarse (borde rojo/naranja según severity)
- Edges con `isReturnFlow=true` deben mostrarse diferente (línea punteada, color diferente)
- El tamaño del nodo puede reflejar `currentIssueCount`
- El grosor del edge puede reflejar `transitionCount`

---

### 2. BottleneckPanel

Panel lateral o modal con detalles de bottlenecks.

**Props:**
```typescript
interface BottleneckPanelProps {
  bottlenecks: Bottleneck[];
  onBottleneckClick?: (bottleneck: Bottleneck) => void;
}
```

**UI sugerida:**
- Lista ordenada por severity (critical > high > medium)
- Badges de color según severity
- Expandible para ver detalles e impacto
- Click navega al nodo en el grafo

---

### 3. SuggestionsPanel

Panel con sugerencias de optimización.

**Props:**
```typescript
interface SuggestionsPanelProps {
  suggestions: Suggestion[];
  onApplySuggestion?: (suggestion: Suggestion) => void;
  onDismiss?: (suggestionId: string) => void;
}
```

**UI sugerida:**
- Cards para cada sugerencia
- Badge de priority y category
- Expandible para ver steps detallados
- Botón "Aplicar" si `automatable=true`
- Mostrar `expectedImpact` como porcentaje

---

### 4. MetricsOverview

Dashboard con métricas principales.

**Props:**
```typescript
interface MetricsOverviewProps {
  metrics: WorkflowMetrics;
  comparison?: {
    current: WorkflowMetrics;
    optimal: TargetMetrics;
  };
}
```

**Métricas a mostrar:**
| Métrica | Formato | Descripción |
|---------|---------|-------------|
| Cycle Time | `X.X h` | Tiempo promedio de ciclo |
| Throughput | `X.X /sem` | Issues por semana |
| WIP | `X / Y` | Actual vs recomendado |
| Flow Efficiency | `X%` | Eficiencia del flujo |
| Completion Rate | `X%` | Tasa de completitud |

---

### 5. OptimalFlowEditor

Editor para configurar el flujo óptimo.

**Props:**
```typescript
interface OptimalFlowEditorProps {
  currentNodes: WorkflowNode[];
  existingOptimalFlow?: OptimalFlow;
  onSave: (flow: SaveOptimalFlowRequest) => void;
  suggestedFlow?: SuggestOptimalResponse['proposal'];
}
```

**Funcionalidades:**
- Tabla editable con estados
- Input para `targetTimeHours` por estado
- Input para `wipLimit` (solo estados in_progress)
- Botón "Sugerir con IA" que llama a `/suggest-optimal`
- Mostrar comparación actual vs propuesto
- Guardar llama a `POST /optimal-flow`

---

### 6. DeviationsAlert

Alertas de desviaciones del flujo óptimo.

**Props:**
```typescript
interface DeviationsAlertProps {
  deviations: Deviation[];
  summary: CompareOptimalResponse['summary'];
}
```

**UI sugerida:**
- Banner/Alert si `onTrack=false`
- Lista de desviaciones con badges
- Link para ver detalles de cada estado

---

## Hooks Sugeridos

```typescript
// Análisis de workflow
function useWorkflowAnalysis(projectKey: string, sprintId?: string) {
  // GET /api/jira/workflow/analysis
  // Returns: { data, isLoading, error, refetch }
}

// Flujo óptimo
function useOptimalFlow(projectKey: string) {
  // GET /api/jira/workflow/optimal-flow
}

// Guardar flujo óptimo
function useSaveOptimalFlow() {
  // POST /api/jira/workflow/optimal-flow
  // Returns: { mutate, isLoading, error }
}

// Sugerir flujo óptimo
function useSuggestOptimalFlow() {
  // POST /api/jira/workflow/suggest-optimal
}

// Comparar con óptimo
function useCompareOptimalFlow(projectKey: string) {
  // GET /api/jira/workflow/compare-optimal
}
```

---

## Ejemplo de Integración

```tsx
// pages/workflow/[projectKey].tsx

import { useWorkflowAnalysis, useOptimalFlow, useCompareOptimalFlow } from '@/hooks/useWorkflow';
import { WorkflowFlowGraph, BottleneckPanel, SuggestionsPanel, MetricsOverview } from '@/components/workflow';

export default function WorkflowAnalysisPage({ params }) {
  const { projectKey } = params;

  const { data: analysis, isLoading } = useWorkflowAnalysis(projectKey);
  const { data: optimalFlow } = useOptimalFlow(projectKey);
  const { data: comparison } = useCompareOptimalFlow(projectKey);

  if (isLoading) return <LoadingSpinner />;
  if (!analysis?.ok) return <ErrorMessage error={analysis?.error} />;

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Métricas principales */}
      <div className="col-span-12">
        <MetricsOverview
          metrics={analysis.workflow.metrics}
          comparison={comparison ? {
            current: comparison.current.metrics,
            optimal: comparison.optimal.metrics
          } : undefined}
        />
      </div>

      {/* Alertas de desviaciones */}
      {comparison && !comparison.summary.onTrack && (
        <div className="col-span-12">
          <DeviationsAlert
            deviations={comparison.deviations}
            summary={comparison.summary}
          />
        </div>
      )}

      {/* Grafo del workflow */}
      <div className="col-span-8">
        <WorkflowFlowGraph
          nodes={analysis.workflow.nodes}
          edges={analysis.workflow.edges}
          highlightBottlenecks
        />
      </div>

      {/* Panel lateral */}
      <div className="col-span-4 space-y-4">
        <BottleneckPanel bottlenecks={analysis.bottlenecks} />
        <SuggestionsPanel suggestions={analysis.suggestions} />
      </div>
    </div>
  );
}
```

---

## Estados de Error

| Código | Mensaje | Acción Frontend |
|--------|---------|-----------------|
| 400 | "projectKey es requerido" | Validar antes de llamar |
| 400 | "No tienes Jira conectado" | Mostrar CTA de conexión |
| 401 | "Error de autenticación con Jira" | Redirigir a reconectar |
| 404 | "No hay flujo óptimo guardado" | Mostrar estado vacío |
| 503 | "Servicio de análisis no disponible" | Retry con backoff |

---

## Notas de Performance

1. **Análisis puede tardar ~30-60s** para proyectos grandes (200+ issues)
   - Mostrar loading con progreso si es posible
   - Considerar polling o WebSocket para estado

2. **Cachear resultados** del análisis por ~5 minutos
   - El análisis no cambia frecuentemente
   - Permitir refresh manual

3. **Lazy load** sugerencias si `includeSuggestions=false`
   - Pueden generarse después via IA
   - Mejora tiempo de carga inicial

4. **Paginación** de issues en nodos
   - Solo se retornan máximo 10 issues por nodo
   - Implementar "ver más" si necesario

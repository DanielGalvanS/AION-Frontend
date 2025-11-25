# AION Frontend Architecture

## Estructura de Carpetas (Extendida)

```
src/
├── components/
│   ├── ui/                    # Componentes base (shadcn)
│   ├── chat/                  # Chatbot con IA
│   │   ├── ChatContainer.jsx
│   │   ├── ChatMessage.jsx
│   │   ├── ChatInput.jsx
│   │   ├── DynamicRenderer.jsx    # Renderiza componentes según respuesta IA
│   │   └── chat.css
│   ├── ai-visualizations/     # Visualizaciones generadas por IA
│   │   ├── DynamicChart.jsx
│   │   ├── KPICard.jsx
│   │   ├── InsightsPanel.jsx
│   │   └── AIResponseRenderer.jsx
│   ├── reports/               # Módulo de reportes
│   │   ├── ReportBuilder.jsx
│   │   ├── ReportPreview.jsx
│   │   ├── ReportCriteriaEditor.jsx
│   │   └── ExportOptions.jsx
│   ├── workflow-analysis/     # Análisis de workflows Jira
│   │   ├── WorkflowGraph.jsx
│   │   ├── BottleneckHighlights.jsx
│   │   ├── TimelineVariabilityChart.jsx
│   │   └── SuggestionsPanel.jsx
│   ├── jira/                  # Componentes Jira existentes
│   ├── quick-actions/         # Quick actions existentes
│   └── common/                # Componentes compartidos
│
├── hooks/
│   ├── useChatbot.js          # Hook principal del chatbot
│   ├── useReports.js          # Hook para reportes
│   ├── useWorkflowAnalysis.js # Hook para análisis de workflows
│   ├── useSlackIntegration.js # Hook para Slack
│   ├── useAIVisualization.js  # Hook para visualizaciones IA
│   └── useStreamResponse.js   # Hook para streaming de respuestas
│
├── services/
│   ├── api/
│   │   ├── chatService.js     # API del chatbot
│   │   ├── reportService.js   # API de reportes
│   │   ├── workflowService.js # API de workflow analysis
│   │   └── slackService.js    # API de Slack
│   ├── jiraService.js         # Existente
│   └── tasksService.js        # Existente
│
├── lib/
│   ├── apiClient.js           # Cliente HTTP existente
│   ├── aiResponseParser.js    # Parser de respuestas de IA
│   ├── chartConfigs.js        # Configuraciones de gráficas
│   └── workflowUtils.js       # Utilidades para workflows
│
├── pages/
│   ├── home/
│   ├── my-tasks/
│   ├── reports/               # Nueva página de reportes
│   ├── workflow-analysis/     # Nueva página de análisis
│   └── ai-assistant/          # Página del asistente IA
│
└── context/
    ├── ChatContext.jsx        # Estado global del chat
    └── AIContext.jsx          # Estado de configuración IA
```

## Flujo de Datos

```
Usuario → Chatbot → Backend (Node/Express) → MCP → Backend → Frontend → Visualización

1. Usuario escribe en ChatInput
2. useChatbot() envía request a chatService.sendMessage()
3. Backend procesa con MCP (Jira, Slack, etc.)
4. Backend retorna JSON estructurado
5. AIResponseRenderer interpreta el tipo de respuesta
6. Se renderiza el componente apropiado (Chart, Table, Insight, etc.)
```

## Tipos de Respuesta IA

```javascript
// El backend retorna respuestas estructuradas:
{
  type: 'text' | 'chart' | 'table' | 'workflow' | 'report' | 'action' | 'insight',
  content: { ... },  // Datos específicos del tipo
  metadata: {
    source: 'jira' | 'slack' | 'internal',
    confidence: 0.95,
    suggestions: []
  }
}
```

## Librerías Recomendadas

- **Gráficas**: Recharts (ya instalado) + Nivo para heatmaps
- **Grafos/Workflows**: ReactFlow
- **Tablas**: TanStack Table
- **PDF Preview**: @react-pdf/renderer
- **Estado**: Context API + hooks (ya usado)
- **Streaming**: EventSource / fetch con streams

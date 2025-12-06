import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  FileText,
  BarChart3,
  TrendingUp,
  Users,
  Clock,
  Target,
  Zap,
  GitBranch,
  CheckCircle2,
  AlertTriangle,
  Sparkles
} from 'lucide-react'

/**
 * Plantillas predefinidas para reportes
 *
 * Permite seleccionar una plantilla base para generar reportes rápidamente
 */
export function ReportTemplates({ onSelectTemplate }) {
  const templates = [
    {
      id: 'sprint_summary',
      name: 'Resumen de Sprint',
      description: 'Métricas clave, velocidad, y logros del sprint',
      icon: TrendingUp,
      color: 'bg-blue-100 text-blue-600',
      tags: ['sprint', 'métricas', 'velocidad'],
      sections: [
        { type: 'kpi', title: 'Métricas del Sprint' },
        { type: 'chart_bar', title: 'Velocidad por Sprint' },
        { type: 'text', title: 'Resumen Ejecutivo' },
        { type: 'table', title: 'Issues Completados' },
        { type: 'text', title: 'Retrospectiva' }
      ]
    },
    {
      id: 'team_performance',
      name: 'Rendimiento del Equipo',
      description: 'Análisis de productividad y carga de trabajo',
      icon: Users,
      color: 'bg-green-100 text-green-600',
      tags: ['equipo', 'productividad', 'carga'],
      sections: [
        { type: 'kpi', title: 'KPIs del Equipo' },
        { type: 'chart_bar', title: 'Issues por Miembro' },
        { type: 'chart_pie', title: 'Distribución de Carga' },
        { type: 'table', title: 'Detalle por Persona' }
      ]
    },
    {
      id: 'bug_analysis',
      name: 'Análisis de Bugs',
      description: 'Tendencias, severidad y tiempos de resolución',
      icon: AlertTriangle,
      color: 'bg-red-100 text-red-600',
      tags: ['bugs', 'calidad', 'resolución'],
      sections: [
        { type: 'kpi', title: 'Métricas de Bugs' },
        { type: 'chart_line', title: 'Tendencia de Bugs' },
        { type: 'chart_pie', title: 'Bugs por Severidad' },
        { type: 'chart_bar', title: 'Tiempo de Resolución' },
        { type: 'table', title: 'Bugs Críticos Abiertos' }
      ]
    },
    {
      id: 'cycle_time',
      name: 'Análisis de Cycle Time',
      description: 'Tiempos de ciclo y throughput del proyecto',
      icon: Clock,
      color: 'bg-purple-100 text-purple-600',
      tags: ['cycle time', 'lead time', 'flujo'],
      sections: [
        { type: 'kpi', title: 'Métricas de Tiempo' },
        { type: 'chart_line', title: 'Evolución del Cycle Time' },
        { type: 'chart_bar', title: 'Tiempo por Estado' },
        { type: 'text', title: 'Análisis de Cuellos de Botella' }
      ]
    },
    {
      id: 'workflow_health',
      name: 'Salud del Workflow',
      description: 'Estado del workflow y recomendaciones',
      icon: GitBranch,
      color: 'bg-amber-100 text-amber-600',
      tags: ['workflow', 'eficiencia', 'optimización'],
      sections: [
        { type: 'kpi', title: 'Indicadores de Salud' },
        { type: 'chart_pie', title: 'Distribución por Estado' },
        { type: 'text', title: 'Cuellos de Botella Detectados' },
        { type: 'text', title: 'Recomendaciones de Mejora' }
      ]
    },
    {
      id: 'project_status',
      name: 'Estado del Proyecto',
      description: 'Vista general del progreso y riesgos',
      icon: Target,
      color: 'bg-indigo-100 text-indigo-600',
      tags: ['proyecto', 'progreso', 'riesgos'],
      sections: [
        { type: 'kpi', title: 'KPIs del Proyecto' },
        { type: 'chart_pie', title: 'Issues por Tipo' },
        { type: 'chart_bar', title: 'Progreso por Épica' },
        { type: 'table', title: 'Riesgos y Blockers' },
        { type: 'text', title: 'Próximos Pasos' }
      ]
    },
    {
      id: 'completion_report',
      name: 'Reporte de Entregas',
      description: 'Issues completados y métricas de entrega',
      icon: CheckCircle2,
      color: 'bg-emerald-100 text-emerald-600',
      tags: ['entregas', 'completados', 'releases'],
      sections: [
        { type: 'kpi', title: 'Métricas de Entrega' },
        { type: 'chart_line', title: 'Tendencia de Entregas' },
        { type: 'table', title: 'Issues Entregados' },
        { type: 'text', title: 'Notas de Release' }
      ]
    },
    {
      id: 'custom_ai',
      name: 'Reporte Personalizado con IA',
      description: 'Deja que la IA genere un reporte personalizado',
      icon: Sparkles,
      color: 'bg-gradient-to-br from-purple-100 to-pink-100 text-purple-600',
      tags: ['IA', 'personalizado', 'automático'],
      isAI: true,
      sections: []
    }
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <FileText className="w-4 h-4" />
          Plantillas de Reportes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {templates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={() => onSelectTemplate(template)}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function TemplateCard({ template, onSelect }) {
  const Icon = template.icon

  return (
    <div
      className={`
        border rounded-lg p-4 cursor-pointer transition-all
        hover:border-purple-300 hover:shadow-md
        ${template.isAI ? 'border-purple-200 bg-gradient-to-br from-purple-50/50 to-pink-50/50' : ''}
      `}
      onClick={onSelect}
    >
      {/* Icono */}
      <div className={`
        w-10 h-10 rounded-lg flex items-center justify-center mb-3
        ${template.color}
      `}>
        <Icon className="w-5 h-5" />
      </div>

      {/* Título */}
      <h3 className="font-medium text-sm mb-1 flex items-center gap-2">
        {template.name}
        {template.isAI && (
          <Badge className="text-xs bg-purple-100 text-purple-600 border-0">
            AI
          </Badge>
        )}
      </h3>

      {/* Descripción */}
      <p className="text-xs text-gray-500 mb-3 line-clamp-2">
        {template.description}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-1">
        {template.tags.slice(0, 3).map((tag, index) => (
          <Badge
            key={index}
            variant="secondary"
            className="text-xs px-1.5 py-0"
          >
            {tag}
          </Badge>
        ))}
      </div>

      {/* Secciones preview */}
      {!template.isAI && template.sections.length > 0 && (
        <div className="mt-3 pt-3 border-t">
          <div className="text-xs text-gray-400">
            {template.sections.length} secciones incluidas
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Función helper para crear un reporte desde una plantilla
 */
export function createReportFromTemplate(template, projectKey) {
  const periodLabels = {
    sprint_summary: 'last_sprint',
    team_performance: 'last_sprint',
    bug_analysis: 'last_month',
    cycle_time: 'last_month',
    workflow_health: 'last_sprint',
    project_status: 'last_month',
    completion_report: 'last_sprint',
    custom_ai: 'last_sprint'
  }

  return {
    id: `report-${Date.now()}`,
    title: template.name,
    description: template.description,
    templateId: template.id,
    period: periodLabels[template.id] || 'last_sprint',
    projectKey,
    sections: template.sections.map((section, index) => ({
      id: `section-${Date.now()}-${index}`,
      type: section.type,
      title: section.title,
      content: '',
      config: getDefaultSectionConfig(section.type, template.id)
    })),
    createdAt: new Date().toISOString(),
    isAIGenerated: template.isAI
  }
}

function getDefaultSectionConfig(type, templateId) {
  const configs = {
    kpi: {
      sprint_summary: { kpis: ['Completados', 'Story Points', 'Velocidad', 'Commitment'] },
      team_performance: { kpis: ['Issues/Persona', 'Avg Cycle Time', 'Throughput', 'Utilización'] },
      bug_analysis: { kpis: ['Bugs Abiertos', 'Críticos', 'MTTR', 'Bug Rate'] },
      cycle_time: { kpis: ['Lead Time', 'Cycle Time', 'Throughput', 'WIP'] },
      workflow_health: { kpis: ['Flujo', 'Eficiencia', 'Blockers', 'Rework'] },
      project_status: { kpis: ['Progreso', 'En Riesgo', 'Blockers', 'Scope Change'] },
      completion_report: { kpis: ['Entregados', 'Story Points', 'Bugs Resueltos', 'Features'] }
    },
    chart_bar: {
      dataSource: templateId
    },
    chart_pie: {
      dataSource: templateId
    },
    chart_line: {
      dataSource: templateId
    },
    table: {
      dataSource: templateId,
      columns: []
    }
  }

  return configs[type]?.[templateId] || configs[type] || {}
}

export default ReportTemplates

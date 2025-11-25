import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  FileText,
  Sparkles,
  Plus,
  GripVertical,
  Trash2,
  Settings,
  Eye,
  Download,
  RefreshCw,
  BarChart3,
  PieChart,
  LineChart,
  Table,
  Type,
  Image,
  Loader2
} from 'lucide-react'

/**
 * Constructor de reportes con asistencia de IA
 *
 * Permite crear reportes personalizados con secciones arrastrables
 * y generación de contenido asistida por IA
 */
export function ReportBuilder({
  report,
  onUpdate,
  onGenerateWithAI,
  onPreview,
  onExport,
  isGenerating
}) {
  const [activeSection, setActiveSection] = useState(null)
  const [aiPrompt, setAiPrompt] = useState('')

  const sectionTypes = [
    { type: 'text', icon: Type, label: 'Texto' },
    { type: 'chart_bar', icon: BarChart3, label: 'Gráfico de Barras' },
    { type: 'chart_pie', icon: PieChart, label: 'Gráfico Circular' },
    { type: 'chart_line', icon: LineChart, label: 'Gráfico de Líneas' },
    { type: 'table', icon: Table, label: 'Tabla' },
    { type: 'kpi', icon: BarChart3, label: 'KPIs' }
  ]

  const handleAddSection = (type) => {
    const newSection = {
      id: `section-${Date.now()}`,
      type,
      title: `Nueva sección ${type}`,
      content: '',
      config: getDefaultConfig(type)
    }

    onUpdate({
      ...report,
      sections: [...(report.sections || []), newSection]
    })
  }

  const handleUpdateSection = (sectionId, updates) => {
    onUpdate({
      ...report,
      sections: report.sections.map(s =>
        s.id === sectionId ? { ...s, ...updates } : s
      )
    })
  }

  const handleRemoveSection = (sectionId) => {
    onUpdate({
      ...report,
      sections: report.sections.filter(s => s.id !== sectionId)
    })
  }

  const handleMoveSection = (fromIndex, toIndex) => {
    const sections = [...report.sections]
    const [removed] = sections.splice(fromIndex, 1)
    sections.splice(toIndex, 0, removed)
    onUpdate({ ...report, sections })
  }

  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) return
    await onGenerateWithAI(aiPrompt)
    setAiPrompt('')
  }

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* Sidebar - Controles */}
      <div className="col-span-3 space-y-4">
        {/* Información del reporte */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Información</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-xs text-gray-500">Título</label>
              <Input
                value={report.title || ''}
                onChange={(e) => onUpdate({ ...report, title: e.target.value })}
                placeholder="Título del reporte"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Descripción</label>
              <Textarea
                value={report.description || ''}
                onChange={(e) => onUpdate({ ...report, description: e.target.value })}
                placeholder="Descripción breve..."
                rows={2}
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Periodo</label>
              <Select
                value={report.period || 'last_sprint'}
                onValueChange={(value) => onUpdate({ ...report, period: value })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last_week">Última semana</SelectItem>
                  <SelectItem value="last_sprint">Último sprint</SelectItem>
                  <SelectItem value="last_month">Último mes</SelectItem>
                  <SelectItem value="last_quarter">Último trimestre</SelectItem>
                  <SelectItem value="custom">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Agregar secciones */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Agregar Sección</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {sectionTypes.map(({ type, icon: Icon, label }) => (
                <Button
                  key={type}
                  variant="outline"
                  size="sm"
                  className="h-auto py-3 flex flex-col gap-1"
                  onClick={() => handleAddSection(type)}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-xs">{label}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Generación con IA */}
        <Card className="border-purple-200 bg-purple-50/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              Asistente IA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Describe qué quieres incluir en el reporte..."
              rows={3}
              className="bg-white"
            />
            <Button
              className="w-full bg-purple-600 hover:bg-purple-700"
              onClick={handleAIGenerate}
              disabled={isGenerating || !aiPrompt.trim()}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generando...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generar con IA
                </>
              )}
            </Button>
            <p className="text-xs text-gray-500">
              Ejemplo: "Genera un resumen ejecutivo del sprint con métricas clave
              y recomendaciones"
            </p>
          </CardContent>
        </Card>

        {/* Acciones */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={onPreview}
          >
            <Eye className="w-4 h-4 mr-2" />
            Vista previa
          </Button>
          <Button
            className="flex-1"
            onClick={() => onExport?.('pdf')}
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Main - Secciones del reporte */}
      <div className="col-span-9">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4" />
                {report.title || 'Nuevo Reporte'}
              </CardTitle>
              <Badge variant="outline" className="text-xs">
                {report.sections?.length || 0} secciones
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {(!report.sections || report.sections.length === 0) ? (
              <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">No hay secciones aún</p>
                <p className="text-sm text-gray-400 mb-4">
                  Agrega secciones desde el panel izquierdo o usa el asistente IA
                </p>
                <Button
                  variant="outline"
                  onClick={() => handleAddSection('text')}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar primera sección
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {report.sections.map((section, index) => (
                  <SectionEditor
                    key={section.id}
                    section={section}
                    index={index}
                    isActive={activeSection === section.id}
                    onSelect={() => setActiveSection(section.id)}
                    onUpdate={(updates) => handleUpdateSection(section.id, updates)}
                    onRemove={() => handleRemoveSection(section.id)}
                    onMoveUp={() => index > 0 && handleMoveSection(index, index - 1)}
                    onMoveDown={() =>
                      index < report.sections.length - 1 &&
                      handleMoveSection(index, index + 1)
                    }
                    canMoveUp={index > 0}
                    canMoveDown={index < report.sections.length - 1}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SectionEditor({
  section,
  index,
  isActive,
  onSelect,
  onUpdate,
  onRemove,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown
}) {
  const getIcon = () => {
    switch (section.type) {
      case 'text': return Type
      case 'chart_bar': return BarChart3
      case 'chart_pie': return PieChart
      case 'chart_line': return LineChart
      case 'table': return Table
      case 'kpi': return BarChart3
      default: return FileText
    }
  }

  const Icon = getIcon()

  return (
    <div
      className={`
        border rounded-lg p-4 cursor-pointer transition-all
        ${isActive ? 'ring-2 ring-blue-400 border-blue-200' : 'hover:border-gray-300'}
      `}
      onClick={onSelect}
    >
      <div className="flex items-start gap-3">
        {/* Handle de arrastre */}
        <div className="flex flex-col gap-1 text-gray-400">
          <GripVertical className="w-4 h-4 cursor-grab" />
          <span className="text-xs text-center">{index + 1}</span>
        </div>

        {/* Contenido */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Icon className="w-4 h-4 text-gray-500" />
            <Input
              value={section.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              className="h-7 text-sm font-medium"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* Editor específico por tipo */}
          {section.type === 'text' && (
            <Textarea
              value={section.content || ''}
              onChange={(e) => onUpdate({ content: e.target.value })}
              placeholder="Escribe el contenido de esta sección..."
              rows={4}
              onClick={(e) => e.stopPropagation()}
            />
          )}

          {section.type.startsWith('chart_') && (
            <div className="p-4 bg-gray-50 rounded border text-center">
              <Icon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                Gráfico: {section.config?.dataSource || 'Sin configurar'}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={(e) => {
                  e.stopPropagation()
                  // Abrir configuración del gráfico
                }}
              >
                <Settings className="w-3 h-3 mr-1" />
                Configurar
              </Button>
            </div>
          )}

          {section.type === 'table' && (
            <div className="p-4 bg-gray-50 rounded border text-center">
              <Table className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                Tabla: {section.config?.dataSource || 'Sin configurar'}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={(e) => e.stopPropagation()}
              >
                <Settings className="w-3 h-3 mr-1" />
                Configurar columnas
              </Button>
            </div>
          )}

          {section.type === 'kpi' && (
            <div className="grid grid-cols-4 gap-2 p-2 bg-gray-50 rounded border">
              {(section.config?.kpis || ['KPI 1', 'KPI 2', 'KPI 3', 'KPI 4']).map((kpi, i) => (
                <div key={i} className="p-2 bg-white rounded text-center">
                  <div className="text-lg font-bold text-gray-800">--</div>
                  <div className="text-xs text-gray-500">{kpi}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Acciones */}
        <div className="flex flex-col gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            onClick={(e) => {
              e.stopPropagation()
              onMoveUp()
            }}
            disabled={!canMoveUp}
          >
            <span className="text-xs">↑</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            onClick={(e) => {
              e.stopPropagation()
              onMoveDown()
            }}
            disabled={!canMoveDown}
          >
            <span className="text-xs">↓</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-red-500 hover:text-red-600"
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  )
}

function getDefaultConfig(type) {
  switch (type) {
    case 'chart_bar':
    case 'chart_pie':
    case 'chart_line':
      return { dataSource: null, colors: ['#6366f1', '#8b5cf6', '#a855f7'] }
    case 'table':
      return { dataSource: null, columns: [] }
    case 'kpi':
      return { kpis: ['Completados', 'En progreso', 'Velocidad', 'Lead Time'] }
    default:
      return {}
  }
}

export default ReportBuilder

import React, { useState, useRef } from 'react'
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
  Eye,
  Download,
  BarChart3,
  PieChart,
  LineChart,
  Table,
  Type,
  Loader2,
  LayoutGrid,
  Maximize2,
  Minimize2,
  X
} from 'lucide-react'

/**
 * Constructor de reportes con Drag & Drop flexible
 */
export function ReportBuilder({
  report,
  onUpdate,
  onGenerateWithAI,
  onPreview,
  onExport,
  isGenerating
}) {
  const [draggedItem, setDraggedItem] = useState(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const [aiPrompt, setAiPrompt] = useState('')
  const [editingSection, setEditingSection] = useState(null)
  const dragCounter = useRef(0)

  const sectionTypes = [
    { type: 'text', icon: Type, label: 'Texto', color: 'bg-blue-500' },
    { type: 'kpi', icon: LayoutGrid, label: 'KPIs', color: 'bg-green-500' },
    { type: 'chart_bar', icon: BarChart3, label: 'Barras', color: 'bg-purple-500' },
    { type: 'chart_pie', icon: PieChart, label: 'Circular', color: 'bg-orange-500' },
    { type: 'chart_line', icon: LineChart, label: 'Líneas', color: 'bg-cyan-500' },
    { type: 'table', icon: Table, label: 'Tabla', color: 'bg-pink-500' }
  ]

  // Drag handlers para secciones existentes
  const handleDragStart = (e, index) => {
    setDraggedItem(index)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', index)
    e.target.style.opacity = '0.5'
  }

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1'
    setDraggedItem(null)
    setDragOverIndex(null)
    dragCounter.current = 0
  }

  const handleDragOver = (e, index) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (draggedItem !== null && draggedItem !== index) {
      setDragOverIndex(index)
    }
  }

  const handleDragLeave = (e) => {
    dragCounter.current--
    if (dragCounter.current === 0) {
      setDragOverIndex(null)
    }
  }

  const handleDragEnter = (e) => {
    dragCounter.current++
  }

  const handleDrop = (e, dropIndex) => {
    e.preventDefault()
    if (draggedItem === null || draggedItem === dropIndex) return

    const sections = [...report.sections]
    const [removed] = sections.splice(draggedItem, 1)
    sections.splice(dropIndex, 0, removed)

    onUpdate({ ...report, sections })
    setDraggedItem(null)
    setDragOverIndex(null)
  }

  // Drag handlers para nuevos tipos desde la paleta
  const handlePaletteDragStart = (e, type) => {
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('newType', type)
  }

  const handleCanvasDrop = (e) => {
    e.preventDefault()
    const newType = e.dataTransfer.getData('newType')
    if (newType) {
      handleAddSection(newType)
    }
    setDragOverIndex(null)
  }

  const handleAddSection = (type) => {
    const newSection = {
      id: `section-${Date.now()}`,
      type,
      title: getDefaultTitle(type),
      content: '',
      config: getDefaultConfig(type),
      size: 'full' // full, half, third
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

  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) return
    await onGenerateWithAI(aiPrompt)
    setAiPrompt('')
  }

  const toggleSectionSize = (sectionId) => {
    const section = report.sections.find(s => s.id === sectionId)
    const sizes = ['full', 'half', 'third']
    const currentIndex = sizes.indexOf(section.size || 'full')
    const nextSize = sizes[(currentIndex + 1) % sizes.length]
    handleUpdateSection(sectionId, { size: nextSize })
  }

  return (
    <div className="space-y-4">
      {/* Toolbar superior */}
      <div className="bg-white rounded-xl border p-3">
        {/* Fila 1: Config + Acciones */}
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <Input
              value={report.title || ''}
              onChange={(e) => onUpdate({ ...report, title: e.target.value })}
              placeholder="Título del reporte"
              className="w-44 font-medium h-8 text-sm"
            />
            <Select
              value={report.period || 'last_sprint'}
              onValueChange={(value) => onUpdate({ ...report, period: value })}
            >
              <SelectTrigger className="w-32 h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="last_week">Última semana</SelectItem>
                <SelectItem value="last_sprint">Último sprint</SelectItem>
                <SelectItem value="last_month">Último mes</SelectItem>
                <SelectItem value="last_quarter">Último trimestre</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8" onClick={onPreview}>
              <Eye className="w-3.5 h-3.5 mr-1" />
              Preview
            </Button>
            <Button size="sm" className="h-8" onClick={() => onExport?.('pdf')}>
              <Download className="w-3.5 h-3.5 mr-1" />
              Exportar
            </Button>
          </div>
        </div>

        {/* Fila 2: Componentes */}
        <div className="flex items-center gap-1.5 pb-3 border-b">
          <span className="text-xs text-gray-500 mr-1">Arrastra:</span>
          {sectionTypes.map(({ type, icon: Icon, label, color }) => (
            <div
              key={type}
              draggable
              onDragStart={(e) => handlePaletteDragStart(e, type)}
              className="flex items-center gap-1 px-2 py-1 rounded border-2 border-dashed border-gray-200 cursor-grab hover:border-indigo-400 hover:bg-indigo-50 transition-all active:cursor-grabbing"
              title={label}
            >
              <div className={`p-0.5 rounded ${color}`}>
                <Icon className="w-3 h-3 text-white" />
              </div>
              <span className="text-[11px] text-gray-600">{label}</span>
            </div>
          ))}
        </div>

        {/* Fila 3: IA */}
        <div className="flex items-center gap-2 pt-3">
          <Sparkles className="w-4 h-4 text-indigo-500 flex-shrink-0" />
          <Input
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Genera con IA: 'Reporte del sprint con bugs y métricas'"
            className="flex-1 h-8 text-sm"
            onKeyDown={(e) => e.key === 'Enter' && !isGenerating && aiPrompt.trim() && handleAIGenerate()}
          />
          <Button
            className="bg-indigo-600 hover:bg-indigo-700 h-8"
            size="sm"
            onClick={handleAIGenerate}
            disabled={isGenerating || !aiPrompt.trim()}
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              'Generar'
            )}
          </Button>
        </div>
      </div>

      {/* Canvas principal - Drop zone */}
      <div
        className="bg-gray-100 rounded-xl p-4 min-h-[400px]"
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleCanvasDrop}
      >
        {/* Grid de secciones */}
        {(!report.sections || report.sections.length === 0) ? (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center bg-white/50">
            <LayoutGrid className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Arrastra componentes aquí</p>
            <p className="text-sm text-gray-400 mt-1">
              O escribe un prompt arriba y genera automáticamente con IA
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-6 gap-3 auto-rows-min">
            {report.sections.map((section, index) => (
              <DraggableSection
                key={section.id}
                section={section}
                index={index}
                isDragging={draggedItem === index}
                isDragOver={dragOverIndex === index}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragOver={handleDragOver}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onUpdate={(updates) => handleUpdateSection(section.id, updates)}
                onRemove={() => handleRemoveSection(section.id)}
                onToggleSize={() => toggleSectionSize(section.id)}
                isEditing={editingSection === section.id}
                onEdit={() => setEditingSection(editingSection === section.id ? null : section.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Sección arrastrable individual
 */
function DraggableSection({
  section,
  index,
  isDragging,
  isDragOver,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDragEnter,
  onDragLeave,
  onDrop,
  onUpdate,
  onRemove,
  onToggleSize,
  isEditing,
  onEdit
}) {
  const sizeClasses = {
    full: 'col-span-6',
    half: 'col-span-3',
    third: 'col-span-2'
  }

  const getIcon = () => {
    switch (section.type) {
      case 'text': return Type
      case 'chart_bar': return BarChart3
      case 'chart_pie': return PieChart
      case 'chart_line': return LineChart
      case 'table': return Table
      case 'kpi': return LayoutGrid
      default: return FileText
    }
  }

  const Icon = getIcon()

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => onDragOver(e, index)}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, index)}
      className={`
        ${sizeClasses[section.size || 'full']}
        bg-white rounded-lg shadow-sm border-2 transition-all duration-200
        ${isDragging ? 'opacity-50 scale-95' : ''}
        ${isDragOver ? 'border-indigo-400 border-dashed bg-indigo-50' : 'border-transparent hover:border-gray-200'}
        group
      `}
    >
      {/* Header de sección */}
      <div className="flex items-center gap-2 px-3 py-2 border-b bg-gray-50 rounded-t-lg">
        <GripVertical className="w-4 h-4 text-gray-400 cursor-grab active:cursor-grabbing" />
        <Icon className="w-4 h-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700 flex-1 truncate">
          {section.title}
        </span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onToggleSize}
            className="p-1 hover:bg-gray-200 rounded text-gray-500"
            title="Cambiar tamaño"
          >
            {section.size === 'full' ? (
              <Minimize2 className="w-3 h-3" />
            ) : (
              <Maximize2 className="w-3 h-3" />
            )}
          </button>
          <button
            onClick={onEdit}
            className="p-1 hover:bg-gray-200 rounded text-gray-500"
            title="Editar"
          >
            <Type className="w-3 h-3" />
          </button>
          <button
            onClick={onRemove}
            className="p-1 hover:bg-red-100 rounded text-red-500"
            title="Eliminar"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Contenido */}
      <div className="p-3">
        {isEditing && section.type === 'text' ? (
          <Textarea
            value={section.content || ''}
            onChange={(e) => onUpdate({ content: e.target.value })}
            placeholder="Escribe el contenido..."
            rows={4}
            className="text-sm"
            autoFocus
          />
        ) : (
          <SectionContent section={section} />
        )}
      </div>
    </div>
  )
}

/**
 * Renderiza el contenido de cada tipo de sección
 */
function SectionContent({ section }) {
  switch (section.type) {
    case 'text':
      return (
        <div className="text-sm text-gray-600 whitespace-pre-wrap">
          {section.content || <span className="text-gray-400 italic">Sin contenido</span>}
        </div>
      )

    case 'kpi':
      const kpis = section.config?.kpis || []
      return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {kpis.map((kpi, i) => (
            <div key={i} className="p-2 bg-gray-50 rounded-lg text-center">
              {typeof kpi === 'object' ? (
                <>
                  <div className="text-lg font-bold text-gray-800">{kpi.value}</div>
                  <div className="text-[10px] text-gray-500">{kpi.label}</div>
                  {kpi.change && (
                    <div className={`text-[10px] ${kpi.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                      {kpi.change}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="text-lg font-bold text-gray-400">--</div>
                  <div className="text-[10px] text-gray-500">{kpi}</div>
                </>
              )}
            </div>
          ))}
        </div>
      )

    case 'chart_bar':
      const barData = section.config?.data || []
      return barData.length > 0 ? (
        <div className="space-y-1.5">
          {barData.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-[10px] text-gray-600 w-20 truncate">{item.status || item.name}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full"
                  style={{ width: `${Math.min((item.count || item.value) / 50 * 100, 100)}%` }}
                />
              </div>
              <span className="text-[10px] font-medium text-gray-700 w-6">{item.count || item.value}</span>
            </div>
          ))}
        </div>
      ) : (
        <EmptyPlaceholder icon={BarChart3} />
      )

    case 'chart_pie':
      const pieData = section.config?.data || []
      return pieData.length > 0 ? (
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20">
            <svg viewBox="0 0 36 36" className="w-20 h-20 transform -rotate-90">
              {pieData.reduce((acc, item, i) => {
                const total = pieData.reduce((sum, d) => sum + d.value, 0)
                const percent = (item.value / total) * 100
                const offset = acc.offset
                acc.elements.push(
                  <circle
                    key={i}
                    cx="18" cy="18" r="15.915"
                    fill="transparent"
                    stroke={item.color}
                    strokeWidth="3.5"
                    strokeDasharray={`${percent} ${100 - percent}`}
                    strokeDashoffset={-offset}
                  />
                )
                acc.offset += percent
                return acc
              }, { elements: [], offset: 0 }).elements}
            </svg>
          </div>
          <div className="flex-1 space-y-1">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center gap-1.5 text-[10px]">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-gray-600 flex-1">{item.name}</span>
                <span className="font-medium">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <EmptyPlaceholder icon={PieChart} />
      )

    case 'chart_line':
      const lineData = section.config?.data || []
      return lineData.length > 0 ? (
        <div className="h-24 flex items-end gap-0.5">
          {lineData.map((item, i) => (
            <div key={i} className="flex-1 flex flex-col items-center">
              <div
                className="w-full bg-blue-500 rounded-t min-h-[2px]"
                style={{ height: `${(item.actual / 40) * 70}px` }}
              />
              <span className="text-[8px] text-gray-500 mt-1">{item.day?.replace('Día ', '')}</span>
            </div>
          ))}
        </div>
      ) : (
        <EmptyPlaceholder icon={LineChart} />
      )

    case 'table':
      const tableData = section.config?.data || []
      const columns = section.config?.columns || []
      return tableData.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-[10px]">
            <thead>
              <tr className="border-b">
                {columns.map((col, i) => (
                  <th key={i} className="text-left py-1 px-1.5 font-medium text-gray-600">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, i) => (
                <tr key={i} className="border-b border-gray-100">
                  {row.map((cell, j) => (
                    <td key={j} className="py-1 px-1.5 text-gray-700">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyPlaceholder icon={Table} />
      )

    default:
      return <EmptyPlaceholder icon={FileText} />
  }
}

function EmptyPlaceholder({ icon: Icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-4 text-gray-400">
      <Icon className="w-6 h-6 mb-1" />
      <span className="text-[10px]">Sin datos</span>
    </div>
  )
}

function getDefaultTitle(type) {
  const titles = {
    text: 'Nueva sección de texto',
    kpi: 'Métricas clave',
    chart_bar: 'Gráfico de barras',
    chart_pie: 'Gráfico circular',
    chart_line: 'Gráfico de líneas',
    table: 'Tabla de datos'
  }
  return titles[type] || 'Nueva sección'
}

function getDefaultConfig(type) {
  switch (type) {
    case 'kpi':
      return { kpis: ['Métrica 1', 'Métrica 2', 'Métrica 3', 'Métrica 4'] }
    case 'chart_bar':
    case 'chart_pie':
    case 'chart_line':
      return { data: [] }
    case 'table':
      return { columns: [], data: [] }
    default:
      return {}
  }
}

function getPeriodLabel(period) {
  const labels = {
    last_week: 'Última semana',
    last_sprint: 'Último sprint',
    last_month: 'Último mes',
    last_quarter: 'Último trimestre'
  }
  return labels[period] || period
}

export default ReportBuilder

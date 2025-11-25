import React, { forwardRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell
} from 'recharts'
import { X, Download, FileText, Calendar, User } from 'lucide-react'

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899']

/**
 * Vista previa del reporte generado
 *
 * Muestra el reporte en formato imprimible/exportable
 */
export const ReportPreview = forwardRef(function ReportPreview(
  { report, data = {}, onClose, onExport },
  ref
) {
  const periodLabels = {
    last_week: 'Última semana',
    last_sprint: 'Último sprint',
    last_month: 'Último mes',
    last_quarter: 'Último trimestre',
    custom: 'Periodo personalizado'
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-gray-600" />
            <span className="font-medium">Vista Previa del Reporte</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onExport?.('pdf')}>
              <Download className="w-4 h-4 mr-2" />
              PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => onExport?.('excel')}>
              <Download className="w-4 h-4 mr-2" />
              Excel
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Contenido del reporte */}
        <div className="flex-1 overflow-auto p-8 bg-gray-100">
          <div
            ref={ref}
            className="bg-white shadow-lg rounded-lg max-w-3xl mx-auto"
            style={{ minHeight: '11in' }}
          >
            {/* Portada */}
            <div className="p-8 border-b">
              <div className="flex items-center justify-between mb-6">
                <img
                  src="/logo.svg"
                  alt="AION"
                  className="h-8"
                  onError={(e) => {
                    e.target.style.display = 'none'
                  }}
                />
                <Badge variant="outline">{periodLabels[report.period]}</Badge>
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {report.title || 'Reporte Sin Título'}
              </h1>
              {report.description && (
                <p className="text-gray-600">{report.description}</p>
              )}

              <div className="flex items-center gap-6 mt-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Generado: {new Date().toLocaleDateString('es-ES')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>AION AI Assistant</span>
                </div>
              </div>
            </div>

            {/* Secciones */}
            <div className="p-8 space-y-8">
              {report.sections?.map((section, index) => (
                <ReportSection
                  key={section.id || index}
                  section={section}
                  data={data[section.id] || section.data}
                />
              ))}

              {(!report.sections || report.sections.length === 0) && (
                <div className="text-center py-12 text-gray-400">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No hay secciones en este reporte</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-8 border-t bg-gray-50">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>Generado por AION - Powered by AI</span>
                <span>Página 1 de 1</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})

function ReportSection({ section, data }) {
  return (
    <div className="mb-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-4 pb-2 border-b">
        {section.title}
      </h2>

      {section.type === 'text' && (
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-600 whitespace-pre-wrap">
            {section.content || 'Sin contenido'}
          </p>
        </div>
      )}

      {section.type === 'chart_bar' && (
        <ChartBar data={data || generateSampleData('bar')} />
      )}

      {section.type === 'chart_pie' && (
        <ChartPie data={data || generateSampleData('pie')} />
      )}

      {section.type === 'chart_line' && (
        <ChartLine data={data || generateSampleData('line')} />
      )}

      {section.type === 'table' && (
        <DataTable data={data || generateSampleData('table')} config={section.config} />
      )}

      {section.type === 'kpi' && (
        <KPIGrid data={data} config={section.config} />
      )}
    </div>
  )
}

function ChartBar({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} name="Valor" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function ChartPie({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

function ChartLine({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#6366f1"
            strokeWidth={2}
            dot={{ r: 4 }}
            name="Valor"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function DataTable({ data, config }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        No hay datos para mostrar
      </div>
    )
  }

  const columns = config?.columns || Object.keys(data[0] || {})

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col}
                className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {columns.map((col) => (
                <td key={col} className="px-4 py-3 text-sm text-gray-600">
                  {row[col]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function KPIGrid({ data, config }) {
  const kpis = config?.kpis || ['Completados', 'En progreso', 'Velocidad', 'Lead Time']
  const values = data || {}

  return (
    <div className="grid grid-cols-4 gap-4">
      {kpis.map((kpi, index) => (
        <div
          key={index}
          className="bg-gray-50 rounded-lg p-4 text-center"
        >
          <div className="text-2xl font-bold text-gray-800">
            {values[kpi] || '--'}
          </div>
          <div className="text-sm text-gray-500 mt-1">{kpi}</div>
        </div>
      ))}
    </div>
  )
}

function generateSampleData(type) {
  switch (type) {
    case 'bar':
      return [
        { name: 'Ene', value: 30 },
        { name: 'Feb', value: 45 },
        { name: 'Mar', value: 38 },
        { name: 'Abr', value: 52 },
        { name: 'May', value: 48 }
      ]
    case 'pie':
      return [
        { name: 'Bug', value: 35 },
        { name: 'Story', value: 45 },
        { name: 'Task', value: 20 }
      ]
    case 'line':
      return [
        { name: 'Sem 1', value: 10 },
        { name: 'Sem 2', value: 15 },
        { name: 'Sem 3', value: 12 },
        { name: 'Sem 4', value: 20 }
      ]
    case 'table':
      return [
        { Issue: 'PROJ-123', Tipo: 'Bug', Estado: 'Done', Asignado: 'Usuario 1' },
        { Issue: 'PROJ-124', Tipo: 'Story', Estado: 'In Progress', Asignado: 'Usuario 2' },
        { Issue: 'PROJ-125', Tipo: 'Task', Estado: 'To Do', Asignado: 'Usuario 3' }
      ]
    default:
      return []
  }
}

export default ReportPreview

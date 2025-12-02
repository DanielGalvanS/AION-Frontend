import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import {
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  ExternalLink,
  Play,
  TrendingUp,
  TrendingDown
} from 'lucide-react'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']

/**
 * Renderiza respuestas estructuradas de la IA
 *
 * Tipos soportados:
 * - text: Texto plano o markdown
 * - chart: Gráficas (bar, line, pie)
 * - table: Tablas de datos
 * - insight: Panel de insights/sugerencias
 * - action: Acciones ejecutables
 * - kpi: Métricas KPI
 * - error: Mensaje de error
 */
export function AIResponseRenderer({ response, onAction }) {
  if (!response) return null

  const { type, content, data, actions } = response

  switch (type) {
    case 'text':
      return <TextResponse content={content} />

    case 'chart':
      return <ChartResponse data={data} config={content} />

    case 'table':
      return <TableResponse data={data} config={content} />

    case 'insight':
      return <InsightResponse insights={data || content} />

    case 'action':
      return <ActionResponse actions={actions || data} onAction={onAction} />

    case 'kpi':
      return <KPIResponse kpis={data || content} />

    case 'error':
      return <ErrorResponse message={content} />

    case 'workflow':
      return <WorkflowResponse data={data} />

    default:
      // Si no hay tipo, intentar renderizar como texto
      return <TextResponse content={content || JSON.stringify(response)} />
  }
}

// ============ Componentes de tipo de respuesta ============

function TextResponse({ content }) {
  if (!content) return null

  return (
    <div className="prose prose-sm max-w-full text-gray-700 prose-headings:text-gray-800 prose-strong:text-gray-900">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: (props) => (
            <p className="mb-2 last:mb-0 leading-relaxed" {...props} />
          ),
          ol: (props) => (
            <ol className="list-decimal pl-5 mb-2 space-y-1 text-gray-700" {...props} />
          ),
          ul: (props) => (
            <ul className="list-disc pl-5 mb-2 space-y-1 text-gray-700" {...props} />
          ),
          li: (props) => (
            <li className="leading-relaxed" {...props} />
          ),
          code: ({ className, children, ...props }) => (
            <code
              className={`px-1.5 py-0.5 rounded-md bg-slate-100 text-[12px] ${className || ''}`}
              {...props}
            >
              {children}
            </code>
          ),
          strong: (props) => (
            <strong className="text-gray-900" {...props} />
          ),
          img: ({ src, alt, ...props }) => (
            <img
              src={src}
              alt={alt || ''}
              className="max-w-full h-auto rounded-lg my-2"
              style={{ maxHeight: '300px', objectFit: 'contain' }}
              {...props}
            />
          ),
          a: ({ href, children, ...props }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:text-indigo-800 underline"
              {...props}
            >
              {children}
            </a>
          )
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

function ChartResponse({ data, config }) {
  const chartType = config?.chartType || 'bar'
  const title = config?.title

  if (!data || data.length === 0) {
    return <div className="text-gray-500 text-sm">No hay datos para mostrar</div>
  }

  return (
    <Card className="mt-2">
      {title && (
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          {chartType === 'bar' && (
            <BarChart data={data}>
              <XAxis dataKey={config?.xKey || 'name'} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey={config?.yKey || 'value'} fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          )}
          {chartType === 'line' && (
            <LineChart data={data}>
              <XAxis dataKey={config?.xKey || 'name'} tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey={config?.yKey || 'value'}
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          )}
          {chartType === 'pie' && (
            <PieChart>
              <Pie
                data={data}
                dataKey={config?.yKey || 'value'}
                nameKey={config?.xKey || 'name'}
                cx="50%"
                cy="50%"
                outerRadius={70}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {data.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          )}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

function TableResponse({ data, config }) {
  if (!data || data.length === 0) {
    return <div className="text-gray-500 text-sm">No hay datos para mostrar</div>
  }

  const columns = config?.columns || Object.keys(data[0])

  return (
    <Card className="mt-2 overflow-hidden">
      {config?.title && (
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{config.title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className="p-0">
        <div className="max-h-48 overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map(col => (
                  <TableHead key={col} className="text-xs">
                    {config?.columnLabels?.[col] || col}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.slice(0, 10).map((row, i) => (
                <TableRow key={i}>
                  {columns.map(col => (
                    <TableCell key={col} className="text-xs py-2">
                      {row[col]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {data.length > 10 && (
          <div className="px-4 py-2 text-xs text-gray-500 border-t">
            Mostrando 10 de {data.length} filas
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function InsightResponse({ insights }) {
  const insightList = Array.isArray(insights) ? insights : [insights]

  return (
    <div className="space-y-2 mt-2">
      {insightList.map((insight, i) => (
        <div
          key={i}
          className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg"
        >
          <Lightbulb className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-800">
            {typeof insight === 'string' ? insight : insight.message || insight.text}
          </div>
        </div>
      ))}
    </div>
  )
}

function ActionResponse({ actions, onAction }) {
  if (!actions || actions.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {actions.map((action, i) => (
        <Button
          key={i}
          size="sm"
          variant={action.primary ? 'default' : 'outline'}
          onClick={() => onAction?.(action)}
          className="text-xs"
        >
          {action.icon === 'play' && <Play className="w-3 h-3 mr-1" />}
          {action.icon === 'external' && <ExternalLink className="w-3 h-3 mr-1" />}
          {action.label}
        </Button>
      ))}
    </div>
  )
}

function KPIResponse({ kpis }) {
  const kpiList = Array.isArray(kpis) ? kpis : [kpis]

  return (
    <div className="grid grid-cols-2 gap-2 mt-2">
      {kpiList.map((kpi, i) => (
        <Card key={i} className="p-3">
          <div className="text-xs text-gray-500">{kpi.label}</div>
          <div className="text-lg font-bold mt-1">{kpi.value}</div>
          {kpi.change && (
            <div className={`flex items-center text-xs mt-1 ${kpi.change > 0 ? 'text-green-600' : 'text-red-600'
              }`}>
              {kpi.change > 0 ? (
                <TrendingUp className="w-3 h-3 mr-1" />
              ) : (
                <TrendingDown className="w-3 h-3 mr-1" />
              )}
              {Math.abs(kpi.change)}%
            </div>
          )}
        </Card>
      ))}
    </div>
  )
}

function ErrorResponse({ message }) {
  return (
    <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg mt-2">
      <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
      <div className="text-sm text-red-800">{message}</div>
    </div>
  )
}

function WorkflowResponse({ data }) {
  // Placeholder - esto se conectará con el WorkflowGraph component
  return (
    <Card className="mt-2">
      <CardContent className="p-4">
        <div className="text-sm text-gray-500 text-center">
          Workflow visualization coming soon
        </div>
        {data?.summary && (
          <div className="mt-2 text-sm">{data.summary}</div>
        )}
      </CardContent>
    </Card>
  )
}

export default AIResponseRenderer

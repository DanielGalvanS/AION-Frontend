import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ChevronUp,
  ChevronDown,
  Search,
  Download,
  Filter,
  MoreHorizontal
} from 'lucide-react'

/**
 * Tabla de datos con ordenamiento y búsqueda
 */
export function DataTable({
  data = [],
  columns,
  title,
  searchable = true,
  sortable = true,
  exportable = false,
  pagination = true,
  pageSize = 10,
  emptyMessage = 'No hay datos disponibles',
  isLoading,
  onRowClick,
  onExport
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' })
  const [currentPage, setCurrentPage] = useState(1)

  // Generar columnas automáticamente si no se proporcionan
  const tableColumns = useMemo(() => {
    if (columns) return columns
    if (!data || data.length === 0) return []

    return Object.keys(data[0]).map(key => ({
      key,
      label: formatLabel(key),
      sortable: true
    }))
  }, [columns, data])

  // Filtrar datos
  const filteredData = useMemo(() => {
    if (!searchTerm) return data

    return data.filter(row =>
      tableColumns.some(col => {
        const value = row[col.key]
        if (value === null || value === undefined) return false
        return String(value).toLowerCase().includes(searchTerm.toLowerCase())
      })
    )
  }, [data, searchTerm, tableColumns])

  // Ordenar datos
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData

    return [...filteredData].sort((a, b) => {
      const aValue = a[sortConfig.key]
      const bValue = b[sortConfig.key]

      if (aValue === null || aValue === undefined) return 1
      if (bValue === null || bValue === undefined) return -1

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue
      }

      const comparison = String(aValue).localeCompare(String(bValue))
      return sortConfig.direction === 'asc' ? comparison : -comparison
    })
  }, [filteredData, sortConfig])

  // Paginación
  const paginatedData = useMemo(() => {
    if (!pagination) return sortedData

    const startIndex = (currentPage - 1) * pageSize
    return sortedData.slice(startIndex, startIndex + pageSize)
  }, [sortedData, currentPage, pageSize, pagination])

  const totalPages = Math.ceil(sortedData.length / pageSize)

  const handleSort = (key) => {
    if (!sortable) return

    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  const renderCell = (row, column) => {
    const value = row[column.key]

    // Renderizador personalizado
    if (column.render) {
      return column.render(value, row)
    }

    // Renderizado por tipo
    if (column.type === 'badge') {
      return (
        <Badge variant="secondary" className={column.badgeClassName?.(value)}>
          {value}
        </Badge>
      )
    }

    if (column.type === 'date') {
      return value ? new Date(value).toLocaleDateString('es-ES') : '-'
    }

    if (column.type === 'number') {
      return typeof value === 'number' ? value.toLocaleString('es-ES') : '-'
    }

    return value ?? '-'
  }

  if (isLoading) {
    return (
      <Card>
        {title && (
          <CardHeader>
            <CardTitle className="text-base">{title}</CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-10 bg-gray-200 rounded" />
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-100 rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      {(title || searchable || exportable) && (
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            {title && <CardTitle className="text-base">{title}</CardTitle>}
            <div className="flex items-center gap-2">
              {searchable && (
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value)
                      setCurrentPage(1)
                    }}
                    placeholder="Buscar..."
                    className="pl-8 w-48 h-8"
                  />
                </div>
              )}
              {exportable && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onExport?.(sortedData)}
                >
                  <Download className="w-4 h-4 mr-1" />
                  Exportar
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
      )}
      <CardContent>
        {paginatedData.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {emptyMessage}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b">
                    {tableColumns.map(column => (
                      <th
                        key={column.key}
                        className={`
                          px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider
                          ${sortable && column.sortable !== false ? 'cursor-pointer hover:bg-gray-50' : ''}
                          ${column.width ? `w-${column.width}` : ''}
                        `}
                        onClick={() => column.sortable !== false && handleSort(column.key)}
                      >
                        <div className="flex items-center gap-1">
                          {column.label}
                          {sortable && column.sortable !== false && sortConfig.key === column.key && (
                            sortConfig.direction === 'asc'
                              ? <ChevronUp className="w-3 h-3" />
                              : <ChevronDown className="w-3 h-3" />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedData.map((row, rowIndex) => (
                    <tr
                      key={row.id || rowIndex}
                      className={`
                        hover:bg-gray-50 transition-colors
                        ${onRowClick ? 'cursor-pointer' : ''}
                      `}
                      onClick={() => onRowClick?.(row)}
                    >
                      {tableColumns.map(column => (
                        <td
                          key={column.key}
                          className={`px-4 py-3 text-sm ${column.className || ''}`}
                        >
                          {renderCell(row, column)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            {pagination && totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <div className="text-sm text-gray-500">
                  Mostrando {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, sortedData.length)} de {sortedData.length}
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Anterior
                  </Button>
                  {/* Números de página */}
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    let pageNum
                    if (totalPages <= 5) {
                      pageNum = i + 1
                    } else if (currentPage <= 3) {
                      pageNum = i + 1
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i
                    } else {
                      pageNum = currentPage - 2 + i
                    }

                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? 'default' : 'outline'}
                        size="sm"
                        className="w-8"
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    )
                  })}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Convierte un key de objeto a etiqueta legible
 */
function formatLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, c => c.toUpperCase())
    .trim()
}

export default DataTable

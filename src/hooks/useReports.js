import { useState, useCallback } from 'react'
import { reportService } from '@/services/api/reportService'

/**
 * Hook para manejar reportes generativos
 *
 * @example
 * const { report, generateReport, exportTo, isLoading } = useReports()
 *
 * // Generar con criterios
 * await generateReport({ type: 'sprint', dateFrom: '2024-01-01', projects: ['ABC'] })
 *
 * // Generar con IA
 * await generateWithAI('Reporte de bugs del último mes agrupados por prioridad')
 */
export function useReports() {
  const [report, setReport] = useState(null)
  const [preview, setPreview] = useState(null)
  const [templates, setTemplates] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [error, setError] = useState(null)

  /**
   * Genera un reporte con criterios específicos
   */
  const generateReport = useCallback(async (criteria) => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await reportService.generateReport(criteria)
      setReport(data)
      return data
    } catch (err) {
      setError(err.message || 'Error al generar reporte')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Genera un reporte usando lenguaje natural con IA
   */
  const generateWithAI = useCallback(async (prompt, context = {}) => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await reportService.generateWithAI(prompt, context)
      setReport(data)
      return data
    } catch (err) {
      setError(err.message || 'Error al generar reporte con IA')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Modifica el reporte actual con IA
   */
  const modifyWithAI = useCallback(async (modification) => {
    if (!report?.id) {
      setError('No hay reporte para modificar')
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      const data = await reportService.modifyWithAI(report.id, modification)
      setReport(data)
      return data
    } catch (err) {
      setError(err.message || 'Error al modificar reporte')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [report])

  /**
   * Obtiene preview del reporte sin guardarlo
   */
  const getPreview = useCallback(async (criteria) => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await reportService.getPreview(criteria)
      setPreview(data)
      return data
    } catch (err) {
      setError(err.message || 'Error al obtener preview')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Exporta el reporte actual
   * @param {'pdf' | 'excel' | 'csv' | 'sheets'} format
   */
  const exportTo = useCallback(async (format) => {
    if (!report?.id) {
      setError('No hay reporte para exportar')
      return
    }
    setIsExporting(true)
    setError(null)
    try {
      const result = await reportService.exportReport(report.id, format)
      return result
    } catch (err) {
      setError(err.message || 'Error al exportar reporte')
      throw err
    } finally {
      setIsExporting(false)
    }
  }, [report])

  /**
   * Carga templates disponibles
   */
  const loadTemplates = useCallback(async () => {
    try {
      const data = await reportService.getTemplates()
      setTemplates(data)
      return data
    } catch (err) {
      console.error('Error loading templates:', err)
      return []
    }
  }, [])

  /**
   * Limpia el reporte actual
   */
  const clearReport = useCallback(() => {
    setReport(null)
    setPreview(null)
    setError(null)
  }, [])

  return {
    // Estado
    report,
    preview,
    templates,
    isLoading,
    isExporting,
    error,

    // Acciones
    generateReport,
    generateWithAI,
    modifyWithAI,
    getPreview,
    exportTo,
    loadTemplates,
    clearReport,

    // Helpers
    hasReport: !!report,
    canExport: !!report?.id
  }
}

import { useState, useEffect, useRef } from 'react'
import { tasksService } from '@/services/tasksService'
import { Button } from '@/components/ui/button'
import { ALLOWED_FILE_TYPES, MAX_FILE_SIZE } from '@/constants/tasks'
import {
  Paperclip,
  Upload,
  X,
  Download,
  FileText,
  File,
  Image as ImageIcon,
  FileCode,
  FileSpreadsheet,
  Loader2,
  Trash2,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

/**
 * TaskAttachments Component
 * Maneja la visualización y upload de archivos adjuntos
 */
export function TaskAttachments({ taskId, currentUser }) {
  const [attachments, setAttachments] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (taskId) {
      fetchAttachments()
    }
  }, [taskId])

  const fetchAttachments = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await tasksService.getAttachments(taskId)
      setAttachments(response.attachments || [])
    } catch (err) {
      console.error('Error fetching attachments:', err)
      setError('Error al cargar archivos')
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      handleUpload(file)
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleUpload = async (file) => {
    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      alert('Tipo de archivo no permitido')
      return
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      alert('El archivo es demasiado grande (máx. 10MB)')
      return
    }

    try {
      setUploading(true)
      const uploadedFile = await tasksService.uploadAttachment(taskId, file)

      // Add to local state
      setAttachments(prev => [...prev, uploadedFile])
    } catch (err) {
      console.error('Error uploading file:', err)
      alert('Error al subir archivo')
    } finally {
      setUploading(false)
    }
  }

  const handleDownload = async (attachment) => {
    try {
      const response = await tasksService.getAttachmentDownloadUrl(attachment.id)

      // Open in new tab or trigger download
      window.open(response.url, '_blank')
    } catch (err) {
      console.error('Error downloading file:', err)
      alert('Error al descargar archivo')
    }
  }

  const handleDelete = async (attachmentId) => {
    if (!confirm('¿Estás seguro de eliminar este archivo?')) return

    try {
      await tasksService.deleteAttachment(taskId, attachmentId)
      setAttachments(prev => prev.filter(a => a.id !== attachmentId))
    } catch (err) {
      console.error('Error deleting attachment:', err)
      alert('Error al eliminar archivo')
    }
  }

  const getFileIcon = (mimeType) => {
    if (mimeType.startsWith('image/')) {
      return <ImageIcon className="w-5 h-5" />
    }
    if (mimeType === 'application/pdf') {
      return <FileText className="w-5 h-5" />
    }
    if (mimeType.includes('sheet') || mimeType.includes('excel')) {
      return <FileSpreadsheet className="w-5 h-5" />
    }
    if (mimeType.includes('document') || mimeType.includes('word')) {
      return <FileCode className="w-5 h-5" />
    }
    return <File className="w-5 h-5" />
  }

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Paperclip className="w-5 h-5 text-gray-500" />
          <h3 className="font-semibold text-gray-900">
            Archivos Adjuntos ({attachments.length})
          </h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Subiendo...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4 mr-2" />
              Subir Archivo
            </>
          )}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
          accept={ALLOWED_FILE_TYPES.join(',')}
        />
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {error}
        </div>
      )}

      {/* File size limit info */}
      <p className="text-xs text-gray-500">
        Tamaño máximo: 10MB. Formatos: JPG, PNG, PDF, DOC, DOCX, XLS, XLSX, TXT, ZIP
      </p>

      {/* Attachments List */}
      <div className="space-y-2">
        {attachments.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm border-2 border-dashed border-gray-200 rounded-lg">
            No hay archivos adjuntos
          </div>
        ) : (
          attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {/* Icon */}
              <div className="flex-shrink-0 text-gray-500">
                {getFileIcon(attachment.mime_type)}
              </div>

              {/* File Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {attachment.original_name}
                </p>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>{formatFileSize(attachment.size_bytes)}</span>
                  <span>•</span>
                  <span>{attachment.uploader?.display_name || 'Usuario'}</span>
                  <span>•</span>
                  <span>
                    {formatDistanceToNow(new Date(attachment.uploaded_at), {
                      addSuffix: true,
                      locale: es,
                    })}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDownload(attachment)}
                  className="h-8 w-8 p-0"
                  title="Descargar"
                >
                  <Download className="w-4 h-4" />
                </Button>
                {currentUser?.id === attachment.uploaded_by && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(attachment.id)}
                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                    title="Eliminar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

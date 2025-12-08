import { useState, useEffect } from 'react'
import { tasksService } from '@/services/tasksService'
import { TaskComments } from './TaskComments'
import { TaskAttachments } from './TaskAttachments'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  STATUS_LABELS,
  STATUS_COLORS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
} from '@/constants/tasks'
import {
  Calendar,
  User,
  Users,
  MessageSquare,
  Paperclip,
  Clock,
  AlertCircle,
  X,
  Loader2,
} from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

/**
 * TaskDetail Component
 * Vista detallada de una tarea con comentarios y archivos adjuntos
 */
export function TaskDetail({ taskId, onClose, currentUser }) {
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (taskId) {
      fetchTask()
    }
  }, [taskId])

  const fetchTask = async () => {
    try {
      setLoading(true)
      setError(null)
      const taskData = await tasksService.getById(taskId)
      setTask(taskData)
    } catch (err) {
      console.error('Error fetching task:', err)

      // Handle deleted task
      if (err.response?.data?.error === 'TASK_DELETED') {
        setError({
          type: 'deleted',
          message: err.response.data.message,
          data: err.response.data,
        })
      } else {
        setError({
          type: 'error',
          message: 'Error al cargar la tarea',
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando tarea...</p>
        </div>
      </div>
    )
  }

  if (error) {
    if (error.type === 'deleted') {
      return (
        <div className="p-6">
          <div className="flex justify-end mb-4">
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="text-center py-12">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {error.message}
            </h3>
            {error.data?.deleted_at && (
              <p className="text-sm text-gray-600">
                Eliminada {formatDistanceToNow(new Date(error.data.deleted_at), {
                  addSuffix: true,
                  locale: es,
                })}
              </p>
            )}
            {error.data?.task_info && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg text-left max-w-md mx-auto">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Información de la tarea:
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Título:</strong> {error.data.task_info.title}
                </p>
                {error.data.task_info.description && (
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>Descripción:</strong> {error.data.task_info.description}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )
    }

    return (
      <div className="p-6">
        <div className="flex justify-end mb-4">
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    )
  }

  if (!task) return null

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 p-6 flex-shrink-0">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {task.title}
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={STATUS_COLORS[task.status]}>
                {STATUS_LABELS[task.status]}
              </Badge>
              <Badge className={PRIORITY_COLORS[task.priority]}>
                {PRIORITY_LABELS[task.priority]}
              </Badge>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Task Meta Info */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          {/* Assigned To */}
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">Asignado a:</span>
            {task.assignee ? (
              <div className="flex items-center gap-2">
                <Avatar className="w-6 h-6">
                  <AvatarFallback className="bg-blue-500 text-white text-xs">
                    {getInitials(task.assignee.display_name)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-gray-900">
                  {task.assignee.display_name}
                </span>
              </div>
            ) : (
              <span className="text-sm text-gray-500">Sin asignar</span>
            )}
          </div>

          {/* Creator */}
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">Creado por:</span>
            <span className="text-sm font-medium text-gray-900">
              {task.creator?.display_name || 'Usuario'}
            </span>
          </div>

          {/* Team */}
          {task.team && (
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">Equipo:</span>
              <span className="text-sm font-medium text-gray-900">
                {task.team.name}
              </span>
            </div>
          )}

          {/* Due Date */}
          {task.due_date && (
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">Vencimiento:</span>
              <span className="text-sm font-medium text-gray-900">
                {format(new Date(task.due_date), 'dd/MM/yyyy', { locale: es })}
              </span>
            </div>
          )}

          {/* Created At */}
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">Creada:</span>
            <span className="text-sm text-gray-500">
              {formatDistanceToNow(new Date(task.created_at), {
                addSuffix: true,
                locale: es,
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Description */}
        {task.description && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Descripción</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{task.description}</p>
          </div>
        )}

        {/* Tabs for Comments and Attachments */}
        <Tabs defaultValue="comments" className="w-full">
          <TabsList>
            <TabsTrigger value="comments" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Comentarios
              {task.comments_count > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {task.comments_count}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="attachments" className="flex items-center gap-2">
              <Paperclip className="w-4 h-4" />
              Archivos
              {task.attachments_count > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {task.attachments_count}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="comments" className="mt-4">
            <TaskComments taskId={task.id} currentUser={currentUser} />
          </TabsContent>

          <TabsContent value="attachments" className="mt-4">
            <TaskAttachments taskId={task.id} currentUser={currentUser} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

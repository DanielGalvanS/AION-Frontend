/**
 * Task Status Types
 */
export const TASK_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

/**
 * Task Priority Levels
 */
export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
}

/**
 * Notification Types
 */
export const NOTIFICATION_TYPE = {
  TASK_ASSIGNED: 'task_assigned',
  TASK_UPDATED: 'task_updated',
  TASK_COMPLETED: 'task_completed',
  TASK_DELETED: 'task_deleted',
  MENTION: 'mention',
  SYSTEM: 'system',
}

/**
 * Status labels for display
 */
export const STATUS_LABELS = {
  [TASK_STATUS.PENDING]: 'Pendiente',
  [TASK_STATUS.IN_PROGRESS]: 'En Progreso',
  [TASK_STATUS.COMPLETED]: 'Completada',
  [TASK_STATUS.CANCELLED]: 'Cancelada',
}

/**
 * Priority labels for display
 */
export const PRIORITY_LABELS = {
  [TASK_PRIORITY.LOW]: 'Baja',
  [TASK_PRIORITY.MEDIUM]: 'Media',
  [TASK_PRIORITY.HIGH]: 'Alta',
  [TASK_PRIORITY.URGENT]: 'Urgente',
}

/**
 * Priority colors for badges
 */
export const PRIORITY_COLORS = {
  [TASK_PRIORITY.LOW]: 'bg-gray-100 text-gray-700 border-gray-200',
  [TASK_PRIORITY.MEDIUM]: 'bg-blue-100 text-blue-700 border-blue-200',
  [TASK_PRIORITY.HIGH]: 'bg-orange-100 text-orange-700 border-orange-200',
  [TASK_PRIORITY.URGENT]: 'bg-red-100 text-red-700 border-red-200',
}

/**
 * Status colors for badges
 */
export const STATUS_COLORS = {
  [TASK_STATUS.PENDING]: 'bg-gray-100 text-gray-700 border-gray-200',
  [TASK_STATUS.IN_PROGRESS]: 'bg-blue-100 text-blue-700 border-blue-200',
  [TASK_STATUS.COMPLETED]: 'bg-green-100 text-green-700 border-green-200',
  [TASK_STATUS.CANCELLED]: 'bg-red-100 text-red-700 border-red-200',
}

/**
 * Notification type labels
 */
export const NOTIFICATION_TYPE_LABELS = {
  [NOTIFICATION_TYPE.TASK_ASSIGNED]: 'Tarea Asignada',
  [NOTIFICATION_TYPE.TASK_UPDATED]: 'Tarea Actualizada',
  [NOTIFICATION_TYPE.TASK_COMPLETED]: 'Tarea Completada',
  [NOTIFICATION_TYPE.TASK_DELETED]: 'Tarea Eliminada',
  [NOTIFICATION_TYPE.MENTION]: 'Mención',
  [NOTIFICATION_TYPE.SYSTEM]: 'Sistema',
}

/**
 * Allowed file types for attachments
 */
export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'application/zip',
]

/**
 * Maximum file size for attachments (10MB)
 */
export const MAX_FILE_SIZE = 10 * 1024 * 1024

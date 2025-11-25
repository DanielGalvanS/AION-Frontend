import { Badge } from '@/components/ui/badge';
import { StatusDropdown } from './StatusDropdown';

/**
 * Componente que muestra el status de una tarea
 * - Si es issue de Jira: muestra dropdown editable
 * - Si es tarea local: muestra badge de solo lectura
 */
export function TaskStatusDisplay({ task, onStatusChange }) {
  // Si es issue de Jira y tiene fields.status, mostrar dropdown
  if (task.isJiraIssue && task.fields?.status) {
    return (
      <StatusDropdown
        issue={task}
        onStatusChange={(updatedIssue) => {
          // Actualizar la tarea con el nuevo status
          if (onStatusChange) {
            onStatusChange({
              ...task,
              status: updatedIssue.status.name,
              fields: {
                ...task.fields,
                status: updatedIssue.status
              }
            });
          }
        }}
      />
    );
  }

  // Para tareas locales, mostrar badge normal
  const statusColors = {
    "Pending": "bg-amber-100 text-amber-700 border-amber-200",
    "In Progress": "bg-emerald-100 text-emerald-700 border-emerald-200",
    "Completed": "bg-blue-100 text-blue-700 border-blue-200",
  };

  const statusColor = statusColors[task.status] || "bg-gray-100 text-gray-700 border-gray-200";

  return (
    <Badge variant="outline" className={`${statusColor} border font-medium`}>
      {task.status}
    </Badge>
  );
}

// Función para convertir un log crítico en una tarea
export const createTaskFromCriticalLog = async (log, tasksService, currentUser) => {
    try {
      // Construir el título de la tarea basado en el log
      const taskTitle = `[CRÍTICO] ${log.metric_name}: ${log.registro}`;
      
      // Determinar prioridad basada en la métrica
      const priority = 'high'; // Los logs críticos siempre son alta prioridad
      
      // Descripción detallada de la tarea
      const description = `
  Anomalía crítica detectada automáticamente:
  
  📊 Métrica: ${log.metric_name}
  📅 Fecha de detección: ${log.fecha}
  📝 Descripción: ${log.registro}
  🔗 ID del Log: ${log.id}
  
  Esta tarea fue creada automáticamente por el sistema de monitoreo de anomalías.
  Por favor, revisa el log y toma las acciones necesarias.
      `.trim();
      
      // Crear la tarea en el backend
      const newTaskData = {
        title: taskTitle,
        description: description,
        status: 'pending',
        priority: priority,
        assigned_to: currentUser?.id || null,
        metadata: {
          log_id: log.id,
          metric_name: log.metric_name,
          auto_generated: true,
          created_from: 'critical_log'
        }
      };
      
      const createdTask = await tasksService.create(newTaskData);
      
      console.log('✅ Tarea creada automáticamente desde log crítico:', createdTask);
      
      return createdTask;
    } catch (error) {
      console.error('❌ Error creando tarea desde log crítico:', error);
      throw error;
    }
  };
  
  // Función para verificar si ya existe una tarea para este log
  export const checkIfTaskExistsForLog = async (logId, tasksService) => {
    try {
      const response = await tasksService.checkLogTask(logId);
      return response.exists;
    } catch (error) {
      console.error('Error verificando tareas existentes:', error);
      return false;
    }
  };
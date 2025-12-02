import { jiraService } from "@/services/jiraService";

/**
 * Función para convertir un log crítico en una tarea (local o Jira)
 * @param {Object} log - Log crítico detectado
 * @param {Object} tasksService - Servicio de tareas locales
 * @param {Object} currentUser - Usuario actual
 * @param {Object} jiraContext - Contexto de Jira (opcional)
 * @param {boolean} jiraContext.connected - Si Jira está conectado
 * @param {string} jiraContext.projectKey - Key del proyecto de Jira (ej: "KAN")
 * @returns {Promise} Tarea o issue creado
 */
export const createTaskFromCriticalLog = async (log, tasksService, currentUser, jiraContext = null) => {
  try {
    const taskTitle = `[CRÍTICO] ${log.metric_name}: ${log.registro}`;
    
    // Si Jira está conectado, crear issue en Jira
    if (jiraContext?.connected && jiraContext?.projectKey) {
      console.log('🔷 Creando issue de Jira para log crítico:', log.id);
      
      const description = `
*Anomalía crítica detectada automáticamente por el sistema de monitoreo*

*Métrica:* ${log.metric_name}
*Fecha de detección:* ${log.fecha}
*Descripción:* ${log.registro}
*ID del Log:* ${log.id}

Esta tarea fue creada automáticamente. Por favor, revisa el log y toma las acciones necesarias.
      `.trim();

      const issueData = {
        projectKey: jiraContext.projectKey,
        summary: taskTitle,
        description: description,
        issueType: 'Task',
        priority: 'High', // Los críticos siempre son High
        // Asignar al usuario actual si existe
        assignee: currentUser?.email || null,
        // Labels para identificar que es auto-generado
        labels: ['auto-generated', 'critical-log', `log-${log.id}`]
      };

      const createdIssue = await jiraService.createIssue(issueData);
      
      console.log('✅ Issue de Jira creado:', createdIssue.key);
      
      return {
        ...createdIssue,
        isJiraIssue: true
      };
    } 
    
    // Si no hay Jira, crear tarea local
    else {
      console.log('📝 Creando tarea local para log crítico:', log.id);
      
      const description = `
Anomalía crítica detectada automáticamente:

📊 Métrica: ${log.metric_name}
📅 Fecha de detección: ${log.fecha}
📝 Descripción: ${log.registro}
🔗 ID del Log: ${log.id}

Esta tarea fue creada automáticamente por el sistema de monitoreo de anomalías.
Por favor, revisa el log y toma las acciones necesarias.
      `.trim();
      
      const newTaskData = {
        title: taskTitle,
        description: description,
        status: 'pending',
        priority: 'high',
        assigned_to: currentUser?.id || null,
        metadata: {
          log_id: log.id,
          metric_name: log.metric_name,
          auto_generated: true,
          created_from: 'critical_log'
        }
      };
      
      const createdTask = await tasksService.create(newTaskData);
      
      console.log('✅ Tarea local creada:', createdTask.id);
      
      return {
        ...createdTask,
        isJiraIssue: false
      };
    }
  } catch (error) {
    console.error('❌ Error creando tarea desde log crítico:', error);
    throw error;
  }
};

/**
 * Función para verificar si ya existe una tarea para este log
 * @param {string} logId - ID del log
 * @param {Object} tasksService - Servicio de tareas locales
 * @param {Object} jiraContext - Contexto de Jira (opcional)
 * @returns {Promise<boolean>} True si existe, false si no
 */
export const checkIfTaskExistsForLog = async (logId, tasksService, jiraContext = null) => {
  try {
    // Si Jira está conectado, buscar por label
    if (jiraContext?.connected && jiraContext?.projectKey) {
      console.log('🔍 Buscando issue de Jira con label:', `log-${logId}`);
      
      try {
        // ⭐ USAR JQL DIRECTO
        const jql = `project = ${jiraContext.projectKey} AND labels = "log-${logId}"`;
        const searchResult = await jiraService.searchIssues(jql, [], 10, 0);
        
        const exists = searchResult?.issues?.length > 0;
        console.log(exists ? '✅ Issue ya existe en Jira' : '❌ Issue NO existe en Jira');
        
        return exists;
      } catch (err) {
        console.error('Error buscando en Jira:', err);
        // En caso de error, asumir que no existe para permitir la creación
        return false;
      }
    } 
    
    // Si no hay Jira, buscar en base de datos local
    else {
      const response = await tasksService.checkLogTask(logId);
      return response.exists;
    }
  } catch (error) {
    console.error('Error verificando tareas existentes:', error);
    // En caso de error, asumir que no existe para permitir la creación
    return false;
  }
};
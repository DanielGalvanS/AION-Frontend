import { jiraService } from "@/services/jiraService";

/**
 * Verifica si ya existe un issue de Jira para este log
 */
async function checkIfJiraIssueExists(logId, projectKey) {
  try {
    console.log('🔍 Buscando issue de Jira con label: log-' + logId);
    
    // Buscar issues con el label específico
    const jql = `project = ${projectKey} AND labels = "log-${logId}"`;
    const results = await jiraService.searchIssuesJQL(jql);
    
    const exists = results.issues && results.issues.length > 0;
    console.log(exists ? '✅ Issue existe en Jira' : '❌ Issue NO existe en Jira');
    
    return exists;
  } catch (error) {
    console.error('❌ Error buscando en Jira:', error);
    return false;
  }
}

/**
 * Verifica si ya existe una tarea local para este log
 */
async function checkIfLocalTaskExists(logId, tasksService) {
  try {
    console.log('🔍 Buscando tarea local para log:', logId);
    
    const tasks = await tasksService.getTasks();
    const exists = tasks.some(task => {
      const logIdMatch = task.description && task.description.includes(`ID del Log:* ${logId}`);
      const titleMatch = task.title && task.title.includes(`log-${logId}`);
      return logIdMatch || titleMatch;
    });
    
    console.log(exists ? '✅ Tarea local existe' : `❌ Tarea local NO existe para log: ${logId}`);
    
    return exists;
  } catch (error) {
    console.error('❌ Error buscando tarea local:', error);
    return false;
  }
}

/**
 * Verifica si ya existe una tarea (Jira o local) para este log
 * ⚠️ CORRECCIÓN V4: Validación ROBUSTA del contexto de Jira
 * @param {number} logId - ID del log
 * @param {Object} tasksService - Servicio de tareas locales
 * @param {Object} jiraContext - Contexto de Jira { connected: boolean, projectKey: string }
 * @returns {Promise<boolean>} - true si existe, false si no
 */
export async function checkIfTaskExistsForLog(logId, tasksService, jiraContext = null) {
  try {
    // 🔍 DEBUG: Mostrar el contexto recibido
    console.log('🔧 DEBUG checkIfTaskExistsForLog:', {
      logId,
      jiraContext,
      connected: jiraContext?.connected,
      projectKey: jiraContext?.projectKey,
      connectedType: typeof jiraContext?.connected,
      projectKeyType: typeof jiraContext?.projectKey,
      connectedValue: jiraContext?.connected,
      projectKeyValue: jiraContext?.projectKey
    });

    // ✅ VALIDACIÓN MÁS ROBUSTA
    const isJiraConnected = jiraContext !== null && 
                           jiraContext !== undefined &&
                           jiraContext.connected === true && 
                           jiraContext.projectKey !== null &&
                           jiraContext.projectKey !== undefined &&
                           typeof jiraContext.projectKey === 'string' &&
                           jiraContext.projectKey.trim().length > 0;

    console.log('🔍 isJiraConnected?', isJiraConnected);

    if (isJiraConnected) {
      console.log('🔍 Jira conectado - Buscando SOLO en Jira para proyecto:', jiraContext.projectKey);
      return await checkIfJiraIssueExists(logId, jiraContext.projectKey);
    }
    
    // ✅ Si NO está conectado, buscar en local
    console.log('🔍 Jira NO conectado - Buscando en tareas locales');
    return await checkIfLocalTaskExists(logId, tasksService);
  } catch (error) {
    console.error('❌ Error en checkIfTaskExistsForLog:', error);
    return false;
  }
}

/**
 * Función principal para convertir un log crítico en una tarea (local o Jira)
 * ⚠️ V4: Mantiene firma original y arregla lógica de validación
 * 
 * @param {Object} log - Log crítico detectado
 * @param {Object} tasksService - Servicio de tareas locales
 * @param {Object} currentUser - Usuario actual
 * @param {Object} jiraContext - Contexto de Jira (opcional)
 * @param {boolean} jiraContext.connected - Si Jira está conectado
 * @param {string} jiraContext.projectKey - Key del proyecto de Jira (ej: "OPS")
 * @returns {Promise} Tarea o issue creado
 */
export const createTaskFromCriticalLog = async (log, tasksService, currentUser, jiraContext = null) => {
  try {
    console.log('🔧 Contexto de Jira recibido:', jiraContext);
    
    const taskTitle = `[CRÍTICO] ${log.metric_name}: ${log.registro}`;
    
    // ✅ VALIDACIÓN MÁS ROBUSTA
    const isJiraConnected = jiraContext !== null && 
                           jiraContext !== undefined &&
                           jiraContext.connected === true && 
                           jiraContext.projectKey !== null &&
                           jiraContext.projectKey !== undefined &&
                           typeof jiraContext.projectKey === 'string' &&
                           jiraContext.projectKey.trim().length > 0;

    console.log('🔍 Jira conectado?', isJiraConnected);

    // Si Jira está conectado, crear issue en Jira
    if (isJiraConnected) {
      console.log('🎯 Jira conectado - Intentando crear issue de Jira');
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
        priority: 'High',
        // ✅ NO incluir assignee - Jira requiere accountId de Jira, no email
        // assignee: currentUser?.email || null,  // ❌ REMOVIDO
        labels: ['auto-generated', 'critical-log', `log-${log.id}`]
      };

      try {
        const createdIssue = await jiraService.createIssue(issueData);
        console.log('✅ Issue de Jira creado:', createdIssue.key);
        
        return {
          ...createdIssue,
          isJiraIssue: true
        };
      } catch (jiraError) {
        console.error('❌ Error creando issue de Jira, fallback a tarea local:', jiraError);
        console.log('📝 Creando tarea local como fallback');
        // Continuar al fallback de tarea local
      }
    }
    
    // Crear tarea local (fallback o si Jira no está conectado)
    console.log('📝 Jira NO conectado - Creando tarea local');
    console.log('📝 Creando tarea local para log crítico:', log.id);
    
    const description = `
Anomalía crítica detectada automáticamente por el sistema de monitoreo

Métrica: ${log.metric_name}
Fecha de detección: ${log.fecha}
Descripción: ${log.registro}
ID del Log: ${log.id}

Esta tarea fue creada automáticamente. Por favor, revisa el log y toma las acciones necesarias.
    `.trim();

    const taskData = {
      title: taskTitle,
      description: description,
      status: 'To Do',
      priority: 'High',
      assigned_to: currentUser?.id || null
    };

    const createdTask = await tasksService.createTask(taskData);
    console.log('✅ Tarea local creada:', createdTask.id);
    
    return {
      ...createdTask,
      isJiraIssue: false
    };
  } catch (error) {
    console.error('❌ Error en createTaskFromCriticalLog:', error);
    throw error;
  }
};
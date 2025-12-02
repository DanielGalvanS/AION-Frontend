/**
 * ⚠️ CORRECCIÓN APLICADA (v2):
 * - Removido el campo 'assignee' al crear issues de Jira automáticamente
 * - Jira requiere accountId, no email, y no lo tenemos en este contexto
 * - El issue se creará sin asignado y puede asignarse manualmente después
 * - FIX: Buscar en Jira PRIMERO antes de buscar localmente
 */

import { tasksService } from '@/services/tasksService';
import { jiraService } from '@/services/jiraService';

/**
 * Crea un issue de Jira para un log crítico
 * @param {Object} log - Log crítico
 * @param {string} projectKey - Key del proyecto de Jira
 * @returns {Promise<string|null>} - Issue key creado o null si falla
 */
async function createJiraIssueFromLog(log, projectKey) {
  console.log('🔷 Creando issue de Jira para log crítico:', log.id);

  try {
    const issueData = {
      projectKey,
      summary: `[CRÍTICO] ${log.metric}: ${log.description}`,
      description: `*Anomalía crítica detectada automáticamente por el sistema de monitoreo*

*Métrica:* ${log.metric}
*Fecha de detección:* ${new Date(log.timestamp).toLocaleString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })}
*Descripción:* ${log.description}
*ID del Log:* ${log.id}

Esta tarea fue creada automáticamente. Por favor, revisa el log y toma las acciones necesarias.`,
      issueType: 'Task',
      priority: 'High',
      labels: ['auto-generated', 'critical-log', `log-${log.id}`]
      // ❌ NO incluir assignee - Jira requiere accountId y no lo tenemos aquí
    };

    const createdIssue = await jiraService.createIssue(issueData);
    console.log('✅ Issue de Jira creado:', createdIssue.key);
    return createdIssue.key;
  } catch (error) {
    console.error('❌ Error creando issue de Jira:', error);
    return null;
  }
}

/**
 * Crea una tarea local AION para un log crítico
 * @param {Object} log - Log crítico
 * @returns {Promise<string|null>} - Task ID creado o null si falla
 */
async function createLocalTaskFromLog(log) {
  console.log('📝 Creando tarea local para log crítico:', log.id);

  try {
    const taskData = {
      title: `[CRÍTICO] ${log.metric}: ${log.description}`,
      description: `Anomalía crítica detectada automáticamente.

Métrica: ${log.metric}
Descripción: ${log.description}
Fecha de detección: ${new Date(log.timestamp).toLocaleString('es-ES')}
ID del Log: ${log.id}

Por favor, revisa el log y toma las acciones necesarias.`,
      status: 'pending',
      priority: 'high',
      metadata: {
        auto_generated: true,
        source: 'critical_log',
        log_id: log.id,
        metric: log.metric,
        timestamp: log.timestamp
      }
      // ❌ NO incluir assigned_to - se asignará manualmente
    };

    const createdTask = await tasksService.create(taskData);
    console.log('✅ Tarea local creada:', createdTask.id);
    return createdTask.id;
  } catch (error) {
    console.error('❌ Error creando tarea local:', error);
    return null;
  }
}

/**
 * Verifica si ya existe un issue de Jira para este log
 * @param {number} logId - ID del log
 * @param {string} projectKey - Key del proyecto de Jira
 * @returns {Promise<boolean>} - true si existe, false si no
 */
async function checkIfJiraIssueExists(logId, projectKey) {
  console.log('🔍 Buscando issue de Jira con label: log-' + logId);

  try {
    const jql = `project = ${projectKey} AND labels = "log-${logId}"`;
    const result = await jiraService.searchIssuesJQL(jql);
    
    const exists = result.issues && result.issues.length > 0;
    
    if (exists) {
      console.log('✅ Issue YA existe en Jira:', result.issues[0].key);
    } else {
      console.log('❌ Issue NO existe en Jira');
    }
    
    return exists;
  } catch (error) {
    console.error('❌ Error buscando issue en Jira:', error);
    return false;
  }
}

/**
 * Verifica si ya existe una tarea local AION para este log
 * @param {number} logId - ID del log
 * @returns {Promise<boolean>} - true si existe, false si no
 */
async function checkIfLocalTaskExists(logId) {
  console.log('🔍 Buscando tarea local para log:', logId);

  try {
    const response = await tasksService.getAll();
    const tasks = response.tasks || [];
    
    const exists = tasks.some(task => 
      task.metadata?.log_id === logId || 
      task.metadata?.source === 'critical_log' && task.title.includes(`ID del Log: ${logId}`)
    );
    
    if (exists) {
      console.log('✅ Tarea local YA existe para log:', logId);
    } else {
      console.log('❌ Tarea local NO existe para log:', logId);
    }
    
    return exists;
  } catch (error) {
    console.error('❌ Error buscando tarea local:', error);
    return false;
  }
}

/**
 * Verifica si ya existe una tarea (Jira o local) para este log
 * ⚠️ CORRECCIÓN: Ahora busca en Jira PRIMERO si está conectado
 * @param {number} logId - ID del log
 * @param {Object} jiraContext - Contexto de Jira { connected: boolean, projectKey: string }
 * @returns {Promise<boolean>} - true si existe, false si no
 */
export async function checkIfTaskExistsForLog(logId, jiraContext = { connected: false, projectKey: null }) {
  try {
    // ✅ CORRECCIÓN: Si Jira está conectado, SOLO buscar en Jira
    if (jiraContext.connected && jiraContext.projectKey) {
      console.log('🔍 Jira conectado - Buscando SOLO en Jira');
      return await checkIfJiraIssueExists(logId, jiraContext.projectKey);
    }
    
    // ✅ Si NO está conectado a Jira, buscar en tareas locales
    console.log('🔍 Jira NO conectado - Buscando en tareas locales');
    return await checkIfLocalTaskExists(logId);
  } catch (error) {
    console.error('❌ Error verificando existencia de tarea:', error);
    return false;
  }
}

/**
 * Crea una tarea (Jira o local) desde un log crítico
 * @param {Object} log - Log crítico
 * @param {Object} jiraContext - Contexto de Jira { connected: boolean, projectKey: string }
 * @returns {Promise<Object>} - { success: boolean, taskId: string|null, type: 'jira'|'local' }
 */
export async function createTaskFromCriticalLog(log, jiraContext = { connected: false, projectKey: null }) {
  try {
    // Si Jira está conectado Y hay proyecto seleccionado
    if (jiraContext.connected && jiraContext.projectKey) {
      console.log('🎯 Jira conectado - Intentando crear issue de Jira');
      
      // Verificar si ya existe
      const exists = await checkIfJiraIssueExists(log.id, jiraContext.projectKey);
      
      if (exists) {
        console.log('⚠️ Issue de Jira ya existe para log:', log.id);
        return { success: false, taskId: null, type: 'jira', reason: 'already_exists' };
      }

      // Crear issue de Jira
      const issueKey = await createJiraIssueFromLog(log, jiraContext.projectKey);
      
      if (issueKey) {
        console.log('✅ Issue de Jira creado exitosamente:', issueKey);
        return { success: true, taskId: issueKey, type: 'jira' };
      } else {
        // Si falla Jira, crear tarea local como fallback
        console.warn('⚠️ Fallo al crear issue de Jira, creando tarea local como fallback');
        const taskId = await createLocalTaskFromLog(log);
        return { success: !!taskId, taskId, type: 'local' };
      }
    } else {
      // Crear tarea local
      console.log('📝 Jira NO conectado - Creando tarea local');
      const taskId = await createLocalTaskFromLog(log);
      return { success: !!taskId, taskId, type: 'local' };
    }
  } catch (error) {
    console.error('❌ Error creando tarea desde log crítico:', error);
    return { success: false, taskId: null, type: null, error: error.message };
  }
}
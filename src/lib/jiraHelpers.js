/**
 * Jira Helper Utilities
 * Funciones para mapear y transformar datos de Jira al formato del frontend
 */

/**
 * Extrae texto plano de Atlassian Document Format (ADF)
 * Jira usa ADF para descripciones ricas, necesitamos extraer el texto
 * @param {Object} adf - Objeto ADF de Jira
 * @returns {string} Texto plano
 */
export const extractTextFromADF = (adf) => {
  if (!adf) return '';

  // Si ya es string, retornarlo
  if (typeof adf === 'string') return adf;

  // Si es un objeto ADF, extraer el texto
  const extractFromNode = (node) => {
    if (!node) return '';

    // Si el nodo tiene texto directo
    if (node.text) return node.text;

    // Si el nodo tiene contenido, procesar recursivamente
    if (node.content && Array.isArray(node.content)) {
      return node.content.map(extractFromNode).join('\n');
    }

    return '';
  };

  return extractFromNode(adf);
};

/**
 * Mapea un issue de Jira al formato del frontend kanban
 * @param {Object} jiraIssue - Issue de Jira
 * @returns {Object} Task en formato frontend
 */
export const mapJiraIssueToFrontend = (jiraIssue) => {
  if (!jiraIssue) return null;

  const fields = jiraIssue.fields || {};

  return {
    id: jiraIssue.id,
    key: jiraIssue.key, // ej: "KAN-4"
    name: fields.summary || 'Sin título',
    title: fields.summary || 'Sin título',
    description: extractTextFromADF(fields.description),

    // Status - mapear de Jira a nuestro formato
    status: mapJiraStatusToFrontend(fields.status?.name),
    jiraStatus: fields.status?.name, // Mantener status original de Jira
    jiraStatusId: fields.status?.id,

    // Priority
    priority: mapJiraPriorityToFrontend(fields.priority?.name),
    jiraPriority: fields.priority?.name,

    // Assignee
    assignee: fields.assignee ? {
      id: fields.assignee.accountId,
      name: fields.assignee.displayName,
      email: fields.assignee.emailAddress,
      initials: getInitials(fields.assignee.displayName),
      color: "bg-blue-500",
      avatar_url: fields.assignee.avatarUrls?.['48x48'],
    } : null,

    // Creator
    creator: fields.creator ? {
      id: fields.creator.accountId,
      display_name: fields.creator.displayName,
      email: fields.creator.emailAddress,
      avatar_url: fields.creator.avatarUrls?.['48x48'],
    } : null,

    // Dates
    created_at: fields.created,
    updated_at: fields.updated,
    due_date: fields.duedate || null,

    // Type
    issueType: fields.issuetype?.name, // Task, Bug, Story, Epic
    issueTypeIcon: fields.issuetype?.iconUrl,

    // Counts (Jira no devuelve estos por defecto, se pueden cargar por separado)
    comments_count: fields.comment?.total || 0,
    attachments_count: fields.attachment?.length || 0,

    // Project info
    project: fields.project ? {
      id: fields.project.id,
      key: fields.project.key,
      name: fields.project.name,
      avatar_url: fields.project.avatarUrls?.['48x48'],
    } : null,

    // Labels
    labels: fields.labels || [],

    // Meta
    isJiraIssue: true, // Flag para identificar que viene de Jira

    // Fields completos de Jira (para componentes avanzados como StatusDropdown)
    fields: {
      status: fields.status, // Incluir objeto status completo con id, name, statusCategory
      priority: fields.priority,
      assignee: fields.assignee,
      summary: fields.summary,
      description: fields.description,
    },
  };
};

/**
 * Mapea un status de Jira a nuestro formato del kanban
 * @param {string} jiraStatus - Status de Jira (ej: "To Do", "In Progress", "Done")
 * @returns {string} Status frontend (ej: "Pending", "In Progress", "Completed")
 */
export const mapJiraStatusToFrontend = (jiraStatus) => {
  if (!jiraStatus) return 'Pending';

  const statusLower = jiraStatus.toLowerCase();

  // Mapear statuses comunes de Jira
  if (statusLower.includes('to do') || statusLower.includes('open') || statusLower.includes('backlog')) {
    return 'Pending';
  }

  if (statusLower.includes('in progress') || statusLower.includes('in review') || statusLower.includes('in development')) {
    return 'In Progress';
  }

  if (statusLower.includes('done') || statusLower.includes('closed') || statusLower.includes('resolved') || statusLower.includes('completed')) {
    return 'Completed';
  }

  // Default: usar el status tal cual si no hay match
  return jiraStatus;
};

/**
 * Mapea una prioridad de Jira a nuestro formato
 * @param {string} jiraPriority - Prioridad de Jira (ej: "Highest", "High", "Medium", "Low", "Lowest")
 * @returns {string} Prioridad frontend (ej: "high", "medium", "low")
 */
export const mapJiraPriorityToFrontend = (jiraPriority) => {
  if (!jiraPriority) return 'medium';

  const priorityLower = jiraPriority.toLowerCase();

  if (priorityLower.includes('highest') || priorityLower.includes('critical')) {
    return 'high';
  }

  if (priorityLower.includes('high')) {
    return 'high';
  }

  if (priorityLower.includes('low') || priorityLower.includes('lowest')) {
    return 'low';
  }

  return 'medium'; // Default
};

/**
 * Mapea un status del frontend a Jira
 * @param {string} frontendStatus - Status del kanban (ej: "Pending", "In Progress", "Completed")
 * @param {Array} jiraStatuses - Lista de statuses disponibles en el proyecto de Jira
 * @returns {string} ID del status de Jira
 */
export const mapFrontendStatusToJira = (frontendStatus, jiraStatuses = []) => {
  if (!frontendStatus || !jiraStatuses.length) return null;

  const statusLower = frontendStatus.toLowerCase();

  // Buscar match por nombre
  let targetStatus = null;

  if (statusLower === 'pending' || statusLower === 'to do') {
    targetStatus = jiraStatuses.find(s =>
      s.name.toLowerCase().includes('to do') ||
      s.name.toLowerCase().includes('open') ||
      s.name.toLowerCase().includes('backlog')
    );
  } else if (statusLower === 'in progress') {
    targetStatus = jiraStatuses.find(s =>
      s.name.toLowerCase().includes('in progress') ||
      s.name.toLowerCase().includes('in review') ||
      s.name.toLowerCase().includes('in development')
    );
  } else if (statusLower === 'completed' || statusLower === 'done') {
    targetStatus = jiraStatuses.find(s =>
      s.name.toLowerCase().includes('done') ||
      s.name.toLowerCase().includes('closed') ||
      s.name.toLowerCase().includes('resolved') ||
      s.name.toLowerCase().includes('completed')
    );
  }

  return targetStatus ? targetStatus.id : jiraStatuses[0]?.id || null;
};

/**
 * Obtiene el color para un status basado en su nombre
 * @param {string} statusName - Nombre del status
 * @returns {string} Clase de Tailwind para el color
 */
export const getStatusColor = (statusName) => {
  if (!statusName) return 'bg-gray-100 text-gray-700';

  const statusLower = statusName.toLowerCase();

  if (statusLower.includes('done') || statusLower.includes('completed') || statusLower.includes('closed') || statusLower.includes('resolved')) {
    return 'bg-emerald-100 text-emerald-700';
  }

  if (statusLower.includes('in progress') || statusLower.includes('in review') || statusLower.includes('in development')) {
    return 'bg-blue-100 text-blue-700';
  }

  if (statusLower.includes('to do') || statusLower.includes('open') || statusLower.includes('backlog') || statusLower.includes('pending')) {
    return 'bg-yellow-100 text-yellow-700';
  }

  return 'bg-gray-100 text-gray-700';
};

/**
 * Obtiene las iniciales de un nombre
 * @param {string} name - Nombre completo
 * @returns {string} Iniciales (máximo 2 caracteres)
 */
export const getInitials = (name) => {
  if (!name) return '?';

  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Construye columnas dinámicas basadas en los statuses del proyecto de Jira
 * @param {Array} jiraStatuses - Lista de statuses del proyecto
 * @returns {Array} Columnas para el kanban
 */
export const buildKanbanColumnsFromJiraStatuses = (jiraStatuses = []) => {
  if (!jiraStatuses.length) {
    // Columnas por defecto si no hay statuses de Jira
    return [
      { id: 'pending', name: 'Pending', color: getStatusColor('pending') },
      { id: 'in_progress', name: 'In Progress', color: getStatusColor('in progress') },
      { id: 'completed', name: 'Completed', color: getStatusColor('completed') },
    ];
  }

  return jiraStatuses.map(status => ({
    id: status.id,
    name: status.name,
    jiraStatusId: status.id,
    color: getStatusColor(status.name),
    frontendStatus: mapJiraStatusToFrontend(status.name),
  }));
};

/**
 * Agrupa issues de Jira por status para el kanban
 * @param {Array} issues - Lista de issues de Jira (ya mapeados)
 * @param {Array} columns - Columnas del kanban
 * @returns {Object} Issues agrupados por columna
 */
export const groupIssuesByStatus = (issues = [], columns = []) => {
  const grouped = {};

  // Inicializar con arrays vacíos
  columns.forEach(col => {
    grouped[col.frontendStatus || col.name] = [];
  });

  // Agrupar issues
  issues.forEach(issue => {
    const status = issue.status;
    if (grouped[status]) {
      grouped[status].push(issue);
    }
  });

  return grouped;
};

/**
 * Valida si un proyecto de Jira está configurado correctamente
 * @param {Object} project - Proyecto de Jira
 * @returns {boolean} True si está válido
 */
export const isValidJiraProject = (project) => {
  return project && project.key && project.name;
};

/**
 * Formatea un issue key para display (ej: "KAN-4")
 * @param {string} key - Key del issue
 * @returns {string} Key formateado
 */
export const formatIssueKey = (key) => {
  return key || '';
};

/**
 * Construye una URL de Jira para un issue
 * @param {string} cloudId - ID de la instancia de Jira
 * @param {string} issueKey - Key del issue (ej: "KAN-4")
 * @returns {string} URL completa
 */
export const buildJiraIssueUrl = (cloudId, issueKey) => {
  if (!cloudId || !issueKey) return null;
  return `https://your-domain.atlassian.net/browse/${issueKey}`;
};

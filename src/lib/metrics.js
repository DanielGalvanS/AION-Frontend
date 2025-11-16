// Lista blanca de métricas disponibles para filtrar
export const ALLOWED_METRICS = [
    "Attepts_Number_Batch",
    "Attepts_Number_COMPLETE",
    "Attepts_Number_EOP",
    "Batch File Size",
    "Batch_file_in_Check2_FTP_failed_connect",
    "Batch_file_in_Check3_FTP_426",
    "Batch_file_in_Check4_FTP_451",
    "Batch_file_in_Check5_FTP_452",
    "Batch_file_in_Check6_FTP_552",
    "Batch_file_in_Check7_FTP_TCP_IP",
    "Batch_File_Size",
    "COMPLETE_file_in_Check2_FTP_failed_connect",
    "COMPLETE_file_in_Check3_FTP_426",
    "COMPLETE_file_in_Check4_FTP_451",
    "COMPLETE_file_in_Check5_FTP_452",
    "COMPLETE_file_in_Check6_FTP_552",
    "COMPLETE_file_in_Check7_FTP_TCP_IP",
    "COMPLETE_File_Size",
    "EOP_file_in_Check2_FTP_failed_connect",
    "EOP_file_in_Check3_FTP_426",
    "EOP_file_in_Check4_FTP_451",
    "EOP_file_in_Check5_FTP_452",
    "EOP_file_in_Check6_FTP_552",
    "EOP_file_in_Check7_FTP_TCP_IP",
    "EOP_File_Size",
    "File size batch",
    "FILES_NOT_FOUND",
    "Finished_moving_Batch_files_to_history",
    "Finished_moving_COMPLETE_files_to_history",
    "Finished_moving_EOP_files_to_history",
    "FTP_BATCH_File_Size",
    "FTP_Batch_Time",
    "FTP_CMPLT_Time",
    "FTP_COMPLETE_File_Size",
    "FTP_EOP_File_Size",
    "FTP_EOP_Time",
    "Merge_Batch_File",
    "Merge_Batch_Time",
    "Merge_CMPLT_Time",
    "Merge_COMPLETE_File",
    "Merge_EOP_File",
    "Merge_EOP_Time",
    "PROCESS_COMPLETE",
    "PROCESS_Time",
    "Prueba",
]

// Grupos de métricas por nivel
export const CRITICAL_METRICS = [
    "Batch_file_in_Check2_FTP_failed_connect",
    "Batch_file_in_Check3_FTP_426",
    "Batch_file_in_Check4_FTP_451",
    "Batch_file_in_Check5_FTP_452",
    "Batch_file_in_Check6_FTP_552",
    "Batch_file_in_Check7_FTP_TCP_IP",
    "COMPLETE_file_in_Check2_FTP_failed_connect",
    "COMPLETE_file_in_Check3_FTP_426",
    "COMPLETE_file_in_Check4_FTP_451",
    "COMPLETE_file_in_Check5_FTP_452",
    "COMPLETE_file_in_Check6_FTP_552",
    "COMPLETE_file_in_Check7_FTP_TCP_IP",
    "EOP_file_in_Check2_FTP_failed_connect",
    "EOP_file_in_Check3_FTP_426",
    "EOP_file_in_Check4_FTP_451",
    "EOP_file_in_Check5_FTP_452",
    "EOP_file_in_Check6_FTP_552",
    "EOP_file_in_Check7_FTP_TCP_IP",
    "FILES_NOT_FOUND",
]

export const IMPORTANT_METRICS = [
    "FTP_Batch_Time",
    "FTP_CMPLT_Time",
    "FTP_EOP_Time",
    "Merge_Batch_Time",
    "Merge_CMPLT_Time",
    "Merge_EOP_Time",
    "PROCESS_Time",
]

export const MEDIUM_METRICS = [
    "Attepts_Number_Batch",
    "Attepts_Number_COMPLETE",
    "Attepts_Number_EOP",
    "Batch File Size",
    "Batch_File_Size",
    "COMPLETE_File_Size",
    "EOP_File_Size",
    "FTP_BATCH_File_Size",
    "FTP_COMPLETE_File_Size",
    "FTP_EOP_File_Size",
    "File size batch",
]

export const OPERATIVE_METRICS = [
    "Finished_moving_Batch_files_to_history",
    "Finished_moving_COMPLETE_files_to_history",
    "Finished_moving_EOP_files_to_history",
    "Merge_Batch_File",
    "Merge_COMPLETE_File",
    "Merge_EOP_File",
    "PROCESS_COMPLETE",
    "Prueba",
]

export function getMetricGroup(metricName) {
    if (!metricName) return null
    if (CRITICAL_METRICS.includes(metricName)) return "critica"
    if (IMPORTANT_METRICS.includes(metricName)) return "importante"
    if (MEDIUM_METRICS.includes(metricName)) return "media"
    if (OPERATIVE_METRICS.includes(metricName)) return "operativa"
    return null
}

// Mejora visual de nombres de métricas
export function prettyMetricName(name) {
    if (!name) return ''
    // Reemplazar underscores por espacios y normalizar mayúsculas
    const replaced = String(name).replace(/_/g, ' ')
    // Manejar siglas conocidas para mantener mayúsculas
    const preserve = new Set(['FTP', 'CMPLT', 'EOP'])
    return replaced
        .split(/\s+/)
        .map(w => preserve.has(w.toUpperCase()) ? w.toUpperCase() : (w.length <= 3 ? w.toUpperCase() : (w[0].toUpperCase() + w.slice(1).toLowerCase())))
        .join(' ')
}

// Mapeos de grupos → métricas y etiquetas
export const METRIC_GROUPS = {
    CRITICAL: { key: 'CRITICAL', label: 'Críticas', metrics: CRITICAL_METRICS },
    IMPORTANT: { key: 'IMPORTANT', label: 'Importantes', metrics: IMPORTANT_METRICS },
    MEDIUM: { key: 'MEDIUM', label: 'Medias', metrics: MEDIUM_METRICS },
    OPERATIVE: { key: 'OPERATIVE', label: 'Operativas', metrics: OPERATIVE_METRICS },
}

export const METRIC_GROUP_LABELS = {
    critica: "Crítica",
    importante: "Importante",
    media: "Media",
    operativa: "Operativa",
  };
  

export function getMetricsForGroup(groupKey) {
    return METRIC_GROUPS[groupKey]?.metrics ?? []
}

// Estilos visuales para Badges según el grupo
export const getGroupBadgeClasses = (group) => {
    switch (group) {
      case "critica":
        return "bg-red-500/15 text-red-200 border border-red-500/40";
      case "importante":
        return "bg-orange-500/15 text-orange-200 border border-orange-500/40";
      case "media":
        return "bg-amber-400/15 text-amber-100 border border-amber-400/30";
      case "operativa":
        return "bg-green-500/15 text-green-200 border border-green-500/40";
      default:
        return "bg-gray-500/15 text-gray-200 border border-gray-500/40";
    }
  };
  
  export const getGroupDotClasses = (group) => {
    switch (group) {
      case "critica":
        return "bg-red-400";
      case "importante":
        return "bg-orange-400";
      case "media":
        return "bg-amber-300";
      case "operativa":
        return "bg-green-400";
      default:
        return "bg-gray-400";
    }
  };
  
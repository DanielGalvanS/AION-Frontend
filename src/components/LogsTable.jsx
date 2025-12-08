import { React, useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "@/lib/apiClient";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/datepicker";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MoreVertical,
  X,
  Activity
} from "lucide-react";
import { ALLOWED_METRICS, getMetricGroup, prettyMetricName } from "@/lib/metrics";
import { useNotifications } from "@/lib/notifications-context";
import { notificationsService } from "@/services/notificationsService";
import { tasksService } from "@/services/tasksService";
import { jiraService } from "@/services/jiraService";
import { createTaskFromCriticalLog, checkIfTaskExistsForLog } from "@/lib/LogToTaskHelper";


const monthMapEs = {
  "Ene": 0, "Feb": 1, "Mar": 2, "Abr": 3, "May": 4, "Jun": 5,
  "Jul": 6, "Ago": 7, "Sep": 8, "Oct": 9, "Nov": 10, "Dic": 11,
};

const formatFromISO = (dateLike) => {
  if (!dateLike) return undefined;
  const d = new Date(dateLike);
  if (isNaN(d.getTime())) return undefined;
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
};

const formatToISO = (dateLike) => {
  if (!dateLike) return undefined;
  const d = new Date(dateLike);
  if (isNaN(d.getTime())) return undefined;
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
};

const formatApiDateToDisplay = (dateStr) => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const mon = Object.keys(monthMapEs).find((k) => monthMapEs[k] === d.getMonth()) || "";
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${day} ${mon}, ${year} - ${hh}:${mm}:${ss}`;
};

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 50;
const DEFAULT_SORT = "timestamp";
const DEFAULT_ORDER = "desc";

// Keys para localStorage
const TIMER_STORAGE_KEY = "logs_critical_timer_state";
const LOGS_STORAGE_KEY = "logs_critical_pending";

export const LogsTable = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [serverName, setServerName] = useState("all");
  const [metricFilter, setMetricFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [anomalyFilter, setAnomalyFilter] = useState("all");
  const [logs, setLogs] = useState([]);
  const [metricGroupFilter, setMetricGroupFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState(null);
  const [selectedRange, setSelectedRange] = useState({ start: null, end: null });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [totalCount, setTotalCount] = useState(0);
  const [sortField, setSortField] = useState("timestamp");
  const [sortOrder, setSortOrder] = useState("desc");
  const [searchParams, setSearchParams] = useSearchParams();
  const [manualRefresh, setManualRefresh] = useState(0);
  const { user: appUser } = useAuth();

  // Estado para logs normales (siempre visibles)
  const [normalLogs, setNormalLogs] = useState([]);
  
  // Cola de logs críticos que el timer irá mostrando
  const [pendingCriticalLogs, setPendingCriticalLogs] = useState([]);
  const [visibleCriticalLogs, setVisibleCriticalLogs] = useState([]);
  const [lastCriticalShown, setLastCriticalShown] = useState(null);

  // ⭐ NUEVO: Estado para Jira
  const [isJiraConnected, setIsJiraConnected] = useState(false);
  const [jiraProjects, setJiraProjects] = useState([]);
  const [selectedProjectKey, setSelectedProjectKey] = useState(null);

  const { createNotification } = useNotifications();

  // Flag para controlar si ya se inicializó desde la URL
  const isInitializing = useRef(true);
  const timerRef = useRef(null);
  const hasLoadedInitialData = useRef(false);

  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.trim().split(/\s+/);
    const initials = parts.map((p) => p[0]).join("").slice(0, 2).toUpperCase();
    return initials;
  };

  const getGroupBadgeClasses = (group) => {
    switch (group) {
      case "critica":
        return "bg-red-100 text-red-700 border-red-200";
      case "importante":
        return "bg-orange-100 text-orange-700 border-orange-200";
      case "media":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "operativa":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const totalPages = Math.max(1, Math.ceil((totalCount || 0) / pageSize));

  // ⭐ NUEVO: Verificar conexión de Jira al montar
  useEffect(() => {
    const checkJiraConnection = async () => {
      try {
        console.log('🔍 Verificando conexión de Jira...');
        await jiraService.testConnection();
        setIsJiraConnected(true);
        console.log('✅ Jira conectado');
        
        // Obtener proyectos
        console.log('📦 Obteniendo proyectos de Jira...');
        const response = await jiraService.getProjects();
        const projects = response.projects || [];
        console.log('📋 Proyectos obtenidos:', projects);
        setJiraProjects(projects);
        
        // Auto-seleccionar el primer proyecto si existe
        if (projects.length > 0) {
          setSelectedProjectKey(projects[0].key);
          console.log('🎯 Proyecto auto-seleccionado:', projects[0].key);
        }
      } catch (error) {
        console.log('❌ Jira no conectado:', error.message);
        setIsJiraConnected(false);
      }
    };
    
    checkJiraConnection();
  }, []);

  // Restaurar el estado del timer desde localStorage al montar
  useEffect(() => {
    try {
      const savedTimer = localStorage.getItem(TIMER_STORAGE_KEY);
      const savedLogs = localStorage.getItem(LOGS_STORAGE_KEY);
      
      if (savedTimer && savedLogs) {
        const timerState = JSON.parse(savedTimer);
        const logsState = JSON.parse(savedLogs);
        
        // Restaurar logs pendientes y visibles
        setPendingCriticalLogs(logsState.pending || []);
        setVisibleCriticalLogs(logsState.visible || []);
        setLastCriticalShown(logsState.lastShown || null);
        
        // Marcar que ya teníamos datos guardados
        if (logsState.visible?.length > 0 || logsState.pending?.length > 0) {
          hasLoadedInitialData.current = true;
        }
        
        console.log("✅ Estado del timer restaurado desde localStorage");
        console.log("Logs críticos visibles:", logsState.visible?.length || 0);
        console.log("Logs críticos pendientes:", logsState.pending?.length || 0);
      }
    } catch (err) {
      console.error("Error restaurando estado del timer:", err);
    }
  }, []);

  // Guardar el estado del timer en localStorage cada vez que cambie
  useEffect(() => {
    if (isInitializing.current) return;
    
    try {
      const timerState = {
        timestamp: Date.now()
      };
      
      const logsState = {
        pending: pendingCriticalLogs,
        visible: visibleCriticalLogs,
        lastShown: lastCriticalShown
      };
      
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timerState));
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logsState));
    } catch (err) {
      console.error("Error guardando estado del timer:", err);
    }
  }, [pendingCriticalLogs, visibleCriticalLogs, lastCriticalShown]);

  // Cargar filtros iniciales desde la URL (SOLO UNA VEZ)
  useEffect(() => {
    const qp = Object.fromEntries(searchParams.entries());
    setSearch(qp.q || "");
    setServerName(qp.server_name || "all");
    setMetricFilter(qp.metric_name || "all");
    setStatusFilter(qp.status || "all");
    setAnomalyFilter(qp.anomaly || "all");
    setMetricGroupFilter(qp.metric_group || "all");
    setCurrentPage(qp.page ? Math.max(1, parseInt(qp.page, 10) || 1) : 1);
    const limitParam = parseInt(qp.limit || "", 10);
    const allowedLimits = [25, 50, 100];
    setPageSize(allowedLimits.includes(limitParam) ? limitParam : 50);
    const allowedSortFields = new Set([
      "created_date", "created_at", "timestamp", "date", "value", "importance", "status", "anomaly", "event_type", "metric_name"
    ]);
    const sf = qp.sort && allowedSortFields.has(qp.sort) ? qp.sort : "timestamp";
    const so = qp.order && String(qp.order).toLowerCase() === "asc" ? "asc" : "desc";
    setSortField(sf);
    setSortOrder(so);
    const fromStr = qp.from || null;
    const toStr = qp.to || null;
    const fromDate = fromStr ? new Date(fromStr) : null;
    const toDate = toStr ? new Date(toStr) : null;
    const validFrom = fromDate && !isNaN(fromDate.getTime()) ? fromDate : null;
    const validTo = toDate && !isNaN(toDate.getTime()) ? toDate : null;
    if (fromStr || toStr) setSelectedRange({ start: validFrom, end: validTo });
    
    // Marcar que ya terminó la inicialización
    isInitializing.current = false;
  }, []);

  // Persistir filtros en la URL (sin disparar cargas)
  useEffect(() => {
    if (isInitializing.current) return;

    const params = {};
    if (search && search.trim()) params.q = search.trim();
    if (serverName && serverName !== "all") params.server_name = serverName;
    if (metricFilter && metricFilter !== "all") params.metric_name = metricFilter;
    if (statusFilter && statusFilter !== "all") params.status = statusFilter;
    if (anomalyFilter === "true" || anomalyFilter === "false") params.anomaly = anomalyFilter;
    if (metricGroupFilter && metricGroupFilter !== "all") params.metric_group = metricGroupFilter;
    const from = formatFromISO(selectedRange?.start);
    const to = formatToISO(selectedRange?.end);
    if (from) params.from = from;
    if (to) params.to = to;
    if (currentPage !== DEFAULT_PAGE) params.page = String(currentPage);
    if (pageSize !== DEFAULT_LIMIT) params.limit = String(pageSize);
    if (sortField !== DEFAULT_SORT) params.sort = sortField;
    if (sortOrder !== DEFAULT_ORDER) params.order = sortOrder;
    setSearchParams(params, { replace: true });
  }, [
    search,
    serverName,
    metricFilter,
    statusFilter,
    anomalyFilter,
    metricGroupFilter,
    selectedRange?.start,
    selectedRange?.end,
    currentPage,
    pageSize,
    sortField,
    sortOrder,
    setSearchParams
  ]);

  // Cargar logs desde el backend
  useEffect(() => {
    if (isInitializing.current) return;

    const controller = new AbortController();

    const fetchLogs = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page: currentPage,
          limit: pageSize,
          sort: sortField,
          order: sortOrder,
        };
        if (search && search.trim()) params.q = search.trim();
        if (serverName && serverName !== "all") params.server_name = serverName;
        if (metricFilter && metricFilter !== "all") params.metric_name = metricFilter;
        if (statusFilter && statusFilter !== "all") params.status = statusFilter;
        if (anomalyFilter === "true" || anomalyFilter === "false") params.anomaly = anomalyFilter;
        const from = formatFromISO(selectedRange?.start);
        const to = formatToISO(selectedRange?.end);
        if (from) params.from = from;
        if (to) params.to = to;

        const response = await api.get("/api/logs", {
          params,
          signal: controller.signal,
        });

        const raw = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.data)
            ? response.data.data
            : [];

        const startBoundary = selectedRange?.start ? new Date(selectedRange.start) : null;
        const endBoundary = selectedRange?.end ? new Date(selectedRange.end) : null;
        if (startBoundary) startBoundary.setHours(0, 0, 0, 0);
        if (endBoundary) endBoundary.setHours(23, 59, 59, 999);

        const dateFiltered = (startBoundary || endBoundary)
          ? raw.filter((item) => {
              const primary = item.timestamp || item.created_date || item.created_at || item.date || item.time;
              const d = primary ? new Date(primary) : null;
              if (!d || isNaN(d.getTime())) return false;
              if (startBoundary && d < startBoundary) return false;
              if (endBoundary && d > endBoundary) return false;
              return true;
            })
          : raw;

        const mapped = dateFiltered.map((item) => {
          const metric = item.metric_name || item.metric || "";
          const group = getMetricGroup(metric);
          let nivel = null;
          if (group === "critica") nivel = "Crítica";
          else if (group === "importante") nivel = "Importante";
          else if (group === "media") nivel = "Media";
          else if (group === "operativa") nivel = "Operativa";

          return {
            id: item.id ?? item.uuid ?? item._id ?? "",
            registro: item.description || item.event_type || "",
            metric_name: metric,
            fecha: formatApiDateToDisplay(
              item.timestamp || item.created_date || item.created_at || item.date || item.time
            ),
            urgencia: nivel || (typeof item.anomaly !== "undefined"
              ? (item.anomaly ? "Alta" : "Baja")
              : (String(item.status ?? "").toString() || "")),
            _group: group,
            encargado: null,
          };
        });

        // Separar logs críticos y normales
        const criticalLogs = mapped.filter((l) => l._group === "critica");
        const normalLogsFiltered = mapped.filter((l) => l._group !== "critica");

        // Aplicar filtro de prioridad SOLO a los logs normales
        const finalNormalLogs =
          metricGroupFilter === "all"
            ? normalLogsFiltered
            : normalLogsFiltered.filter((m) => m._group === metricGroupFilter);

        // Guardar logs normales (siempre visibles)
        setNormalLogs(finalNormalLogs);

        // SOLO reiniciar el timer si:
        // 1. Es un refresh manual (botón presionado)
        // 2. O es la primera carga REAL (no hay datos en localStorage)
        const isRefreshAction = manualRefresh > 0;
        const isFirstLoad = !hasLoadedInitialData.current;

        if (isRefreshAction) {
          console.log("🔄 Refresh manual detectado - REINICIANDO timer");
          
          // Mostrar el primer crítico inmediatamente
          const immediateCritical = criticalLogs.length > 0 ? criticalLogs[0] : null;
          const remainingCritical = immediateCritical ? criticalLogs.slice(1) : [];

          if (immediateCritical) {
            console.log(">>> Mostrando log crítico inmediato:", immediateCritical.id);
            
            // ⭐ CREAR TAREA AUTOMÁTICAMENTE CON JIRA CONTEXT
            try {
              const jiraContext = {
                connected: isJiraConnected,
                projectKey: selectedProjectKey || (jiraProjects.length > 0 ? jiraProjects[0].key : null)
              };
              console.log('🔧 Contexto de Jira:', jiraContext);
              
              const taskExists = await checkIfTaskExistsForLog(immediateCritical.id, tasksService, jiraContext);
              
              if (!taskExists) {
                const createdTask = await createTaskFromCriticalLog(
                  immediateCritical,
                  tasksService,
                  appUser,
                  jiraContext
                );
                console.log('🤖 Tarea auto-generada creada:', createdTask.id, 'desde log:', immediateCritical.id);
              } else {
                console.log('⏭️ Ya existe tarea para log:', immediateCritical.id);
              }
            } catch (err) {
              console.error('❌ Error creando tarea automática:', err);
            }
            
            // Crear notificación
            if (appUser) {
              try {
                await createNotification({
                  title: "Nueva anomalía detectada",
                  description: immediateCritical.registro,
                  type: "system",
                  related_entity_type: "log",
                  related_entity_id: immediateCritical.id,
                });
              } catch (err) {
                console.error("🔥 Error enviando notificación crítica:", err);
              }
            }
          }

          // REINICIAR el timer
          setVisibleCriticalLogs(immediateCritical ? [immediateCritical] : []);
          setPendingCriticalLogs(remainingCritical);
          setLastCriticalShown(immediateCritical ? immediateCritical.id : null);

          // Limpiar el timer anterior
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
        } else if (isFirstLoad) {
          // Primera carga REAL sin datos guardados
          console.log("🆕 Primera carga real - Iniciando timer");
          
          const immediateCritical = criticalLogs.length > 0 ? criticalLogs[0] : null;
          const remainingCritical = immediateCritical ? criticalLogs.slice(1) : [];

          if (immediateCritical) {
            console.log(">>> Mostrando log crítico inicial:", immediateCritical.id);
            
            // ⭐ CREAR TAREA AUTOMÁTICAMENTE CON JIRA CONTEXT
            try {
              const jiraContext = {
                connected: isJiraConnected,
                projectKey: selectedProjectKey || (jiraProjects.length > 0 ? jiraProjects[0].key : null)
              };
              console.log('🔧 Contexto de Jira:', jiraContext);
              
              const taskExists = await checkIfTaskExistsForLog(immediateCritical.id, tasksService, jiraContext);
              
              if (!taskExists) {
                const createdTask = await createTaskFromCriticalLog(
                  immediateCritical,
                  tasksService,
                  appUser,
                  jiraContext
                );
                console.log('🤖 Tarea auto-generada creada:', createdTask.id, 'desde log:', immediateCritical.id);
              } else {
                console.log('⏭️ Ya existe tarea para log:', immediateCritical.id);
              }
            } catch (err) {
              console.error('❌ Error creando tarea automática:', err);
            }
            
            if (appUser) {
              try {
                await notificationsService.create({
                  title: "Nueva anomalía detectada",
                  description: immediateCritical.registro,
                  type: "system",
                  related_entity_type: "log",
                  related_entity_id: immediateCritical.id,
                });
                console.log("✅ Notificación creada exitosamente");
              } catch (err) {
                console.error("🔥 Error enviando notificación crítica:", err);
              }
            }
          }

          setVisibleCriticalLogs(immediateCritical ? [immediateCritical] : []);
          setPendingCriticalLogs(remainingCritical);
          setLastCriticalShown(immediateCritical ? immediateCritical.id : null);

          hasLoadedInitialData.current = true;
        } else {
          // Recarga de página o cambio de pantalla - NO reiniciar timer
          console.log("🔄 Recarga de página - Manteniendo timer existente");
          // Los logs críticos ya están cargados desde localStorage
          // No hacemos nada aquí
        }
        
        // Marcar que ya hemos cargado datos al menos una vez
        hasLoadedInitialData.current = true;

        // Total de registros
        const headerTotal = Number(response.headers?.["x-total-count"]) || 0;
        const bodyTotal = Number(response.data?.total ?? response.data?.meta?.total ?? 0);
        const computedTotal = headerTotal || bodyTotal || mapped.length;
        setTotalCount(computedTotal);

      } catch (err) {
        if (err?.name === "CanceledError") return;
        console.error(err);
        setError("No se pudieron cargar los logs");
        setNormalLogs([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
    return () => controller.abort();
  }, [
    currentPage,
    pageSize,
    search,
    serverName,
    metricFilter,
    statusFilter,
    anomalyFilter,
    metricGroupFilter,
    selectedRange?.start,
    selectedRange?.end,
    sortField,
    sortOrder,
    manualRefresh,
    isJiraConnected,
    jiraProjects,
    selectedProjectKey
  ]);

  // Combinar logs críticos visibles + logs normales para mostrar en la tabla
  useEffect(() => {
    // Los logs críticos visibles van al inicio
    const combined = [...visibleCriticalLogs, ...normalLogs];
    setLogs(combined);
  }, [visibleCriticalLogs, normalLogs]);

  // Timer que agrega un log crítico cada 24 horas
  useEffect(() => {
    if (pendingCriticalLogs.length === 0) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    console.log(`⏰ Timer iniciado. Logs críticos pendientes: ${pendingCriticalLogs.length}`);

    timerRef.current = setInterval(async () => {
      console.log("⏰ Timer ejecutándose - 24 horas transcurridas");
      
      setPendingCriticalLogs((prevPending) => {
        if (prevPending.length === 0) return prevPending;

        const [nextLog, ...rest] = prevPending;

        console.log(`📋 Mostrando log crítico: ${nextLog.id}`);
        console.log(`📋 Logs pendientes restantes: ${rest.length}`);

        // Agregar el log a los visibles
        setVisibleCriticalLogs((prev) => {
          const exists = prev.some((l) => l.id === nextLog.id);
          if (exists) return prev;
          return [...prev, nextLog];
        });

        console.log(">>> Enviando notificación crítica (timer)…", nextLog);

        // ⭐ CREAR TAREA AUTOMÁTICAMENTE DESDE TIMER CON JIRA CONTEXT
        (async () => {
          try {
            const jiraContext = {
              connected: isJiraConnected,
              projectKey: selectedProjectKey || (jiraProjects.length > 0 ? jiraProjects[0].key : null)
            };
            
            const taskExists = await checkIfTaskExistsForLog(nextLog.id, tasksService, jiraContext);
            
            if (!taskExists) {
              const createdTask = await createTaskFromCriticalLog(
                nextLog,
                tasksService,
                appUser,
                jiraContext
              );
              console.log('🤖 Tarea auto-generada creada desde timer:', createdTask.id, 'desde log:', nextLog.id);
            } else {
              console.log('⏭️ Ya existe tarea para log (timer):', nextLog.id);
            }
          } catch (err) {
            console.error('❌ Error creando tarea automática desde timer:', err);
          }
        })();

        // Crear notificación
        if (appUser) {
          createNotification({
            title: "Nueva anomalía detectada",
            description: nextLog.registro,
            type: "system",
            related_entity_type: "log",
            related_entity_id: nextLog.id,
          }).catch(err => {
            console.error("🔥 Error enviando notificación desde timer:", err);
          });
        }

        setLastCriticalShown(nextLog.id);

        return rest;
      });
    }, 24 * 60 * 60 * 1000); // 24 horas

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [pendingCriticalLogs.length, appUser, isJiraConnected, jiraProjects, selectedProjectKey]);

  const handleSort = (field) => {
    setCurrentPage(1);
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const renderSortLabel = (label, field) => {
    const active = sortField === field;
    return (
      <button
        type="button"
        className="flex items-center gap-1 text-left hover:text-gray-900 transition-colors cursor-pointer select-none"
        onClick={() => handleSort(field)}
      >
        <span>{label}</span>
        {active && (
          sortOrder === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
        )}
      </button>
    );
  };

  const hasActiveFilters = search || serverName !== "all" || metricFilter !== "all" ||
    statusFilter !== "all" || anomalyFilter !== "all" || metricGroupFilter !== "all" ||
    selectedRange?.start || selectedRange?.end;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white sticky top-0 z-10">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                <h1 className="text-lg font-semibold">Actividad de registros</h1>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar en logs..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm w-64"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6">
        {/* Tarjeta de filtros */}
        <Card className="border-gray-200 mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Filtros
                </CardTitle>
                <CardDescription className="mt-1">
                  {totalCount} registros totales
                  {hasActiveFilters && " • Filtros activos"}
                  {pendingCriticalLogs.length > 0 && (
                    <span className="ml-2 text-red-600 font-medium">
                      • {pendingCriticalLogs.length} logs críticos pendientes
                    </span>
                  )}
                  {visibleCriticalLogs.length > 0 && (
                    <span className="ml-2 text-green-600 font-medium">
                      • {visibleCriticalLogs.length} críticos visibles
                    </span>
                  )}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchParams({}, { replace: true });
                      setSearch("");
                      setServerName("all");
                      setMetricFilter("all");
                      setStatusFilter("all");
                      setAnomalyFilter("all");
                      setMetricGroupFilter("all");
                      setSelectedRange({ start: null, end: null });
                      setCurrentPage(DEFAULT_PAGE);
                      setPageSize(DEFAULT_LIMIT);
                      setSortField(DEFAULT_SORT);
                      setSortOrder(DEFAULT_ORDER);
                    }}
                  >
                    <X className="w-4 h-4 mr-1" />
                    Limpiar filtros
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setManualRefresh((prev) => prev + 1)}
                  className="flex items-center gap-1"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refrescar
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {/* Rango de fechas */}
              <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                <label className="text-xs font-medium text-gray-600">Rango de fechas</label>
                <DatePicker
                  range
                  value={selectedRange}
                  onChange={(r) => { setSelectedRange(r); setCurrentPage(1); }}
                />
              </div>

              {/* Prioridad */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Prioridades</label>
                <Select value={metricGroupFilter} onValueChange={(v) => { setMetricGroupFilter(v); setCurrentPage(1); }}>
                  <SelectTrigger className="h-9 border-gray-200">
                    <SelectValue placeholder="Todas las prioridades" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las prioridades</SelectItem>
                    <SelectItem value="critica">Críticas</SelectItem>
                    <SelectItem value="importante">Importantes</SelectItem>
                    <SelectItem value="media">Medias</SelectItem>
                    <SelectItem value="operativa">Operativas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Métrica */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Métricas</label>
                <Select value={metricFilter} onValueChange={(v) => { setMetricFilter(v); setCurrentPage(1); }}>
                  <SelectTrigger className="h-9 border-gray-200">
                    <SelectValue placeholder="Todas las métricas" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    <SelectItem value="all">Todas las métricas</SelectItem>
                    {ALLOWED_METRICS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {prettyMetricName(m)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Anomalía */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Anomalía</label>
                <Select value={anomalyFilter} onValueChange={(v) => { setAnomalyFilter(v); setCurrentPage(1); }}>
                  <SelectTrigger className="h-9 border-gray-200">
                    <SelectValue placeholder="Todas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="true">Sí</SelectItem>
                    <SelectItem value="false">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Estado */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Estado</label>
                <Input
                  placeholder="Filtrar por estado..."
                  value={statusFilter === "all" ? "" : statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value ? e.target.value : "all");
                    setCurrentPage(1);
                  }}
                  className="h-9 border-gray-200"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabla */}
        <Card className="border-gray-200">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-200 hover:bg-transparent">
                <TableHead className="text-xs font-medium">{renderSortLabel("Métricas", "metric_name")}</TableHead>
                <TableHead className="text-xs font-medium">Descripción</TableHead>
                <TableHead className="text-xs font-medium">{renderSortLabel("Fecha", "timestamp")}</TableHead>
                <TableHead className="text-xs font-medium">Prioridad</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && Array.from({ length: Math.min(pageSize, 10) }).map((_, i) => (
                <TableRow key={`skeleton-${i}`} className="hover:bg-transparent">
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-full max-w-md" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-32 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))}

              {!loading && logs.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={6} className="py-16">
                    <div className="flex flex-col items-center justify-center gap-2 text-center">
                      <Search className="w-12 h-12 text-gray-300" />
                      <p className="text-sm text-gray-500">No se encontraron registros</p>
                      <p className="text-xs text-gray-400">Prueba ajustando los filtros</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}

              {!loading && logs.map((log) => (
                <TableRow
                  key={log.id}
                  className="border-gray-100 hover:bg-gray-50/50 cursor-pointer transition-colors"
                  onClick={() => {
                    if (editingId !== log.id) {
                      navigate(`/logs-activity/${log.id}`, { state: { log } });
                    }
                  }}
                >
                  <TableCell className="font-medium text-sm">
                    {prettyMetricName(log.metric_name) || "—"}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600 max-w-md truncate">
                    {log.registro}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500 font-mono text-xs">
                    {log.fecha}
                  </TableCell>
                  <TableCell>
                    {log._group ? (
                      <Badge className={`${getGroupBadgeClasses(log._group)} border font-medium text-xs`}>
                        {log._group === "critica"
                          ? "Crítica"
                          : log._group === "importante"
                          ? "Importante"
                          : log._group === "media"
                          ? "Media"
                          : "Operativa"}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs">{log.urgencia || "—"}</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Paginación */}
          {!loading && logs.length > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Filas por página:</span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(v) => {
                    setPageSize(parseInt(v, 10));
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-[80px] h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage <= 1}
                  className="h-8 w-8 p-0"
                >
                  «
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="h-8 w-8 p-0"
                >
                  ‹
                </Button>
                <span className="mx-2 text-sm text-gray-600">
                  Página {currentPage} de {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  className="h-8 w-8 p-0"
                >
                  ›
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage >= totalPages}
                  className="h-8 w-8 p-0"
                >
                  »
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default LogsTable;
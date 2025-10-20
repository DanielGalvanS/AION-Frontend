import { React, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "@/lib/apiClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Los datos ahora se obtienen desde el endpoint /api/logs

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

// Lista blanca de métricas disponibles para filtrar
const ALLOWED_METRICS = [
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
];

// Grupos de métricas por nivel
const CRITICAL_METRICS = [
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
];

const IMPORTANT_METRICS = [
  "FTP_Batch_Time",
  "FTP_CMPLT_Time",
  "FTP_EOP_Time",
  "Merge_Batch_Time",
  "Merge_CMPLT_Time",
  "Merge_EOP_Time",
  "PROCESS_Time",
];

const MEDIUM_METRICS = [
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
];

const OPERATIVE_METRICS = [
  "Finished_moving_Batch_files_to_history",
  "Finished_moving_COMPLETE_files_to_history",
  "Finished_moving_EOP_files_to_history",
  "Merge_Batch_File",
  "Merge_COMPLETE_File",
  "Merge_EOP_File",
  "PROCESS_COMPLETE",
  "Prueba",
];

// (sin emojis; estilos por color en badges)

function getMetricGroup(metricName) {
  if (!metricName) return null;
  if (CRITICAL_METRICS.includes(metricName)) return "critica";
  if (IMPORTANT_METRICS.includes(metricName)) return "importante";
  if (MEDIUM_METRICS.includes(metricName)) return "media";
  if (OPERATIVE_METRICS.includes(metricName)) return "operativa";
  return null;
}

// Valores por defecto para sincronización de URL
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 50;
const DEFAULT_SORT = "timestamp";
const DEFAULT_ORDER = "desc";

export const LogsTable = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [serverName, setServerName] = useState("all");
  const [metricFilter, setMetricFilter] = useState("all");
  // filtros removidos: event_type, client_name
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



  const assignees = [
    "Fernando Rocha Martínez",
    "Juan Daniel Vazquez",
  ];

  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.trim().split(/\s+/);
    const initials = parts.map((p) => p[0]).join("").slice(0, 2).toUpperCase();
    return initials;
  };

  const getUrgenciaColor = (urgencia) => {
    switch (urgencia) {
      case "Alta":
        return "bg-red-500 text-white hover:bg-red-600 border-0";
      case "Media":
        return "bg-yellow-500 text-black hover:bg-yellow-600 border-0";
      case "Baja":
        return "bg-green-500 text-white hover:bg-green-600 border-0";
      default:
        return "bg-gray-500 text-white border-0";
    }
  };

  const getGroupBadgeClasses = (group) => {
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

  const getGroupDotClasses = (group) => {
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

  const totalPages = Math.max(1, Math.ceil((totalCount || 0) / pageSize));

  // Cargar filtros iniciales desde la URL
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
  }, [searchParams]);

  // Persistir filtros en la URL (query string)
  useEffect(() => {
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
  }, [search, serverName, metricFilter, statusFilter, anomalyFilter, metricGroupFilter, selectedRange?.start, selectedRange?.end, currentPage, pageSize, sortField, sortOrder, setSearchParams]);

  useEffect(() => {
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

        // Filtro de rango de fechas en cliente usando timestamp como fuente primaria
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

        const groupFiltered = metricGroupFilter === "all"
          ? mapped
          : mapped.filter((m) => m._group === metricGroupFilter);

        const headerTotal = Number(response.headers?.["x-total-count"]) || 0;
        const bodyTotal = Number(response.data?.total ?? response.data?.meta?.total ?? 0);
        const computedTotal = headerTotal || bodyTotal || mapped.length;

        setLogs(groupFiltered);
        setTotalCount(computedTotal);
      } catch (err) {
        if (err?.name === "CanceledError") return;
        setError("No se pudieron cargar los logs");
        setLogs([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
    return () => controller.abort();
  }, [currentPage, pageSize, search, serverName, metricFilter, statusFilter, anomalyFilter, metricGroupFilter, selectedRange?.start, selectedRange?.end, sortField, sortOrder]);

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
    const arrow = active ? (sortOrder === "asc" ? "▲" : "▼") : "";
    const ariaSort = active ? (sortOrder === "asc" ? "ascending" : "descending") : "none";
    return (
      <button type="button" className={`flex items-center gap-1 text-left ${active ? "text-white" : "text-gray-300"} hover:text-white transition-colors cursor-pointer select-none`} onClick={() => handleSort(field)} aria-sort={ariaSort}>
        <span>{label}</span>
        <span className="text-gray-400">{arrow}</span>
      </button>
    );
  };

  return (
    <div className="p-8 space-y-6 bg-[#2F2E41] min-h-screen">
      {/* Header / Toolbar */}
      <Card className="border-gray-600 bg-[#38364E]">
        <CardHeader className="pb-2">
          <CardTitle className="text-white text-base">Actividad de Logs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">Servidor</span>
              <Select value={serverName} onValueChange={setServerName}>
                <SelectTrigger className="w-[200px] h-8 bg-[#3d3556] border-gray-600 text-white text-sm focus:border-purple-500 focus:ring-purple-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#3d3556] border-gray-600">
                  <SelectItem value="all" className="text-white focus:bg-[#4d4566] focus:text-white">Todos</SelectItem>
                  <SelectItem value="app-server-01" className="text-white focus:bg-[#4d4566] focus:text-white">app-server-01</SelectItem>
                  <SelectItem value="web-server-03" className="text-white focus:bg-[#4d4566] focus:text-white">web-server-03</SelectItem>
                  <SelectItem value="db-server-02" className="text-white focus:bg-[#4d4566] focus:text-white">db-server-02</SelectItem>
                  <SelectItem value="proxy-server-05" className="text-white focus:bg-[#4d4566] focus:text-white">proxy-server-05</SelectItem>
                  <SelectItem value="api-server-04" className="text-white focus:bg-[#4d4566] focus:text-white">api-server-04</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DatePicker range value={selectedRange} onChange={(r) => { setSelectedRange(r); setCurrentPage(1); }} />
          </div>

          {/* Filters */}
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[220px]">
              <Input
                placeholder="Buscar en descripción"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-[#3d3556] border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-purple-500 rounded-xl"
              />
            </div>
            <Select value={metricFilter} onValueChange={(v) => { setMetricFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[240px] bg-[#3d3556] border-gray-600 text-white focus:border-purple-500 focus:ring-purple-500">
                <SelectValue placeholder="Métrica" />
              </SelectTrigger>
              <SelectContent className="bg-[#3d3556] border-gray-600 max-h-80 overflow-auto">
                <SelectItem value="all" className="text-white focus:bg-[#4d4566] focus:text-white">Todas las métricas</SelectItem>
                {ALLOWED_METRICS.map((m) => (
                  <SelectItem key={m} value={m} className="text-white focus:bg-[#4d4566] focus:text-white">
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={metricGroupFilter} onValueChange={(v) => { setMetricGroupFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[220px] bg-[#3d3556] border-gray-600 text-white focus:border-purple-500 focus:ring-purple-500">
                <SelectValue placeholder="Grupo de métrica" />
              </SelectTrigger>
              <SelectContent className="bg-[#3d3556] border-gray-600">
                <SelectItem value="all" className="text-white focus:bg-[#4d4566] focus:text-white">Todos los grupos</SelectItem>
                <SelectItem value="critica" className="text-white focus:bg-[#4d4566] focus:text-white">Críticas</SelectItem>
                <SelectItem value="importante" className="text-white focus:bg-[#4d4566] focus:text-white">Importantes</SelectItem>
                <SelectItem value="media" className="text-white focus:bg-[#4d4566] focus:text-white">Medias</SelectItem>
                <SelectItem value="operativa" className="text-white focus:bg-[#4d4566] focus:text-white">Operativas</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="status"
              value={statusFilter === "all" ? "" : statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value ? e.target.value : "all"); setCurrentPage(1); }}
              className="w-[120px] bg-[#3d3556] border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-purple-500 rounded-xl"
            />
            <Select value={anomalyFilter} onValueChange={(v) => { setAnomalyFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="w-[160px] bg-[#3d3556] border-gray-600 text-white focus:border-purple-500 focus:ring-purple-500">
                <SelectValue placeholder="Anomalía" />
              </SelectTrigger>
              <SelectContent className="bg-[#3d3556] border-gray-600">
                <SelectItem value="all" className="text-white focus:bg-[#4d4566] focus:text-white">Anomalía: Todas</SelectItem>
                <SelectItem value="true" className="text-white focus:bg-[#4d4566] focus:text-white">Sí</SelectItem>
                <SelectItem value="false" className="text-white focus:bg-[#4d4566] focus:text-white">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="text-sm text-gray-400">Total: <span className="text-white font-medium">{totalCount}</span></div>
            <Button
              variant="ghost"
              className="h-8 px-3 text-gray-200 hover:text-white hover:bg-[#4d4566] border border-transparent"
              onClick={() => {
                setSearchParams({}, { replace: true });
                setSearch("");
                setServerName("all");
                setMetricFilter("all");
                setStatusFilter("all");
                setAnomalyFilter("all");
                setSelectedRange({ start: null, end: null });
                setCurrentPage(DEFAULT_PAGE);
                setPageSize(DEFAULT_LIMIT);
                setSortField(DEFAULT_SORT);
                setSortOrder(DEFAULT_ORDER);
              }}
            >
              Limpiar filtros
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <div className="rounded-md border border-red-500/40 bg-red-900/20 text-red-200 px-4 py-2">
          {error}
        </div>
      )}

      {/* Filters القديم removidos para no duplicar UI */}

      {/* Table */}
      <div className="rounded-lg border border-gray-600 overflow-hidden bg-[#38364E]">
        <Table>
          <TableHeader className="bg-[#444269] sticky top-0 z-10">
            <TableRow className="border-b border-gray-600 hover:bg-transparent">
              <TableHead className="text-gray-300 font-semibold uppercase text-xs tracking-wide">{renderSortLabel("Métrica", "metric_name")}</TableHead>
              <TableHead className="text-gray-300 font-semibold uppercase text-xs tracking-wide">Registro</TableHead>
              <TableHead className="text-gray-300 font-semibold uppercase text-xs tracking-wide">{renderSortLabel("Fecha", "timestamp")}</TableHead>
              <TableHead className="text-gray-300 font-semibold uppercase text-xs tracking-wide">{renderSortLabel("Urgencia", "anomaly")}</TableHead>
              <TableHead className="text-gray-300 font-semibold uppercase text-xs tracking-wide">Encargado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && Array.from({ length: Math.min(pageSize, 50) }).map((_, i) => (
              <TableRow key={`skeleton-${i}`} className="hover:bg-transparent">
                <TableCell className="py-4">
                  <div className="h-4 w-32 bg-gray-600/50 rounded animate-pulse" />
                </TableCell>
                <TableCell className="py-4">
                  <div className="h-4 w-80 bg-gray-600/50 rounded animate-pulse" />
                </TableCell>
                <TableCell className="py-4">
                  <div className="h-4 w-56 bg-gray-600/50 rounded animate-pulse" />
                </TableCell>
                <TableCell className="py-4">
                  <div className="h-6 w-20 bg-gray-600/50 rounded-full animate-pulse" />
                </TableCell>
                <TableCell className="py-4">
                  <div className="h-6 w-36 bg-gray-600/50 rounded-full animate-pulse" />
                </TableCell>
              </TableRow>
            ))}
            {!loading && logs.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="py-10">
                  <div className="flex flex-col items-center justify-center gap-2 text-center">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                      <path d="M21 21l-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <p className="text-sm text-white-400">No hay registros para los filtros seleccionados.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {logs.map((log, idx) => (
              <TableRow
                key={log.id}
                className={`border-b border-gray-700 hover:bg-[#4d4566] transition-colors cursor-pointer ${idx % 2 === 0 ? "bg-[#3a3851]" : "bg-[#38364E]"}`}
                onClick={() => {
                  if (editingId !== log.id) {
                    navigate(`/logs-activity/${log.id}`, { state: { log } });
                  }
                }}
              >
                <TableCell className="font-medium text-white py-3">{log.metric_name || "—"}</TableCell>
                <TableCell className="text-gray-200 py-3">{log.registro}</TableCell>
                <TableCell className="text-gray-300 py-3">{log.fecha}</TableCell>
                <TableCell className="py-3">
                  {log._group ? (
                    <Badge className={`${getGroupBadgeClasses(log._group)} px-3 py-1 rounded-full font-medium inline-flex items-center gap-2`}>
                      <span className={`h-2 w-2 rounded-full ${getGroupDotClasses(log._group)}`} />
                      <span>
                        {log._group === "critica" ? "Crítica" : log._group === "importante" ? "Importante" : log._group === "media" ? "Media" : "Operativa"}
                      </span>
                    </Badge>
                  ) : (
                    <Badge className={`${getUrgenciaColor(log.urgencia)} px-3 py-1 rounded-full font-medium`}>{log.urgencia || "—"}</Badge>
                  )}
                </TableCell>
                <TableCell className="text-gray-200 py-3">
                  {editingId === log.id ? (
                    <div className="flex items-center gap-2">
                      <Select
                        value={editingValue ?? (log.encargado ?? "__none__")}
                        onValueChange={(value) => {
                          if (value === "__none__") {
                            setLogs((prev) => prev.map((l) => (l.id === log.id ? { ...l, encargado: null } : l)));
                          } else {
                            setLogs((prev) => prev.map((l) => (l.id === log.id ? { ...l, encargado: value } : l)));
                          }
                          setEditingId(null);
                          setEditingValue(null);
                        }}
                      >
                        <SelectTrigger className="w-[220px] h-8 bg-[#4d4566] border-gray-600 text-white focus:text-white [&>span]:text-white">
                          <SelectValue placeholder={log.encargado || "Selecciona encargado"} />
                        </SelectTrigger>
                        <SelectContent className="bg-[#3d3556] border-gray-600">
                          <SelectItem value="__none__" className="text-white focus:bg-[#4d4566] focus:text-white">Sin asignar</SelectItem>
                          {assignees.map((name) => (
                            <SelectItem key={name} value={name} className="text-white focus:bg-[#4d4566] focus:text-white">
                              {name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <button
                        className="text-gray-300 hover:text-white"
                        aria-label="Cancelar edición"
                        title="Cancelar"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(null);
                          setEditingValue(null);
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="group inline-flex items-center gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#4d4566] text-white px-3 py-1">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5a5280] text-xs">
                          {log.encargado ? getInitials(log.encargado) : "SA"}
                        </span>
                        <span className="text-sm">{log.encargado || "Sin Asignar"}</span>
                      </span>
                      <button
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(log.id);
                          setEditingValue(log.encargado ?? "__none__");
                        }}
                        aria-label="Cambiar encargado"
                      >
                        ✎
                      </button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-2 pt-4" aria-busy={loading}>
        <div className="flex items-center gap-2 mr-2">
          <span className="text-sm text-gray-400">Por página</span>
          <Select value={String(pageSize)} onValueChange={(v) => { setPageSize(parseInt(v, 10)); setCurrentPage(1); }}>
            <SelectTrigger className="w-[120px] bg-[#3d3556] border-gray-600 text-white focus:border-purple-500 focus:ring-purple-500">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#3d3556] border-gray-600">
              <SelectItem value="25" className="text-white focus:bg-[#4d4566] focus:text-white">25</SelectItem>
              <SelectItem value="50" className="text-white focus:bg-[#4d4566] focus:text-white">50</SelectItem>
              <SelectItem value="100" className="text-white focus:bg-[#4d4566] focus:text-white">100</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <button
          className="h-8 w-8 rounded-md border border-gray-600 text-white hover:bg-[#4d4566] disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Primera página"
          onClick={() => setCurrentPage(1)}
          disabled={loading || currentPage <= 1 || totalPages <= 1}
        >
          «
        </button>
        <button
          className="h-8 w-8 rounded-md border border-gray-600 text-white hover:bg-[#4d4566] disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Página anterior"
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={loading || currentPage <= 1 || totalPages <= 1}
        >
          ‹
        </button>
        <span className="mx-1 text-sm text-gray-400">
          {loading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-gray-300" viewBox="0 0 24 24" fill="none" aria-hidden>
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" />
              </svg>
              Cargando...
            </span>
          ) : (
            <>Página {logs.length === 0 ? 0 : currentPage} de {logs.length === 0 ? 0 : totalPages}</>
          )}
        </span>
        <button
          className="h-8 w-8 rounded-md border border-gray-600 text-white hover:bg-[#4d4566] disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Página siguiente"
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={loading || currentPage >= totalPages || totalPages <= 1}
        >
          ›
        </button>
        <button
          className="h-8 w-8 rounded-md border border-gray-600 text-white hover:bg-[#4d4566] disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Última página"
          onClick={() => setCurrentPage(totalPages)}
          disabled={loading || currentPage >= totalPages || totalPages <= 1}
        >
          »
        </button>
      </div>
    </div>
  );
};

export default LogsTable;
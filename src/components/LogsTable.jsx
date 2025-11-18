import { React, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "@/lib/apiClient";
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

  // Persistir filtros en la URL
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
                  placeholder="Search logs..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm w-64"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6">
        {/* Filters Card */}
        <Card className="border-gray-200 mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Filter className="w-4 h-4" />
                  Filters
                </CardTitle>
                <CardDescription className="mt-1">
                  {totalCount} logs total
                  {hasActiveFilters && " • Filters active"}
                </CardDescription>
              </div>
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
                  Clear All
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {/* Date Range - Most important filter first */}
              <div className="space-y-1.5 md:col-span-2 lg:col-span-1">
                <label className="text-xs font-medium text-gray-600">Date Range</label>
                <DatePicker
                  range
                  value={selectedRange}
                  onChange={(r) => { setSelectedRange(r); setCurrentPage(1); }}
                />
              </div>

              {/* Server */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Server</label>
                <Select value={serverName} onValueChange={setServerName}>
                  <SelectTrigger className="h-9 border-gray-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Servers</SelectItem>
                    <SelectItem value="app-server-01">app-server-01</SelectItem>
                    <SelectItem value="web-server-03">web-server-03</SelectItem>
                    <SelectItem value="db-server-02">db-server-02</SelectItem>
                    <SelectItem value="proxy-server-05">proxy-server-05</SelectItem>
                    <SelectItem value="api-server-04">api-server-04</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Priority */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Priority</label>
                <Select value={metricGroupFilter} onValueChange={(v) => { setMetricGroupFilter(v); setCurrentPage(1); }}>
                  <SelectTrigger className="h-9 border-gray-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="critica">Critical</SelectItem>
                    <SelectItem value="importante">Important</SelectItem>
                    <SelectItem value="media">Medium</SelectItem>
                    <SelectItem value="operativa">Operational</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Metric */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Metric</label>
                <Select value={metricFilter} onValueChange={(v) => { setMetricFilter(v); setCurrentPage(1); }}>
                  <SelectTrigger className="h-9 border-gray-200">
                    <SelectValue placeholder="All metrics" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80">
                    <SelectItem value="all">All Metrics</SelectItem>
                    {ALLOWED_METRICS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {prettyMetricName(m)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Anomaly */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Anomaly</label>
                <Select value={anomalyFilter} onValueChange={(v) => { setAnomalyFilter(v); setCurrentPage(1); }}>
                  <SelectTrigger className="h-9 border-gray-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="true">Yes</SelectItem>
                    <SelectItem value="false">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-600">Status</label>
                <Input
                  placeholder="Filter by status..."
                  value={statusFilter === "all" ? "" : statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value ? e.target.value : "all"); setCurrentPage(1); }}
                  className="h-9 border-gray-200"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card className="border-gray-200">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-200 hover:bg-transparent">
                <TableHead className="text-xs font-medium">{renderSortLabel("Metric", "metric_name")}</TableHead>
                <TableHead className="text-xs font-medium">Description</TableHead>
                <TableHead className="text-xs font-medium">{renderSortLabel("Date", "timestamp")}</TableHead>
                <TableHead className="text-xs font-medium">Priority</TableHead>
                <TableHead className="text-xs font-medium">Assignee</TableHead>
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
                      <p className="text-sm text-gray-500">No logs found</p>
                      <p className="text-xs text-gray-400">Try adjusting your filters</p>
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
                        {log._group === "critica" ? "Critical" :
                         log._group === "importante" ? "Important" :
                         log._group === "media" ? "Medium" : "Operational"}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs">{log.urgencia || "—"}</Badge>
                    )}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors text-sm w-[160px]">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-300 text-[10px] font-semibold flex-shrink-0">
                            {log.encargado ? getInitials(log.encargado) : "UN"}
                          </span>
                          <span className="truncate flex-1">{log.encargado || "Unassigned"}</span>
                          <ChevronDown className="h-3 w-3 text-gray-500 flex-shrink-0" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-48">
                        <DropdownMenuItem
                          onClick={() => {
                            setLogs((prev) => prev.map((l) => (l.id === log.id ? { ...l, encargado: null } : l)));
                          }}
                        >
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-300 text-[10px] font-semibold mr-2">
                            UN
                          </span>
                          Unassigned
                        </DropdownMenuItem>
                        {assignees.map((name) => (
                          <DropdownMenuItem
                            key={name}
                            onClick={() => {
                              setLogs((prev) => prev.map((l) => (l.id === log.id ? { ...l, encargado: name } : l)));
                            }}
                          >
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-[10px] font-semibold mr-2">
                              {getInitials(name)}
                            </span>
                            {name}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/logs-activity/${log.id}`, { state: { log } })}>
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>Assign to me</DropdownMenuItem>
                        <DropdownMenuItem>Mark as resolved</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          {!loading && logs.length > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Rows per page:</span>
                <Select value={String(pageSize)} onValueChange={(v) => { setPageSize(parseInt(v, 10)); setCurrentPage(1); }}>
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
                  Page {currentPage} of {totalPages}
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

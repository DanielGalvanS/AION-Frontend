import { React, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import { DatePicker } from "@/components/ui/datepicker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const mockLogs = [
  {
    id: "LOG-01",
    registro: "app-server-01: CPU usage at 94% for 5 minutes",
    fecha: "22 Ago, 2025 - 14:23:15",
    urgencia: "Alta",
    encargado: "Fernando Rocha Martínez",
  },
  {
    id: "LOG-02",
    registro: "web-server-03: Memory usage at 85%",
    fecha: "22 Ago, 2025 - 14:23:15",
    urgencia: "Baja",
    encargado: null,
  },
  {
    id: "LOG-03",
    registro: "db-server-02: Connection timeout (x15)",
    fecha: "22 Ago, 2025 - 14:45:10",
    urgencia: "Media",
    encargado: "Fernando Rocha Martínez",
  },
  {
    id: "LOG-04",
    registro: "proxy-server-05: Disk usage 92%",
    fecha: "22 Ago, 2025 - 15:47:55",
    urgencia: "Media",
    encargado: "Juan Daniel Vazquez",
  },
];

export const LogsTable = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [urgenciaFilter, setUrgenciaFilter] = useState("all");
  const [encargadoFilter, setEncargadoFilter] = useState("all");
  const [logs, setLogs] = useState(mockLogs);
  const [editingId, setEditingId] = useState(null);
  const [editingValue, setEditingValue] = useState(null);
  const [selectedRange, setSelectedRange] = useState({ start: null, end: null });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const monthMapEs = {
    "Ene": 0, "Feb": 1, "Mar": 2, "Abr": 3, "May": 4, "Jun": 5,
    "Jul": 6, "Ago": 7, "Sep": 8, "Oct": 9, "Nov": 10, "Dic": 11,
  };

  const parseLogFecha = (fechaStr) => {
    // formato esperado: "22 Ago, 2025 - 14:23:15"
    try {
      const [datePart/*"22 Ago, 2025"*/] = fechaStr.split(" - ");
      const [dayStr, monthComma, yearStr] = datePart.split(" ");
      const day = parseInt(dayStr, 10);
      const monthKey = (monthComma || "").replace(",", "");
      const month = monthMapEs[monthKey] ?? 0;
      const year = parseInt(yearStr, 10);
      return new Date(year, month, day);
    } catch (e) {
      return new Date(NaN);
    }
  };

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

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.id.toLowerCase().includes(search.toLowerCase()) ||
      log.registro.toLowerCase().includes(search.toLowerCase());
    const matchesUrgencia =
      urgenciaFilter === "all" || log.urgencia === urgenciaFilter;
    const matchesEncargado =
      encargadoFilter === "all" ||
      (encargadoFilter === "sin-asignar" && !log.encargado) ||
      log.encargado === encargadoFilter;

    // Filtro por rango de fechas (si hay selección)
    const logDate = parseLogFecha(log.fecha);
    const start = selectedRange?.start ? new Date(selectedRange.start) : null;
    const end = selectedRange?.end ? new Date(selectedRange.end) : null;
    // normalizar a 00:00
    if (start) start.setHours(0,0,0,0);
    if (end) end.setHours(0,0,0,0);
    const logDay = new Date(logDate);
    logDay.setHours(0,0,0,0);

    const matchesDate = (
      (!start && !end) ||
      (start && !end && logDay >= start) ||
      (!start && end && logDay <= end) ||
      (start && end && logDay >= start && logDay <= end)
    );

    return matchesSearch && matchesUrgencia && matchesEncargado && matchesDate;
  });

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + pageSize);

  useEffect(() => {
    const pages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
    if (currentPage > pages) {
      setCurrentPage(pages);
    }
  }, [filteredLogs.length, pageSize, currentPage]);

  return (
    <div className="p-8 space-y-6 bg-[#2F2E41] min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-400">Servidor</span>
        <Select defaultValue="server-01">
            <SelectTrigger className="w-[200px] h-8 bg-[#3d3556] border-gray-600 text-white text-sm focus:border-purple-500 focus:ring-purple-500">
            <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#3d3556] border-gray-600">
            <SelectItem value="server-01" className="text-white focus:bg-[#4d4566] focus:text-white">
                app-server-01
            </SelectItem>
            <SelectItem value="server-02" className="text-white focus:bg-[#4d4566] focus:text-white">
                web-server-03
            </SelectItem>
            <SelectItem value="server-03" className="text-white focus:bg-[#4d4566] focus:text-white">
                db-server-02
            </SelectItem>
            <SelectItem value="server-04" className="text-white focus:bg-[#4d4566] focus:text-white">
                proxy-server-05
            </SelectItem>
            <SelectItem value="server-05" className="text-white focus:bg-[#4d4566] focus:text-white">
                api-server-04
            </SelectItem>
            </SelectContent>
        </Select>
        </div>
        <DatePicker range value={selectedRange} onChange={setSelectedRange} />
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <Input
            placeholder="Buscar registros"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[#3d3556] border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-purple-500 rounded-xl"
          />
        </div>
        <Select value={urgenciaFilter} onValueChange={setUrgenciaFilter}>
          <SelectTrigger className="w-[180px] bg-[#3d3556] border-gray-600 text-white focus:border-purple-500 focus:ring-purple-500">
            <SelectValue placeholder="Urgencia" />
          </SelectTrigger>
          <SelectContent className="bg-[#3d3556] border-gray-600">
            <SelectItem value="all" className="text-white focus:bg-[#4d4566] focus:text-white">Todas</SelectItem>
            <SelectItem value="Alta" className="text-white focus:bg-[#4d4566] focus:text-white">Alta</SelectItem>
            <SelectItem value="Media" className="text-white focus:bg-[#4d4566] focus:text-white">Media</SelectItem>
            <SelectItem value="Baja" className="text-white focus:bg-[#4d4566] focus:text-white">Baja</SelectItem>
          </SelectContent>
        </Select>
        <Select value={encargadoFilter} onValueChange={setEncargadoFilter}>
          <SelectTrigger className="w-[180px] bg-[#3d3556] border-gray-600 text-white focus:border-purple-500 focus:ring-purple-500">
            <SelectValue placeholder="Encargados" />
          </SelectTrigger>
          <SelectContent className="bg-[#3d3556] border-gray-600">
            <SelectItem value="all" className="text-white focus:bg-[#4d4566] focus:text-white">Todos</SelectItem>
            <SelectItem value="sin-asignar" className="text-white focus:bg-[#4d4566] focus:text-white">Sin asignar</SelectItem>
            <SelectItem value="Fernando Rocha Martínez" className="text-white focus:bg-[#4d4566] focus:text-white">
              Fernando Rocha Martínez
            </SelectItem>
            <SelectItem value="Juan Daniel Vazquez" className="text-white focus:bg-[#4d4566] focus:text-white">
              Juan Daniel Vazquez
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-gray-600 overflow-hidden bg-[#38364E]">
        <Table>
          <TableHeader className="bg-[#444269]">
            <TableRow className="border-b border-gray-600 hover:bg-transparent">
              <TableHead className="text-gray-300 font-semibold">ID</TableHead>
              <TableHead className="text-gray-300 font-semibold">Registro</TableHead>
              <TableHead className="text-gray-300 font-semibold">Fecha</TableHead>
              <TableHead className="text-gray-300 font-semibold">Urgencia</TableHead>
              <TableHead className="text-gray-300 font-semibold">Encargado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="py-10">
                  <div className="flex flex-col items-center justify-center gap-2 text-center">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                      <path d="M21 21l-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <p className="text-sm text-white-400">No hay registros para los filtros seleccionados.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {paginatedLogs.map((log) => (
              <TableRow 
                key={log.id}
                className="border-b border-gray-700 hover:bg-[#4d4566] transition-colors cursor-pointer"
                onClick={() => {
                  if (editingId !== log.id) {
                    navigate(`/logs-activity/${log.id}`, { state: { log } });
                  }
                }}
              >
                <TableCell className="font-medium text-white">{log.id}</TableCell>
                <TableCell className="text-gray-200">{log.registro}</TableCell>
                <TableCell className="text-gray-300">{log.fecha}</TableCell>
                <TableCell>
                  <Badge className={`${getUrgenciaColor(log.urgencia)} px-4 py-1 rounded-full font-medium`}>
                    {log.urgencia}
                  </Badge>
                </TableCell>
                <TableCell className="text-gray-200">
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
      <div className="flex items-center justify-center gap-2 pt-4">
        <button
          className="h-8 w-8 rounded-md border border-gray-600 text-white hover:bg-[#4d4566] disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Primera página"
          onClick={() => setCurrentPage(1)}
          disabled={currentPage <= 1 || filteredLogs.length === 0}
        >
          «
        </button>
        <button
          className="h-8 w-8 rounded-md border border-gray-600 text-white hover:bg-[#4d4566] disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Página anterior"
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage <= 1 || filteredLogs.length === 0}
        >
          ‹
        </button>
        <span className="mx-1 text-sm text-gray-400">Página {filteredLogs.length === 0 ? 0 : currentPage} de {filteredLogs.length === 0 ? 0 : totalPages}</span>
        <button
          className="h-8 w-8 rounded-md border border-gray-600 text-white hover:bg-[#4d4566] disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Página siguiente"
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage >= totalPages || filteredLogs.length === 0}
        >
          ›
        </button>
        <button
          className="h-8 w-8 rounded-md border border-gray-600 text-white hover:bg-[#4d4566] disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="Última página"
          onClick={() => setCurrentPage(totalPages)}
          disabled={currentPage >= totalPages || filteredLogs.length === 0}
        >
          »
        </button>
      </div>
    </div>
  );
};

export default LogsTable;
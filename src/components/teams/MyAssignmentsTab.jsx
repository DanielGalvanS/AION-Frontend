import { useState, useEffect, useMemo } from "react";
import { api } from "@/lib/apiClient";
import { useAuth } from "@/lib/AuthContext";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import {
  Server,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Activity,
  Database,
  Globe
} from "lucide-react";

const ENV_COLORS = {
  dev: "bg-blue-500",
  stg: "bg-yellow-500",
  prod: "bg-red-500"
};

const SERVER_TYPES = {
  web: { label: "Servidor Web", icon: Globe },
  api: { label: "API Server", icon: Activity },
  database: { label: "Base de Datos", icon: Database },
  cache: { label: "Cache Server", icon: Server },
  queue: { label: "Message Queue", icon: Activity },
  other: { label: "Otro", icon: Server }
};

export default function MyAssignmentsTab({ teamId }) {
  const { appUser } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [envFilter, setEnvFilter] = useState("all");
  const [incidentFilter, setIncidentFilter] = useState("all");

  useEffect(() => {
    fetchMyAssignments();
  }, [teamId, appUser?.id]);

  const fetchMyAssignments = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/api/teams/${teamId}/my-assignments`);
      setAssignments(data.assignments || []);
    } catch (err) {
      console.error("Error al cargar asignaciones:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredAssignments = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assignments.filter(server => {
      const matchesQuery = q.length === 0 ||
        server.name.toLowerCase().includes(q) ||
        (server.ipAddress && server.ipAddress.includes(q));

      const matchesEnv = envFilter === "all" || server.environment === envFilter;

      const matchesIncidents = incidentFilter === "all" ||
        (incidentFilter === "with" && server.openIncidents > 0) ||
        (incidentFilter === "without" && server.openIncidents === 0);

      return matchesQuery && matchesEnv && matchesIncidents;
    });
  }, [assignments, query, envFilter, incidentFilter]);

  // Métricas calculadas
  const metrics = useMemo(() => {
    const total = assignments.length;
    const byEnv = {
      dev: assignments.filter(s => s.environment === "dev").length,
      stg: assignments.filter(s => s.environment === "stg").length,
      prod: assignments.filter(s => s.environment === "prod").length
    };
    const totalIncidents = assignments.reduce((sum, s) => sum + (s.openIncidents || 0), 0);
    const serversWithIncidents = assignments.filter(s => s.openIncidents > 0).length;

    return { total, byEnv, totalIncidents, serversWithIncidents };
  }, [assignments]);

  return (
    <div className="space-y-4">
      {/* Métricas resumidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-[var(--panel)] border-gray-600">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400">
              Total Asignados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Server className="w-8 h-8 text-blue-400" />
              <span className="text-3xl font-bold text-white">{metrics.total}</span>
            </div>
            <div className="mt-2 flex gap-2 text-xs">
              <Badge className="bg-blue-500">{metrics.byEnv.dev} DEV</Badge>
              <Badge className="bg-yellow-500">{metrics.byEnv.stg} STG</Badge>
              <Badge className="bg-red-500">{metrics.byEnv.prod} PROD</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[var(--panel)] border-gray-600">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400">
              Incidentes Abiertos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <AlertCircle className={`w-8 h-8 ${metrics.totalIncidents > 0 ? "text-red-400" : "text-gray-400"}`} />
              <span className={`text-3xl font-bold ${metrics.totalIncidents > 0 ? "text-red-400" : "text-white"}`}>
                {metrics.totalIncidents}
              </span>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              En {metrics.serversWithIncidents} servidor{metrics.serversWithIncidents !== 1 ? "es" : ""}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[var(--panel)] border-gray-600">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400">
              Estado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              <span className="text-xl font-semibold text-green-400">En línea</span>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              Última actividad: Ahora
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[var(--panel)] border-gray-600">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-400">
              Servidores Críticos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Activity className="w-8 h-8 text-red-400" />
              <span className="text-3xl font-bold text-white">{metrics.byEnv.prod}</span>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              Producción
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros de búsqueda */}
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          placeholder="Buscar por nombre o IP..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400"
        />
        <Select value={envFilter} onValueChange={setEnvFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-[var(--panel)] border-gray-600 text-white">
            <SelectValue placeholder="Entorno" />
          </SelectTrigger>
          <SelectContent className="bg-[var(--panel)] border-gray-600">
            <SelectItem value="all" className="text-white focus:bg-[var(--panel-hover)]">Todos</SelectItem>
            <SelectItem value="dev" className="text-white focus:bg-[var(--panel-hover)]">DEV</SelectItem>
            <SelectItem value="stg" className="text-white focus:bg-[var(--panel-hover)]">STG</SelectItem>
            <SelectItem value="prod" className="text-white focus:bg-[var(--panel-hover)]">PROD</SelectItem>
          </SelectContent>
        </Select>
        <Select value={incidentFilter} onValueChange={setIncidentFilter}>
          <SelectTrigger className="w-full sm:w-48 bg-[var(--panel)] border-gray-600 text-white">
            <SelectValue placeholder="Incidentes" />
          </SelectTrigger>
          <SelectContent className="bg-[var(--panel)] border-gray-600">
            <SelectItem value="all" className="text-white focus:bg-[var(--panel-hover)]">Todos</SelectItem>
            <SelectItem value="with" className="text-white focus:bg-[var(--panel-hover)]">Con incidentes</SelectItem>
            <SelectItem value="without" className="text-white focus:bg-[var(--panel-hover)]">Sin incidentes</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabla de asignaciones */}
      {loading ? (
        <div className="text-center text-gray-400 py-8">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <span>Cargando asignaciones...</span>
          </div>
        </div>
      ) : filteredAssignments.length === 0 ? (
        <div className="text-center text-gray-400 py-12">
          <Server className="w-16 h-16 mx-auto mb-4 text-gray-500" />
          <p className="text-lg font-medium mb-2">No tienes servidores asignados</p>
          <p className="text-sm text-gray-500">
            {query || envFilter !== "all" || incidentFilter !== "all"
              ? "Intenta ajustar los filtros de búsqueda"
              : "Habla con tu administrador para que te asigne servidores"}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-600 overflow-hidden bg-[var(--panel)]">
          <Table>
            <TableHeader className="bg-[var(--panel-header)]">
              <TableRow className="border-b border-gray-600 hover:bg-transparent">
                <TableHead className="text-gray-300 font-semibold">Servidor</TableHead>
                <TableHead className="text-gray-300 font-semibold">Entorno</TableHead>
                <TableHead className="text-gray-300 font-semibold">Tipo</TableHead>
                <TableHead className="text-gray-300 font-semibold">IP</TableHead>
                <TableHead className="text-gray-300 font-semibold">Incidentes</TableHead>
                <TableHead className="text-gray-300 font-semibold">Última actividad</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.map((server) => {
                const ServerTypeIcon = SERVER_TYPES[server.serverType]?.icon || Server;
                const hasIncidents = server.openIncidents > 0;

                return (
                  <TableRow
                    key={server.id}
                    className="border-b border-gray-700 hover:bg-[var(--panel-hover)] transition-colors cursor-pointer"
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <ServerTypeIcon className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-white">{server.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={ENV_COLORS[server.environment] || "bg-gray-500"}>
                        {server.environment.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-300">
                      {SERVER_TYPES[server.serverType]?.label || server.serverType}
                    </TableCell>
                    <TableCell className="text-gray-300 font-mono text-sm">
                      {server.ipAddress || "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {hasIncidents ? (
                          <>
                            <AlertCircle className="w-4 h-4 text-red-400" />
                            <Badge className="bg-red-500">
                              {server.openIncidents} abierto{server.openIncidents > 1 ? "s" : ""}
                            </Badge>
                          </>
                        ) : (
                          <Badge className="bg-green-600">Sin incidentes</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-300 text-sm">
                      {server.lastActivity
                        ? new Date(server.lastActivity).toLocaleString("es-MX", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })
                        : "Sin actividad"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Información adicional */}
      {!loading && filteredAssignments.length > 0 && (
        <div className="flex justify-between items-center text-sm text-gray-400 pt-2">
          <span>
            Mostrando {filteredAssignments.length} de {assignments.length} servidor{assignments.length !== 1 ? "es" : ""}
          </span>
          {metrics.totalIncidents > 0 && (
            <span className="text-red-400 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              Atención requerida en {metrics.serversWithIncidents} servidor{metrics.serversWithIncidents !== 1 ? "es" : ""}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

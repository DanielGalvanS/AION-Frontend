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
  dev: "bg-blue-100 text-blue-700 border-blue-200",
  stg: "bg-amber-100 text-amber-700 border-amber-200",
  prod: "bg-red-100 text-red-700 border-red-200"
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
    <div className="space-y-4 p-6">
      {/* Métricas resumidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Asignados
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Server className="w-8 h-8 text-blue-400" />
              <span className="text-3xl font-bold text-gray-900">{metrics.total}</span>
            </div>
            <div className="mt-2 flex gap-2 text-xs">
              <Badge variant="outline" className="border bg-blue-100 text-blue-700 border-blue-200">{metrics.byEnv.dev} DEV</Badge>
              <Badge variant="outline" className="border bg-amber-100 text-amber-700 border-amber-200">{metrics.byEnv.stg} STG</Badge>
              <Badge variant="outline" className="border bg-red-100 text-red-700 border-red-200">{metrics.byEnv.prod} PROD</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Incidentes Abiertos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <AlertCircle className={`w-8 h-8 ${metrics.totalIncidents > 0 ? "text-red-400" : "text-gray-400"}`} />
              <span className={`text-3xl font-bold ${metrics.totalIncidents > 0 ? "text-red-400" : "text-gray-900"}`}>
                {metrics.totalIncidents}
              </span>
            </div>
            <p className="mt-2 text-xs text-gray-600">
              En {metrics.serversWithIncidents} servidor{metrics.serversWithIncidents !== 1 ? "es" : ""}
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Estado
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
              <span className="text-xl font-semibold text-green-400">En línea</span>
            </div>
            <p className="mt-2 text-xs text-gray-600">
              Última actividad: Ahora
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              Servidores Críticos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Activity className="w-8 h-8 text-red-400" />
              <span className="text-3xl font-bold text-gray-900">{metrics.byEnv.prod}</span>
            </div>
            <p className="mt-2 text-xs text-gray-600">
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
          className="flex-1 bg-white border-gray-200"
        />
        <Select value={envFilter} onValueChange={setEnvFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-white border-gray-200">
            <SelectValue placeholder="Entorno" />
          </SelectTrigger>
          <SelectContent className="bg-white border-gray-200">
            <SelectItem value="all" className="focus:bg-gray-50">Todos</SelectItem>
            <SelectItem value="dev" className="focus:bg-gray-50">DEV</SelectItem>
            <SelectItem value="stg" className="focus:bg-gray-50">STG</SelectItem>
            <SelectItem value="prod" className="focus:bg-gray-50">PROD</SelectItem>
          </SelectContent>
        </Select>
        <Select value={incidentFilter} onValueChange={setIncidentFilter}>
          <SelectTrigger className="w-full sm:w-48 bg-white border-gray-200">
            <SelectValue placeholder="Incidentes" />
          </SelectTrigger>
          <SelectContent className="bg-white border-gray-200">
            <SelectItem value="all" className="focus:bg-gray-50">Todos</SelectItem>
            <SelectItem value="with" className="focus:bg-gray-50">Con incidentes</SelectItem>
            <SelectItem value="without" className="focus:bg-gray-50">Sin incidentes</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabla de asignaciones */}
      {loading ? (
        <div className="text-center text-gray-600 py-8">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span>Cargando asignaciones...</span>
          </div>
        </div>
      ) : filteredAssignments.length === 0 ? (
        <div className="text-center text-gray-600 py-12">
          <Server className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-lg font-medium mb-2 text-gray-900">No tienes servidores asignados</p>
          <p className="text-sm text-gray-600">
            {query || envFilter !== "all" || incidentFilter !== "all"
              ? "Intenta ajustar los filtros de búsqueda"
              : "Habla con tu administrador para que te asigne servidores"}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 overflow-hidden bg-white">
          <Table>
            <TableHeader className="bg-gray-50">
              <TableRow className="border-b border-gray-200 hover:bg-transparent">
                <TableHead className="text-gray-700 font-semibold">Servidor</TableHead>
                <TableHead className="text-gray-700 font-semibold">Entorno</TableHead>
                <TableHead className="text-gray-700 font-semibold">Tipo</TableHead>
                <TableHead className="text-gray-700 font-semibold">IP</TableHead>
                <TableHead className="text-gray-700 font-semibold">Incidentes</TableHead>
                <TableHead className="text-gray-700 font-semibold">Última actividad</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.map((server) => {
                const ServerTypeIcon = SERVER_TYPES[server.serverType]?.icon || Server;
                const hasIncidents = server.openIncidents > 0;

                return (
                  <TableRow
                    key={server.id}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <ServerTypeIcon className="w-4 h-4 text-gray-500" />
                        <span className="font-medium text-gray-900">{server.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={ENV_COLORS[server.environment] || "bg-gray-100 text-gray-700 border-gray-200"}>
                        {server.environment.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-700">
                      {SERVER_TYPES[server.serverType]?.label || server.serverType}
                    </TableCell>
                    <TableCell className="text-gray-700 font-mono text-sm">
                      {server.ipAddress || "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {hasIncidents ? (
                          <>
                            <AlertCircle className="w-4 h-4 text-red-400" />
                            <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200">
                              {server.openIncidents} abierto{server.openIncidents > 1 ? "s" : ""}
                            </Badge>
                          </>
                        ) : (
                          <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">Sin incidentes</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-700 text-sm">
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
        <div className="flex justify-between items-center text-sm text-gray-600 pt-2">
          <span>
            Mostrando {filteredAssignments.length} de {assignments.length} servidor{assignments.length !== 1 ? "es" : ""}
          </span>
          {metrics.totalIncidents > 0 && (
            <span className="text-red-600 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              Atención requerida en {metrics.serversWithIncidents} servidor{metrics.serversWithIncidents !== 1 ? "es" : ""}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

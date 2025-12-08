import { useState, useEffect, useMemo } from "react";
import { api } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Can } from "@/components/auth/Can";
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetTrigger
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Server, Loader2, Edit, Trash2, UserPlus } from "lucide-react";

const ENV_COLORS = {
  dev: "bg-blue-100 text-blue-700 border-blue-200",
  stg: "bg-amber-100 text-amber-700 border-amber-200",
  prod: "bg-red-100 text-red-700 border-red-200"
};

const SERVER_TYPES = [
  { value: "web", label: "Servidor Web" },
  { value: "api", label: "API Server" },
  { value: "database", label: "Base de Datos" },
  { value: "cache", label: "Cache Server" },
  { value: "queue", label: "Message Queue" },
  { value: "other", label: "Otro" }
];

export default function ServersTab({ teamId }) {
  const [servers, setServers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [envFilter, setEnvFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedServers, setSelectedServers] = useState({});

  // Sheet para crear/editar servidor
  const [openSheet, setOpenSheet] = useState(false);
  const [activeServer, setActiveServer] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    environment: "dev",
    ipAddress: "",
    serverType: "web",
    description: "",
    assignedUserId: null
  });
  const [error, setError] = useState("");

  // Sheet para asignación múltiple
  const [openBatchAssign, setOpenBatchAssign] = useState(false);
  const [batchAssignee, setBatchAssignee] = useState(null);

  // Modal de confirmación para eliminar
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [serverToDelete, setServerToDelete] = useState(null);

  useEffect(() => {
    fetchServers();
    fetchUsers();
  }, [teamId]);

  const fetchServers = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const { data } = await api.get(`/api/teams/${teamId}/servers`);
      setServers(data.servers || []);
    } catch (err) {
      console.error("Error al cargar servidores:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.get(`/api/teams/${teamId}/members`);
      setUsers(data.members || []);
    } catch (err) {
      console.error("Error al cargar usuarios:", err);
    }
  };

  const openCreateServer = () => {
    setActiveServer(null);
    setFormData({
      name: "",
      environment: "dev",
      ipAddress: "",
      serverType: "web",
      description: "",
      assignedUserId: null
    });
    setError("");
    setOpenSheet(true);
  };

  const openEditServer = (server) => {
    setActiveServer(server);
    setFormData({
      name: server.name || "",
      environment: server.environment || "dev",
      ipAddress: server.ipAddress || "",
      serverType: server.serverType || "web",
      description: server.description || "",
      assignedUserId: server.assignedUserId || null
    });
    setError("");
    setOpenSheet(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");

    try {
      if (!formData.name.trim()) {
        setError("El nombre del servidor es requerido");
        setSaving(false);
        return;
      }

      if (activeServer) {
        await api.put(`/api/teams/${teamId}/servers/${activeServer.id}`, formData);
      } else {
        await api.post(`/api/teams/${teamId}/servers`, formData);
      }
      setOpenSheet(false);
      fetchServers(true);
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar servidor");
    } finally {
      setSaving(false);
    }
  };

  const openDeleteDialog = (serverId) => {
    setServerToDelete(serverId);
    setConfirmDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!serverToDelete) return;

    try {
      await api.delete(`/api/teams/${teamId}/servers/${serverToDelete}`);
      fetchServers(true);
      setConfirmDialogOpen(false);
      setServerToDelete(null);
    } catch (err) {
      console.error("Error al eliminar servidor:", err);
    }
  };

  const handleBatchAssign = async () => {
    const selectedIds = Object.keys(selectedServers).filter(k => selectedServers[k]);
    if (selectedIds.length === 0 || !batchAssignee) return;

    try {
      setSaving(true);
      await api.post(`/api/teams/${teamId}/servers/batch-assign`, {
        serverIds: selectedIds,
        userId: batchAssignee
      });
      setOpenBatchAssign(false);
      setSelectedServers({});
      setBatchAssignee(null);
      fetchServers(true);
    } catch (err) {
      console.error("Error en asignación múltiple:", err);
    } finally {
      setSaving(false);
    }
  };

  const toggleServerSelection = (serverId) => {
    setSelectedServers(prev => ({ ...prev, [serverId]: !prev[serverId] }));
  };

  const selectedCount = useMemo(() => {
    return Object.values(selectedServers).filter(Boolean).length;
  }, [selectedServers]);

  const filteredServers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return servers.filter(server => {
      const matchesQuery = q.length === 0 ||
        server.name.toLowerCase().includes(q) ||
        (server.ipAddress && server.ipAddress.includes(q));

      const matchesEnv = envFilter === "all" || server.environment === envFilter;

      const matchesStatus = statusFilter === "all" ||
        (statusFilter === "assigned" && server.assignedUserId) ||
        (statusFilter === "unassigned" && !server.assignedUserId);

      return matchesQuery && matchesEnv && matchesStatus;
    });
  }, [servers, query, envFilter, statusFilter]);

  const getUserName = (userId) => {
    if (!userId) return "Sin asignar";
    const user = users.find(u => u.id === userId);
    return user ? user.displayName || user.email : "Usuario desconocido";
  };

  return (
    <div className="space-y-4 p-6">
      {/* Barra de filtros y acciones */}
      <div className="flex flex-col gap-3">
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
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-40 bg-white border-gray-200">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent className="bg-white border-gray-200">
              <SelectItem value="all" className="focus:bg-gray-50">Todos</SelectItem>
              <SelectItem value="assigned" className="focus:bg-gray-50">Asignados</SelectItem>
              <SelectItem value="unassigned" className="focus:bg-gray-50">Sin asignar</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Can permission="server:manage">
            <Sheet open={openSheet} onOpenChange={setOpenSheet}>
              <SheetTrigger asChild>
                <Button onClick={openCreateServer}>
                  <Server className="w-4 h-4 mr-2" />
                  Nuevo servidor
                </Button>
              </SheetTrigger>
              <SheetContent className="bg-white border-gray-200 overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>
                    {activeServer ? "Editar servidor" : "Crear servidor"}
                  </SheetTitle>
                </SheetHeader>
                <div className="py-4 space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-gray-700 p-1">Nombre del servidor *</Label>
                    <Input
                      id="name"
                      placeholder="ej: api-prod-1"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-white border-gray-200"
                    />
                  </div>

                  <div>
                    <Label htmlFor="environment" className="text-gray-700 p-1">Entorno *</Label>
                    <Select
                      value={formData.environment}
                      onValueChange={(val) => setFormData({ ...formData, environment: val })}
                    >
                      <SelectTrigger className="bg-white border-gray-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-gray-200">
                        <SelectItem value="dev" className="focus:bg-gray-50">DEV</SelectItem>
                        <SelectItem value="stg" className="focus:bg-gray-50">STG</SelectItem>
                        <SelectItem value="prod" className="focus:bg-gray-50">PROD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="serverType" className="text-gray-700 p-1">Tipo de servidor</Label>
                    <Select
                      value={formData.serverType}
                      onValueChange={(val) => setFormData({ ...formData, serverType: val })}
                    >
                      <SelectTrigger className="bg-white border-gray-200">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-gray-200">
                        {SERVER_TYPES.map(type => (
                          <SelectItem
                            key={type.value}
                            value={type.value}
                            className="focus:bg-gray-50"
                          >
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="ipAddress" className="text-gray-700 p-1">Dirección IP</Label>
                    <Input
                      id="ipAddress"
                      placeholder="ej: 192.168.1.100"
                      value={formData.ipAddress}
                      onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                      className="bg-white border-gray-200"
                    />
                  </div>

                  <div>
                    <Label htmlFor="assignedUserId" className="text-gray-700 p-1">Responsable</Label>
                    <Select
                      value={formData.assignedUserId || "none"}
                      onValueChange={(val) => setFormData({ ...formData, assignedUserId: val === "none" ? null : val })}
                    >
                      <SelectTrigger className="bg-white border-gray-200">
                        <SelectValue placeholder="Sin asignar" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border-gray-200">
                        <SelectItem value="none" className="focus:bg-gray-50">
                          Sin asignar
                        </SelectItem>
                        {users.map(user => (
                          <SelectItem
                            key={user.id}
                            value={user.id}
                            className="focus:bg-gray-50"
                          >
                            {user.displayName || user.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-gray-700 p-1">Descripción</Label>
                    <Input
                      id="description"
                      placeholder="Descripción del servidor (opcional)"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="bg-white border-gray-200"
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
                  )}
                </div>
                <SheetFooter>
                  <div className="flex gap-2">
                    {activeServer && (
                      <Button
                        variant="destructive"
                        onClick={() => {
                          openDeleteDialog(activeServer.id);
                          setOpenSheet(false);
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Eliminar
                      </Button>
                    )}
                    <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Guardando...
                        </>
                      ) : (
                        "Guardar"
                      )}
                    </Button>
                  </div>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            {selectedCount > 0 && (
              <Sheet open={openBatchAssign} onOpenChange={setOpenBatchAssign}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="border-gray-200 text-gray-700 bg-white hover:bg-gray-50">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Asignar seleccionados ({selectedCount})
                  </Button>
                </SheetTrigger>
                <SheetContent className="bg-white border-gray-200">
                  <SheetHeader>
                    <SheetTitle>Asignación múltiple</SheetTitle>
                  </SheetHeader>
                  <div className="py-4 space-y-3">
                    <p className="text-sm text-gray-600">
                      Selecciona un responsable para {selectedCount} servidor{selectedCount > 1 ? "es" : ""}.
                    </p>
                    <div>
                      <Label className="text-gray-700 p-1">Responsable</Label>
                      <Select value={batchAssignee || "none"} onValueChange={setBatchAssignee}>
                        <SelectTrigger className="bg-white border-gray-200">
                          <SelectValue placeholder="Seleccionar responsable" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-200">
                          {users.map(user => (
                            <SelectItem
                              key={user.id}
                              value={user.id}
                              className="focus:bg-gray-50"
                            >
                              {user.displayName || user.email}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <SheetFooter>
                    <Button onClick={handleBatchAssign} disabled={!batchAssignee || saving} className="bg-blue-600 hover:bg-blue-700">
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Asignando...
                        </>
                      ) : (
                        "Asignar"
                      )}
                    </Button>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            )}
          </Can>
        </div>
      </div>

      {/* Tabla de servidores */}
      {loading ? (
        <div className="text-center text-gray-600 py-8">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span>Cargando servidores...</span>
          </div>
        </div>
      ) : filteredServers.length === 0 ? (
        <div className="text-center text-gray-600 py-8">
          <Server className="w-12 h-12 mx-auto mb-3 text-gray-500" />
          <p>No se encontraron servidores</p>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-200 hover:bg-transparent bg-gray-50">
                <Can permission="server:manage">
                  <TableHead className="w-12"></TableHead>
                </Can>
                <TableHead className="text-gray-700 font-semibold text-xs">Servidor</TableHead>
                <TableHead className="text-gray-700 font-semibold text-xs">Entorno</TableHead>
                <TableHead className="text-gray-700 font-semibold text-xs">Tipo</TableHead>
                <TableHead className="text-gray-700 font-semibold text-xs">IP</TableHead>
                <TableHead className="text-gray-700 font-semibold text-xs">Responsable</TableHead>
                <Can permission="server:manage">
                  <TableHead className="text-gray-700 font-semibold text-xs">Acciones</TableHead>
                </Can>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredServers.map((server) => (
                <TableRow
                  key={server.id}
                  className="border-gray-100 hover:bg-gray-50/50 transition-colors"
                >
                  <Can permission="server:manage">
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={!!selectedServers[server.id]}
                        onChange={() => toggleServerSelection(server.id)}
                        className="accent-blue-500"
                      />
                    </TableCell>
                  </Can>
                  <TableCell className="font-medium text-gray-900">
                    {server.name}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`border ${ENV_COLORS[server.environment] || "bg-gray-100 text-gray-700 border-gray-200"}`}>
                      {server.environment.toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {SERVER_TYPES.find(t => t.value === server.serverType)?.label || server.serverType}
                  </TableCell>
                  <TableCell className="text-gray-600 font-mono text-sm">
                    {server.ipAddress || "-"}
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {getUserName(server.assignedUserId)}
                  </TableCell>
                  <Can permission="server:manage">
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditServer(server)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </Can>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Modal de confirmación para eliminar */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent className="bg-white border-gray-200">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar servidor?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Esta acción eliminará el servidor permanentemente. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

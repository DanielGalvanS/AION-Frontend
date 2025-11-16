import { useState, useEffect } from "react";
import { api } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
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

export default function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openSheet, setOpenSheet] = useState(false);
  const [activeUser, setActiveUser] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    displayName: "",
    role: "user"
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Estados para el modal de confirmación
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [userToToggle, setUserToToggle] = useState(null);

  // Estado para el loading del botón específico
  const [processingUserId, setProcessingUserId] = useState(null);

  const fetchUsers = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }
      const params = {
        search: query || undefined,
        role: roleFilter !== "all" ? roleFilter : undefined,
        active: statusFilter !== "all" ? statusFilter : undefined,
        limit: 100
      };
      const { data } = await api.get("/api/admin/users", { params });
      setUsers(data.users || []);
    } catch (err) {
      console.error("Error al cargar usuarios:", err);
      setError("Error al cargar usuarios");
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [query, roleFilter, statusFilter]);

  function openCreateUser() {
    setActiveUser(null);
    setFormData({ email: "", password: "", displayName: "", role: "user" });
    setError("");
    setOpenSheet(true);
  }

  function openEditUser(user) {
    setActiveUser(user);
    setFormData({
      email: user.email,
      password: "",
      displayName: user.displayName || "",
      role: user.role
    });
    setError("");
    setOpenSheet(true);
  }

  const handleSave = async () => {
    setSaving(true);
    setError("");

    try {
      if (activeUser) {
        // Editar usuario existente
        await api.put(`/api/admin/users/${activeUser.id}`, {
          displayName: formData.displayName,
          role: formData.role
        });
      } else {
        // Crear nuevo usuario
        if (!formData.email || !formData.password) {
          setError("Email y contraseña son requeridos");
          setSaving(false);
          return;
        }
        await api.post("/api/admin/users", formData);
      }
      setOpenSheet(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar usuario");
    } finally {
      setSaving(false);
    }
  };

  const openConfirmDialog = (userId, currentActive) => {
    // Si está activando, no pedir confirmación
    if (!currentActive) {
      handleToggleActive(userId, currentActive);
      return;
    }

    // Si está desactivando, mostrar modal de confirmación
    setUserToToggle({ userId, currentActive });
    setConfirmDialogOpen(true);
  };

  const handleToggleActive = async (userId, currentActive) => {
    setProcessingUserId(userId);
    try {
      if (currentActive) {
        await api.delete(`/api/admin/users/${userId}`);
      } else {
        await api.post(`/api/admin/users/${userId}/activate`);
      }
      await fetchUsers(true); // Refresh silencioso sin mostrar loading en toda la tabla
    } catch (err) {
      console.error("Error al cambiar estado:", err);
      setError(err.response?.data?.message || "Error al cambiar estado del usuario");
    } finally {
      setProcessingUserId(null);
    }
  };

  const confirmToggleActive = async () => {
    if (userToToggle) {
      await handleToggleActive(userToToggle.userId, userToToggle.currentActive);
      setConfirmDialogOpen(false);
      setUserToToggle(null);
    }
  };

  const getRoleBadge = (role) => {
    const colors = {
      admin: "bg-red-500",
      manager: "bg-blue-500",
      user: "bg-green-500",
      viewer: "bg-gray-500"
    };
    return <Badge className={colors[role] || "bg-gray-500"}>{role}</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-2">
          <Input
            placeholder="Buscar por nombre o email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400"
          />
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="min-w-40 bg-[var(--panel)] border-gray-600 text-white">
              <SelectValue placeholder="Rol" />
            </SelectTrigger>
            <SelectContent className="bg-[var(--panel)] border-gray-600">
              <SelectItem value="all" className="text-white focus:bg-[var(--panel-hover)]">Todos los roles</SelectItem>
              <SelectItem value="admin" className="text-white focus:bg-[var(--panel-hover)]">Admin</SelectItem>
              <SelectItem value="manager" className="text-white focus:bg-[var(--panel-hover)]">Manager</SelectItem>
              <SelectItem value="user" className="text-white focus:bg-[var(--panel-hover)]">User</SelectItem>
              <SelectItem value="viewer" className="text-white focus:bg-[var(--panel-hover)]">Viewer</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="min-w-36 bg-[var(--panel)] border-gray-600 text-white">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent className="bg-[var(--panel)] border-gray-600">
              <SelectItem value="all" className="text-white focus:bg-[var(--panel-hover)]">Todos</SelectItem>
              <SelectItem value="true" className="text-white focus:bg-[var(--panel-hover)]">Activo</SelectItem>
              <SelectItem value="false" className="text-white focus:bg-[var(--panel-hover)]">Inactivo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Sheet open={openSheet} onOpenChange={setOpenSheet}>
          <SheetTrigger asChild>
            <Button onClick={openCreateUser}>Nuevo usuario</Button>
          </SheetTrigger>
          <SheetContent className="bg-[var(--panel)] border-gray-600 text-white">
            <SheetHeader>
              <SheetTitle className="text-white">
                {activeUser ? "Editar usuario" : "Crear usuario"}
              </SheetTitle>
            </SheetHeader>
            <div className="p-4 pt-0 space-y-3">
              <div>
                <Label htmlFor="email" className="text-gray-300 p-1">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="usuario@ejemplo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!!activeUser}
                  className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400"
                />
              </div>

              {!activeUser && (
                <div>
                  <Label htmlFor="password" className="text-gray-300 p-1">Contraseña</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="displayName" className="text-gray-300 p-1">Nombre para mostrar</Label>
                <Input
                  id="displayName"
                  placeholder="Nombre completo"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400"
                />
              </div>

              <div>
                <Label htmlFor="role" className="text-gray-300 p-1">Rol</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value })}
                >
                  <SelectTrigger className="w-full bg-[var(--panel)] border-gray-600 text-white">
                    <SelectValue placeholder="Seleccionar rol" />
                  </SelectTrigger>
                  <SelectContent className="bg-[var(--panel)] border-gray-600">
                    <SelectItem value="admin" className="text-white focus:bg-[var(--panel-hover)]">Admin</SelectItem>
                    <SelectItem value="manager" className="text-white focus:bg-[var(--panel-hover)]">Manager</SelectItem>
                    <SelectItem value="user" className="text-white focus:bg-[var(--panel-hover)]">User</SelectItem>
                    <SelectItem value="viewer" className="text-white focus:bg-[var(--panel-hover)]">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {error && (
                <div className="text-red-400 text-sm">{error}</div>
              )}
            </div>
            <SheetFooter>
              <div className="flex gap-2">
                {activeUser && (
                  <Button
                    variant={activeUser.active ? "destructive" : "default"}
                    className={`w-36 ${!activeUser.active ? "bg-green-600 hover:bg-green-700" : ""}`}
                    onClick={() => {
                      openConfirmDialog(activeUser.id, activeUser.active);
                      setOpenSheet(false);
                    }}
                    disabled={processingUserId === activeUser.id}
                  >
                    {processingUserId === activeUser.id ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Procesando...
                      </>
                    ) : (
                      activeUser.active ? "Desactivar" : "Activar"
                    )}
                  </Button>
                )}
                <Button onClick={handleSave} disabled={saving}>
                  {saving ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="rounded-lg border border-gray-600 overflow-hidden bg-[var(--panel)]">
        <Table>
          <TableHeader className="bg-[var(--panel-header)]">
            <TableRow className="border-b border-gray-600 hover:bg-transparent">
              <TableHead className="text-gray-300 font-semibold">Nombre</TableHead>
              <TableHead className="text-gray-300 font-semibold">Email</TableHead>
              <TableHead className="text-gray-300 font-semibold">Rol</TableHead>
              <TableHead className="text-gray-300 font-semibold">Estado</TableHead>
              <TableHead className="text-gray-300 font-semibold">Equipos</TableHead>
              <TableHead className="text-gray-300 font-semibold">Última actividad</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                    <span>Cargando usuarios...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                  No se encontraron usuarios
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u.id} className="border-b border-gray-700 hover:bg-[var(--panel-hover)] transition-colors">
                  <TableCell className="font-medium text-white">
                    {u.displayName || "Sin nombre"}
                  </TableCell>
                  <TableCell className="text-gray-100">{u.email}</TableCell>
                  <TableCell className="text-gray-100">{getRoleBadge(u.role)}</TableCell>
                  <TableCell className="text-gray-100">
                    <Badge className={u.active ? "bg-green-500" : "bg-red-500/80"}>
                      {u.active ? "✓ Activo" : "✗ Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-100">{u.teams?.length || 0}</TableCell>
                  <TableCell className="text-gray-100">
                    {u.lastActivityAt
                      ? new Date(u.lastActivityAt).toLocaleString('es-MX', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : "Nunca"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2 justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-white hover:bg-[var(--panel-hover)]"
                        onClick={() => openEditUser(u)}
                      >
                        Editar
                      </Button>
                      <Button
                        variant={u.active ? "destructive" : "default"}
                        size="sm"
                        className={`w-32 ${!u.active ? "bg-green-600 hover:bg-green-700" : ""}`}
                        onClick={() => openConfirmDialog(u.id, u.active)}
                        disabled={processingUserId === u.id}
                      >
                        {processingUserId === u.id ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Procesando...
                          </>
                        ) : (
                          u.active ? "Desactivar" : "Activar"
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal de confirmación para desactivar usuario */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent className="bg-[var(--panel)] border-gray-600 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">¿Desactivar usuario?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-300">
              Esta acción desactivará al usuario y no podrá acceder a la plataforma.
              Podrás reactivarlo más tarde si es necesario.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border border-gray-600 text-gray-300 hover:text-white hover:bg-gray-700/50">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmToggleActive}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Desactivar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}



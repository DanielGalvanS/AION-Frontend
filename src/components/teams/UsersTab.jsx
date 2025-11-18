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
      admin: "bg-red-100 text-red-700 border-red-200",
      manager: "bg-blue-100 text-blue-700 border-blue-200",
      user: "bg-emerald-100 text-emerald-700 border-emerald-200",
      viewer: "bg-gray-100 text-gray-700 border-gray-200"
    };
    return <Badge variant="outline" className={`border ${colors[role] || "bg-gray-100 text-gray-700 border-gray-200"}`}>{role}</Badge>;
  };

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-2">
          <Input
            placeholder="Buscar por nombre o email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-white border-gray-200"
          />
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="min-w-40 bg-white border-gray-200">
              <SelectValue placeholder="Rol" />
            </SelectTrigger>
            <SelectContent className="bg-white border-gray-200">
              <SelectItem value="all" className="focus:bg-gray-50">Todos los roles</SelectItem>
              <SelectItem value="admin" className="focus:bg-gray-50">Admin</SelectItem>
              <SelectItem value="manager" className="focus:bg-gray-50">Manager</SelectItem>
              <SelectItem value="user" className="focus:bg-gray-50">User</SelectItem>
              <SelectItem value="viewer" className="focus:bg-gray-50">Viewer</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="min-w-36 bg-white border-gray-200">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent className="bg-white border-gray-200">
              <SelectItem value="all" className="focus:bg-gray-50">Todos</SelectItem>
              <SelectItem value="true" className="focus:bg-gray-50">Activo</SelectItem>
              <SelectItem value="false" className="focus:bg-gray-50">Inactivo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Sheet open={openSheet} onOpenChange={setOpenSheet}>
          <SheetTrigger asChild>
            <Button onClick={openCreateUser} className="bg-blue-600 hover:bg-blue-700">Nuevo usuario</Button>
          </SheetTrigger>
          <SheetContent className="bg-white border-gray-200">
            <SheetHeader>
              <SheetTitle>
                {activeUser ? "Editar usuario" : "Crear usuario"}
              </SheetTitle>
            </SheetHeader>
            <div className="p-4 pt-0 space-y-3">
              <div>
                <Label htmlFor="email" className="text-gray-700 p-1">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="usuario@ejemplo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={!!activeUser}
                  className="bg-white border-gray-200"
                />
              </div>

              {!activeUser && (
                <div>
                  <Label htmlFor="password" className="text-gray-700 p-1">Contraseña</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Mínimo 6 caracteres"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="bg-white border-gray-200"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="displayName" className="text-gray-700 p-1">Nombre para mostrar</Label>
                <Input
                  id="displayName"
                  placeholder="Nombre completo"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="bg-white border-gray-200"
                />
              </div>

              <div>
                <Label htmlFor="role" className="text-gray-700 p-1">Rol</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value) => setFormData({ ...formData, role: value })}
                >
                  <SelectTrigger className="w-full bg-white border-gray-200">
                    <SelectValue placeholder="Seleccionar rol" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-200">
                    <SelectItem value="admin" className="focus:bg-gray-50">Admin</SelectItem>
                    <SelectItem value="manager" className="focus:bg-gray-50">Manager</SelectItem>
                    <SelectItem value="user" className="focus:bg-gray-50">User</SelectItem>
                    <SelectItem value="viewer" className="focus:bg-gray-50">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}
            </div>
            <SheetFooter>
              <div className="flex gap-2">
                {activeUser && (
                  <Button
                    variant={activeUser.active ? "destructive" : "default"}
                    className={`w-36 ${!activeUser.active ? "bg-emerald-600 hover:bg-emerald-700" : ""}`}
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
                <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                  {saving ? "Guardando..." : "Guardar"}
                </Button>
              </div>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="rounded-lg border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-gray-200 hover:bg-transparent bg-gray-50">
              <TableHead className="text-gray-700 font-semibold text-xs">Nombre</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Email</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Rol</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Estado</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Equipos</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Última actividad</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-600 py-8">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                    <span>Cargando usuarios...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-600 py-8">
                  No se encontraron usuarios
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u.id} className="border-gray-100 hover:bg-gray-50/50 transition-colors">
                  <TableCell className="font-medium text-gray-900">
                    {u.displayName || "Sin nombre"}
                  </TableCell>
                  <TableCell className="text-gray-600">{u.email}</TableCell>
                  <TableCell>{getRoleBadge(u.role)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`border ${u.active ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-red-100 text-red-700 border-red-200"}`}>
                      {u.active ? "✓ Activo" : "✗ Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-600">{u.teams?.length || 0}</TableCell>
                  <TableCell className="text-gray-600 text-sm">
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
                        variant="outline"
                        size="sm"
                        onClick={() => openEditUser(u)}
                        className="border-gray-200 text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Editar
                      </Button>
                      <Button
                        variant={u.active ? "destructive" : "default"}
                        size="sm"
                        className={`w-32 ${!u.active ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-red-600 hover:bg-red-700 text-white"}`}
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
        <AlertDialogContent className="bg-white border-gray-200">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Desactivar usuario?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Esta acción desactivará al usuario y no podrá acceder a la plataforma.
              Podrás reactivarlo más tarde si es necesario.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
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



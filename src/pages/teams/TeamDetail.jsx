import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Can } from "@/components/auth/Can";
import { ArrowLeft, UserPlus, Users, UserCheck, UserX, Calendar, Shield, Tag } from "lucide-react";
import { ALLOWED_METRICS, prettyMetricName, getMetricGroup } from "@/lib/metrics";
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

export default function TeamDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openAddMember, setOpenAddMember] = useState(false);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [memberRole, setMemberRole] = useState("member");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingMetricsUser, setEditingMetricsUser] = useState(null);
  const [selectedMetrics, setSelectedMetrics] = useState([]);
  const [openMetricsSheet, setOpenMetricsSheet] = useState(false);

  // Estados para el modal de confirmacion
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState(null);

  const fetchTeamDetails = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/api/teams/${id}`);
      setTeam(data);
    } catch (err) {
      console.error("Error al cargar equipo:", err);
      setError("Error al cargar equipo");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data } = await api.get("/api/admin/users", {
        params: { limit: 100, active: true }
      });
      setUsers(data.users || []);
    } catch (err) {
      console.error("Error al cargar usuarios:", err);
    }
  };

  useEffect(() => {
    fetchTeamDetails();
    fetchUsers();
  }, [id]);

  const handleAddMember = async () => {
    if (!selectedUser) {
      setError("Selecciona un usuario");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await api.post(`/api/teams/${id}/members`, {
        userId: selectedUser,
        role: memberRole
      });
      setOpenAddMember(false);
      setSelectedUser("");
      setMemberRole("member");
      fetchTeamDetails();
    } catch (err) {
      setError(err.response?.data?.message || "Error al agregar miembro");
    } finally {
      setSaving(false);
    }
  };

  const openRemoveMemberDialog = (userId) => {
    setMemberToRemove(userId);
    setConfirmDialogOpen(true);
  };

  const confirmRemoveMember = async () => {
    if (!memberToRemove) return;

    try {
      await api.delete(`/api/teams/${id}/members/${memberToRemove}`);
      fetchTeamDetails();
      setConfirmDialogOpen(false);
      setMemberToRemove(null);
    } catch (err) {
      console.error("Error al quitar miembro:", err);
    }
  };

  const handleUpdateMemberRole = async (userId, newRole) => {
    try {
      await api.put(`/api/teams/${id}/members/${userId}`, { role: newRole });
      fetchTeamDetails();
    } catch (err) {
      console.error("Error al actualizar rol:", err);
    }
  };

  const handleOpenMetrics = (member) => {
    setEditingMetricsUser(member);
    setSelectedMetrics(member.assignedMetrics || []);
    setOpenMetricsSheet(true);
  };

  const handleSaveMetrics = async () => {
    if (!editingMetricsUser) return;

    setSaving(true);
    try {
      await api.put(`/api/teams/${id}/members/${editingMetricsUser.userId}/metrics`, {
        metrics: selectedMetrics
      });
      setOpenMetricsSheet(false);
      fetchTeamDetails();
    } catch (err) {
      console.error("Error al actualizar métricas:", err);
      setError("Error al actualizar métricas");
    } finally {
      setSaving(false);
    }
  };

  const toggleMetric = (metric) => {
    setSelectedMetrics(prev =>
      prev.includes(metric)
        ? prev.filter(m => m !== metric)
        : [...prev, metric]
    );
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

  // Usuarios que no están en el equipo
  const availableUsers = users.filter(
    (user) => !team?.members?.some((member) => member.userId === user.id)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-white">
          <div className="container mx-auto px-6 py-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <h1 className="text-lg font-semibold">Cargando equipo...</h1>
            </div>
          </div>
        </header>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-white">
          <div className="container mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <h1 className="text-lg font-semibold">Equipo no encontrado</h1>
              </div>
              <Button variant="outline" onClick={() => navigate("/team")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
            </div>
          </div>
        </header>
      </div>
    );
  }

  // Calcular estadísticas
  const totalMembers = team?.members?.length || 0;
  const activeMembers = team?.members?.filter(m => m.active).length || 0;
  const leaders = team?.members?.filter(m => m.teamRole === 'leader').length || 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white sticky top-0 z-10">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/team")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold">{team.name}</h1>
                  {team.description && (
                    <p className="text-sm text-gray-600">{team.description}</p>
                  )}
                </div>
              </div>
            </div>
            <Can permission="team:members">
              <Sheet open={openAddMember} onOpenChange={setOpenAddMember}>
                <SheetTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Agregar miembro
                  </Button>
                </SheetTrigger>
                <SheetContent className="bg-white border-gray-200">
                  <SheetHeader>
                    <SheetTitle>Agregar miembro al equipo</SheetTitle>
                  </SheetHeader>
                  <div className="p-4 pt-0 space-y-3">
                    <div>
                      <Label htmlFor="user" className="text-gray-700 p-1">Usuario</Label>
                      <Select value={selectedUser} onValueChange={setSelectedUser}>
                        <SelectTrigger className="w-full bg-white border-gray-200">
                          <SelectValue placeholder="Seleccionar usuario" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-200">
                          {availableUsers.map((user) => (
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
                      <Label htmlFor="role" className="text-gray-700 p-1">Rol en el equipo</Label>
                      <Select value={memberRole} onValueChange={setMemberRole}>
                        <SelectTrigger className="w-full bg-white border-gray-200">
                          <SelectValue placeholder="Rol" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-200">
                          <SelectItem value="member" className="focus:bg-gray-50">
                            Miembro
                          </SelectItem>
                          <SelectItem value="leader" className="focus:bg-gray-50">
                            Líder
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {error && (
                      <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-2">
                        {error}
                      </div>
                    )}
                  </div>
                  <SheetFooter>
                    <Button onClick={handleAddMember} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                      {saving ? "Agregando..." : "Agregar"}
                    </Button>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </Can>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6 space-y-6">

      {/* Sheet para gestionar métricas */}
      <Sheet open={openMetricsSheet} onOpenChange={setOpenMetricsSheet}>
        <SheetContent className="bg-white border-gray-200 w-[600px] sm:max-w-[600px]">
          <SheetHeader>
            <SheetTitle>
              Asignar métricas a {editingMetricsUser?.displayName || editingMetricsUser?.email}
            </SheetTitle>
          </SheetHeader>
          <div className="p-4 pt-0 space-y-3 max-h-[70vh] overflow-y-auto">
            <div className="text-sm text-gray-600 mb-4">
              Selecciona las métricas que este miembro monitoreará ({selectedMetrics.length} seleccionadas)
            </div>
            <div className="space-y-2">
              {ALLOWED_METRICS.map((metric) => {
                const group = getMetricGroup(metric);
                const isSelected = selectedMetrics.includes(metric);
                return (
                  <div
                    key={metric}
                    onClick={() => toggleMetric(metric)}
                    className={`
                      p-3 rounded-lg border cursor-pointer transition-all
                      ${isSelected
                        ? 'bg-blue-50 border-blue-200'
                        : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleMetric(metric)}
                          className="w-4 h-4 accent-blue-600"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <div>
                          <div className="font-medium text-gray-900">{prettyMetricName(metric)}</div>
                          {group && (
                            <div className="text-xs text-gray-600 mt-1">
                              Grupo: <span className="capitalize">{group}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      {isSelected && (
                        <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                          Asignada
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <SheetFooter>
            <div className="flex gap-2 w-full">
              <Button
                variant="outline"
                onClick={() => setSelectedMetrics([])}
              >
                Limpiar todo
              </Button>
              <Button onClick={handleSaveMetrics} disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-700">
                {saving ? "Guardando..." : `Guardar ${selectedMetrics.length} métricas`}
              </Button>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-gray-200 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Miembros</CardTitle>
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{totalMembers}</div>
            <p className="text-xs text-gray-600 mt-1">
              {activeMembers} activos
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-200 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Miembros Activos</CardTitle>
            <div className="p-2 bg-emerald-100 rounded-lg">
              <UserCheck className="h-4 w-4 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{activeMembers}</div>
            <p className="text-xs text-gray-600 mt-1">
              {totalMembers - activeMembers} inactivos
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-200 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Líderes</CardTitle>
            <div className="p-2 bg-purple-100 rounded-lg">
              <Shield className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{leaders}</div>
            <p className="text-xs text-gray-600 mt-1">
              {totalMembers - leaders} miembros
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Miembros del equipo */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Users className="w-5 h-5 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">
            Miembros del equipo ({team.members?.length || 0})
          </h2>
        </div>

        <div className="rounded-lg border border-gray-200 overflow-hidden bg-white">
          <Table>
          <TableHeader>
            <TableRow className="border-gray-200 hover:bg-transparent bg-gray-50">
              <TableHead className="text-gray-700 font-semibold text-xs">Miembro</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Rol del sistema</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Rol en equipo</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Métricas asignadas</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Estado</TableHead>
              <TableHead className="text-gray-700 font-semibold text-xs">Se unió</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!team.members || team.members.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={7} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2 py-8">
                    <UserX className="w-12 h-12 text-gray-400" />
                    <p className="text-gray-600">No hay miembros en este equipo</p>
                    <p className="text-sm text-gray-500">Agrega miembros para empezar a colaborar</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              team.members.map((member) => (
                <TableRow
                  key={member.userId}
                  className="border-gray-100 hover:bg-gray-50/50 transition-colors"
                >
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                        {(member.displayName || member.email)?.[0]?.toUpperCase() || "?"}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {member.displayName || "Sin nombre"}
                        </div>
                        <div className="text-xs text-gray-600">
                          {member.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    {getRoleBadge(member.systemRole)}
                  </TableCell>

                  <TableCell>
                    <Can permission="team:members" fallback={
                      <Badge variant="outline" className={`border ${member.teamRole === 'leader' ? "bg-purple-100 text-purple-700 border-purple-200" : "bg-blue-100 text-blue-700 border-blue-200"}`}>
                        {member.teamRole === 'leader' ? 'Líder' : 'Miembro'}
                      </Badge>
                    }>
                      <Select
                        value={member.teamRole}
                        onValueChange={(value) => handleUpdateMemberRole(member.userId, value)}
                      >
                        <SelectTrigger className="w-36 bg-white border-gray-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-200">
                          <SelectItem value="member" className="focus:bg-gray-50">
                            Miembro
                          </SelectItem>
                          <SelectItem value="leader" className="focus:bg-gray-50">
                            Líder
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </Can>
                  </TableCell>

                  <TableCell>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2"
                      onClick={() => handleOpenMetrics(member)}
                    >
                      <Tag className="w-4 h-4" />
                      {member.assignedMetrics?.length || 0} métricas
                    </Button>
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline" className={`border ${member.active ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-gray-100 text-gray-700 border-gray-200"}`}>
                      {member.active ? "✓ Activo" : "✗ Inactivo"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      {new Date(member.joinedAt).toLocaleDateString('es-MX', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Can permission="team:members">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => openRemoveMemberDialog(member.userId)}
                      >
                        Quitar
                      </Button>
                    </Can>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        </div>
      </div>
      </div>

      {/* Modal de confirmación para quitar miembro */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent className="bg-white border-gray-200">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Quitar miembro del equipo?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Esta acción quitará al miembro del equipo.
              Podrás agregarlo nuevamente más tarde si es necesario.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmRemoveMember}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Quitar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

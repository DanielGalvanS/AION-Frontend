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
import { ArrowLeft, UserPlus, Users, UserCheck, UserX, Calendar, Shield } from "lucide-react";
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

  // Estados para el modal de confirmación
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

  const getRoleBadge = (role) => {
    const colors = {
      admin: "bg-red-500",
      manager: "bg-blue-500",
      user: "bg-green-500",
      viewer: "bg-gray-500"
    };
    return <Badge className={colors[role] || "bg-gray-500"}>{role}</Badge>;
  };

  // Usuarios que no están en el equipo
  const availableUsers = users.filter(
    (user) => !team?.members?.some((member) => member.userId === user.id)
  );

  if (loading) {
    return (
      <div className="p-8 space-y-4 bg-[var(--sidebar)] min-h-screen text-white">
        <p className="text-gray-300">Cargando...</p>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="p-8 space-y-4 bg-[var(--sidebar)] min-h-screen text-white">
        <p className="text-gray-300">Equipo no encontrado</p>
        <Button onClick={() => navigate("/team")}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
      </div>
    );
  }

  // Calcular estadísticas
  const totalMembers = team?.members?.length || 0;
  const activeMembers = team?.members?.filter(m => m.active).length || 0;
  const leaders = team?.members?.filter(m => m.teamRole === 'leader').length || 0;

  return (
    <div className="p-8 space-y-6 bg-[var(--sidebar)] min-h-screen text-white">
      {/* Header */}
      <div className="flex items-center justify-between p-6 rounded-lg bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-blue-600/10 border border-gray-600/50">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/team")}
            className="text-white hover:bg-[var(--panel-hover)]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">{team.name}</h1>
                {team.description && (
                  <p className="text-gray-400 mt-1">{team.description}</p>
                )}
              </div>
            </div>
          </div>
        </div>
        <Can permission="team:members">
          <Sheet open={openAddMember} onOpenChange={setOpenAddMember}>
            <SheetTrigger asChild>
              <Button>
                <UserPlus className="w-4 h-4 mr-2" />
                Agregar miembro
              </Button>
            </SheetTrigger>
            <SheetContent className="bg-[var(--panel)] border-gray-600 text-white">
              <SheetHeader>
                <SheetTitle className="text-white">Agregar miembro al equipo</SheetTitle>
              </SheetHeader>
              <div className="p-4 pt-0 space-y-3">
                <div>
                  <Label htmlFor="user" className="text-gray-300 p-1">Usuario</Label>
                  <Select value={selectedUser} onValueChange={setSelectedUser}>
                    <SelectTrigger className="w-full bg-[var(--panel)] border-gray-600 text-white">
                      <SelectValue placeholder="Seleccionar usuario" />
                    </SelectTrigger>
                    <SelectContent className="bg-[var(--panel)] border-gray-600">
                      {availableUsers.map((user) => (
                        <SelectItem
                          key={user.id}
                          value={user.id}
                          className="text-white focus:bg-[var(--panel-hover)]"
                        >
                          {user.displayName || user.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="role" className="text-gray-300 p-1">Rol en el equipo</Label>
                  <Select value={memberRole} onValueChange={setMemberRole}>
                    <SelectTrigger className="w-full bg-[var(--panel)] border-gray-600 text-white">
                      <SelectValue placeholder="Rol" />
                    </SelectTrigger>
                    <SelectContent className="bg-[var(--panel)] border-gray-600">
                      <SelectItem value="member" className="text-white focus:bg-[var(--panel-hover)]">
                        Miembro
                      </SelectItem>
                      <SelectItem value="leader" className="text-white focus:bg-[var(--panel-hover)]">
                        Líder
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {error && (
                  <div className="text-red-400 text-sm">{error}</div>
                )}
              </div>
              <SheetFooter>
                <Button onClick={handleAddMember} disabled={saving}>
                  {saving ? "Agregando..." : "Agregar"}
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </Can>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-[var(--panel)] border-blue-500/30 hover:border-blue-500/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Total Miembros</CardTitle>
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <Users className="h-5 w-5 text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{totalMembers}</div>
            <p className="text-xs text-gray-500 mt-1">
              {activeMembers} activos
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[var(--panel)] border-green-500/30 hover:border-green-500/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Miembros Activos</CardTitle>
            <div className="p-2 bg-green-500/10 rounded-lg">
              <UserCheck className="h-5 w-5 text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{activeMembers}</div>
            <p className="text-xs text-gray-500 mt-1">
              {totalMembers - activeMembers} inactivos
            </p>
          </CardContent>
        </Card>

        <Card className="bg-[var(--panel)] border-purple-500/30 hover:border-purple-500/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Líderes</CardTitle>
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Shield className="h-5 w-5 text-purple-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">{leaders}</div>
            <p className="text-xs text-gray-500 mt-1">
              {totalMembers - leaders} miembros
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Miembros del equipo */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-white flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Users className="w-5 h-5 text-blue-400" />
          </div>
          Miembros del equipo ({team.members?.length || 0})
        </h2>

        <div className="rounded-lg border border-gray-600/50 overflow-hidden bg-[var(--panel)]">
          <Table>
          <TableHeader className="bg-[var(--panel-header)]">
            <TableRow className="border-b border-gray-600 hover:bg-transparent">
              <TableHead className="text-gray-300 font-semibold">Miembro</TableHead>
              <TableHead className="text-gray-300 font-semibold">Rol del sistema</TableHead>
              <TableHead className="text-gray-300 font-semibold">Rol en equipo</TableHead>
              <TableHead className="text-gray-300 font-semibold">Estado</TableHead>
              <TableHead className="text-gray-300 font-semibold">Se unió</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!team.members || team.members.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="text-center text-gray-400 py-8">
                  <div className="flex flex-col items-center gap-2 py-8">
                    <UserX className="w-12 h-12 text-gray-600" />
                    <p className="text-gray-400">No hay miembros en este equipo</p>
                    <p className="text-sm text-gray-500">Agrega miembros para empezar a colaborar</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              team.members.map((member) => (
                <TableRow
                  key={member.userId}
                  className="border-b border-gray-700 hover:bg-[var(--panel-hover)] transition-colors"
                >
                  <TableCell className="font-medium text-white">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                        {(member.displayName || member.email)?.[0]?.toUpperCase() || "?"}
                      </div>
                      <div>
                        <div className="font-medium text-white">
                          {member.displayName || "Sin nombre"}
                        </div>
                        <div className="text-xs text-gray-400">
                          {member.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-gray-100">
                    {getRoleBadge(member.systemRole)}
                  </TableCell>

                  <TableCell className="text-gray-100">
                    <Can permission="team:members" fallback={
                      <Badge className={member.teamRole === 'leader' ? "bg-purple-500" : "bg-blue-500"}>
                        {member.teamRole === 'leader' ? 'Líder' : 'Miembro'}
                      </Badge>
                    }>
                      <Select
                        value={member.teamRole}
                        onValueChange={(value) => handleUpdateMemberRole(member.userId, value)}
                      >
                        <SelectTrigger className="w-36 bg-[var(--panel)] border-gray-600 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-[var(--panel)] border-gray-600">
                          <SelectItem value="member" className="text-white focus:bg-[var(--panel-hover)]">
                            Miembro
                          </SelectItem>
                          <SelectItem value="leader" className="text-white focus:bg-[var(--panel-hover)]">
                            Líder
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </Can>
                  </TableCell>

                  <TableCell>
                    <Badge className={member.active ? "bg-green-500" : "bg-gray-500"}>
                      {member.active ? "✓ Activo" : "✗ Inactivo"}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-gray-100">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-500" />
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

      {/* Modal de confirmación para quitar miembro */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent className="bg-[var(--panel)] border-gray-600 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">¿Quitar miembro del equipo?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-300">
              Esta acción quitará al miembro del equipo.
              Podrás agregarlo nuevamente más tarde si es necesario.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border border-gray-600 text-gray-300 hover:text-white hover:bg-gray-700/50">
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

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Can } from "@/components/auth/Can";
import { ArrowLeft, UserPlus } from "lucide-react";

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

  const handleRemoveMember = async (userId) => {
    if (!window.confirm("¿Estás seguro de que quieres quitar este miembro del equipo?")) {
      return;
    }

    try {
      await api.delete(`/api/teams/${id}/members/${userId}`);
      fetchTeamDetails();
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

  return (
    <div className="p-8 space-y-6 bg-[var(--sidebar)] min-h-screen text-white">
      {/* Header */}
      <div className="flex items-center justify-between">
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
            <h1 className="text-2xl font-bold">{team.name}</h1>
            {team.description && (
              <p className="text-gray-400">{team.description}</p>
            )}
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
                  <Label htmlFor="user" className="text-gray-300">Usuario</Label>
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
                  <Label htmlFor="role" className="text-gray-300">Rol en el equipo</Label>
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

      {/* Miembros del equipo */}
      <div className="rounded-lg border border-gray-600 overflow-hidden bg-[var(--panel)]">
        <div className="p-4 bg-[var(--panel-header)]">
          <h2 className="text-lg font-semibold text-white">
            Miembros del equipo ({team.members?.length || 0})
          </h2>
        </div>
        <Table>
          <TableHeader className="bg-[var(--panel-header)]">
            <TableRow className="border-b border-gray-600 hover:bg-transparent">
              <TableHead className="text-gray-300 font-semibold">Nombre</TableHead>
              <TableHead className="text-gray-300 font-semibold">Email</TableHead>
              <TableHead className="text-gray-300 font-semibold">Rol en sistema</TableHead>
              <TableHead className="text-gray-300 font-semibold">Rol en equipo</TableHead>
              <TableHead className="text-gray-300 font-semibold">Se unió</TableHead>
              <TableHead className="text-gray-300 font-semibold">Estado</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!team.members || team.members.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-gray-400 py-8">
                  No hay miembros en este equipo
                </TableCell>
              </TableRow>
            ) : (
              team.members.map((member) => (
                <TableRow
                  key={member.userId}
                  className="border-b border-gray-700 hover:bg-[var(--panel-hover)] transition-colors"
                >
                  <TableCell className="font-medium text-white">
                    {member.displayName || "Sin nombre"}
                  </TableCell>
                  <TableCell className="text-gray-100">{member.email}</TableCell>
                  <TableCell className="text-gray-100">
                    {getRoleBadge(member.systemRole)}
                  </TableCell>
                  <TableCell className="text-gray-100">
                    <Can permission="team:members" fallback={
                      <Badge className="bg-purple-500">{member.teamRole}</Badge>
                    }>
                      <Select
                        value={member.teamRole}
                        onValueChange={(value) => handleUpdateMemberRole(member.userId, value)}
                      >
                        <SelectTrigger className="w-32 bg-[var(--panel)] border-gray-600 text-white">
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
                  <TableCell className="text-gray-100">
                    {new Date(member.joinedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge className={member.active ? "bg-green-500" : "bg-gray-500"}>
                      {member.active ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Can permission="team:members">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRemoveMember(member.userId)}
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
  );
}

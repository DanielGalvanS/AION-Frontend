import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Can } from "@/components/auth/Can";
import { Users, Loader2 } from "lucide-react";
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

export default function TeamsTab() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [openSheet, setOpenSheet] = useState(false);
  const [activeTeam, setActiveTeam] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: ""
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Estados para el modal de confirmación
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState(null);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const params = {
        limit: 100,
        active: true
      };
      const { data } = await api.get("/api/teams", { params });
      setTeams(data.teams || []);
    } catch (err) {
      console.error("Error al cargar equipos:", err);
      setError("Error al cargar equipos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  function openCreateTeam() {
    setActiveTeam(null);
    setFormData({ name: "", description: "" });
    setError("");
    setOpenSheet(true);
  }

  function openEditTeam(team) {
    setActiveTeam(team);
    setFormData({
      name: team.name,
      description: team.description || ""
    });
    setError("");
    setOpenSheet(true);
  }

  const handleSave = async () => {
    setSaving(true);
    setError("");

    try {
      if (!formData.name.trim()) {
        setError("El nombre del equipo es requerido");
        setSaving(false);
        return;
      }

      if (activeTeam) {
        // Editar equipo existente
        await api.put(`/api/teams/${activeTeam.id}`, formData);
      } else {
        // Crear nuevo equipo
        await api.post("/api/teams", formData);
      }
      setOpenSheet(false);
      fetchTeams();
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar equipo");
    } finally {
      setSaving(false);
    }
  };

  const openDeleteDialog = (teamId) => {
    setTeamToDelete(teamId);
    setConfirmDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!teamToDelete) return;

    try {
      await api.delete(`/api/teams/${teamToDelete}`);
      fetchTeams();
      setConfirmDialogOpen(false);
      setTeamToDelete(null);
    } catch (err) {
      console.error("Error al eliminar equipo:", err);
    }
  };

  const filteredTeams = teams.filter((team) => {
    const q = query.trim().toLowerCase();
    return q.length === 0 ||
           team.name.toLowerCase().includes(q) ||
           (team.description && team.description.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-4 p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-2">
          <Input
            placeholder="Buscar equipos..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-white border-gray-200"
          />
        </div>
        <Can permission="team:manage">
          <Sheet open={openSheet} onOpenChange={setOpenSheet}>
            <SheetTrigger asChild>
              <Button onClick={openCreateTeam} className="bg-blue-600 hover:bg-blue-700">
                Nuevo equipo
              </Button>
            </SheetTrigger>
            <SheetContent className="bg-white border-gray-200">
              <SheetHeader>
                <SheetTitle>
                  {activeTeam ? "Editar equipo" : "Crear equipo"}
                </SheetTitle>
              </SheetHeader>
              <div className="p-4 pt-0 space-y-3">
                <div>
                  <Label htmlFor="name" className="text-gray-700 p-1">Nombre del equipo</Label>
                  <Input
                    id="name"
                    placeholder="Ej: Equipo de Desarrollo"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-white border-gray-200"
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-gray-700 p-1">Descripción</Label>
                  <Input
                    id="description"
                    placeholder="Descripción del equipo (opcional)"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-white border-gray-200"
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}
              </div>
              <SheetFooter>
                <div className="flex gap-2">
                  {activeTeam && (
                    <Button
                      variant="destructive"
                      onClick={() => {
                        openDeleteDialog(activeTeam.id);
                        setOpenSheet(false);
                      }}
                    >
                      Eliminar
                    </Button>
                  )}
                  <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                    {saving ? "Guardando..." : "Guardar"}
                  </Button>
                </div>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </Can>
      </div>

      {loading ? (
        <div className="text-center text-gray-600 py-8">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            <span>Cargando equipos...</span>
          </div>
        </div>
      ) : filteredTeams.length === 0 ? (
        <div className="text-center text-gray-600 py-8">
          No se encontraron equipos
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeams.map((team) => (
            <Card
              key={team.id}
              className="border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer"
              onClick={() => navigate(`/team/${team.id}`)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Users className="w-4 h-4 text-blue-600" />
                    </div>
                    <CardTitle className="text-gray-900 text-base">{team.name}</CardTitle>
                  </div>
                  <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200">
                    {team.memberCount || 0} miembros
                  </Badge>
                </div>
                {team.description && (
                  <CardDescription className="text-gray-600 mt-2">
                    {team.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/team/${team.id}`);
                    }}
                  >
                    Ver detalles
                  </Button>
                  <Can permission="team:manage">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditTeam(team);
                      }}
                    >
                      Editar
                    </Button>
                  </Can>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Modal de confirmación para eliminar equipo */}
      <AlertDialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
        <AlertDialogContent className="bg-white border-gray-200">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar equipo?</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Esta acción eliminará el equipo permanentemente.
              Esta acción no se puede deshacer.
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

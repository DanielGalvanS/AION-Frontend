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
import { Users } from "lucide-react";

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

  const handleDelete = async (teamId) => {
    if (!window.confirm("¿Estás seguro de que quieres eliminar este equipo?")) {
      return;
    }

    try {
      await api.delete(`/api/teams/${teamId}`);
      fetchTeams();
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
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-2">
          <Input
            placeholder="Buscar equipos..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400"
          />
        </div>
        <Can permission="team:manage">
          <Sheet open={openSheet} onOpenChange={setOpenSheet}>
            <SheetTrigger asChild>
              <Button onClick={openCreateTeam}>Nuevo equipo</Button>
            </SheetTrigger>
            <SheetContent className="bg-[var(--panel)] border-gray-600 text-white">
              <SheetHeader>
                <SheetTitle className="text-white">
                  {activeTeam ? "Editar equipo" : "Crear equipo"}
                </SheetTitle>
              </SheetHeader>
              <div className="p-4 pt-0 space-y-3">
                <div>
                  <Label htmlFor="name" className="text-gray-300 p-1">Nombre del equipo</Label>
                  <Input
                    id="name"
                    placeholder="Ej: Equipo de Desarrollo"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400"
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-gray-300 p-1">Descripción</Label>
                  <Input
                    id="description"
                    placeholder="Descripción del equipo (opcional)"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400"
                  />
                </div>

                {error && (
                  <div className="text-red-400 text-sm">{error}</div>
                )}
              </div>
              <SheetFooter>
                <div className="flex gap-2">
                  {activeTeam && (
                    <Button
                      variant="destructive"
                      onClick={() => {
                        handleDelete(activeTeam.id);
                        setOpenSheet(false);
                      }}
                    >
                      Eliminar
                    </Button>
                  )}
                  <Button onClick={handleSave} disabled={saving}>
                    {saving ? "Guardando..." : "Guardar"}
                  </Button>
                </div>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </Can>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-8">
          Cargando equipos...
        </div>
      ) : filteredTeams.length === 0 ? (
        <div className="text-center text-gray-400 py-8">
          No se encontraron equipos
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeams.map((team) => (
            <Card
              key={team.id}
              className="bg-[var(--panel)] border-gray-600 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300 cursor-pointer"
              onClick={() => navigate(`/team/${team.id}`)}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-400" />
                    <CardTitle className="text-white">{team.name}</CardTitle>
                  </div>
                  <Badge className="bg-blue-500">
                    {team.memberCount || 0} miembros
                  </Badge>
                </div>
                {team.description && (
                  <CardDescription className="text-gray-400">
                    {team.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/team/${team.id}`);
                    }}
                  >
                    Ver detalles
                  </Button>
                  <Can permission="team:manage">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-white hover:bg-[var(--panel-hover)]"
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
    </div>
  );
}

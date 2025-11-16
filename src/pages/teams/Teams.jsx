import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import UsersTab from "@/components/teams/UsersTab";
import ServersTab from "@/components/teams/ServersTab";
import MyAssignmentsTab from "@/components/teams/MyAssignmentsTab";
import TeamsTab from "@/components/teams/TeamsTab";

export default function Teams() {
  const { isAdmin, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("equipos");

  if (loading) {
    return (
      <div className="p-8 space-y-4 bg-[var(--sidebar)] min-h-screen text-white">
        <h1 className="text-2xl font-bold">Equipo</h1>
        <p className="text-gray-300">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-4 bg-[var(--sidebar)] min-h-screen text-white">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Equipo</h1>
      </div>

      <div className="mt-4 flex gap-2">
        <Button
          variant={activeTab === "equipos" ? "default" : "outline"}
          className={activeTab === "equipos" ? "bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90" : "border-gray-500 text-gray-100 bg-[var(--panel)] hover:bg-[var(--panel-hover)] focus-visible:ring-[var(--primary)]"}
          onClick={() => setActiveTab("equipos")}
        >
          Equipos
        </Button>
        {isAdmin && (
          <Button
            variant={activeTab === "usuarios" ? "default" : "outline"}
            className={activeTab === "usuarios" ? "bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90" : "border-gray-500 text-gray-100 bg-[var(--panel)] hover:bg-[var(--panel-hover)] focus-visible:ring-[var(--primary)]"}
            onClick={() => setActiveTab("usuarios")}
          >
            Usuarios
          </Button>
        )}
        {isAdmin && (
          <Button
            variant={activeTab === "servidores" ? "default" : "outline"}
            className={activeTab === "servidores" ? "bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90" : "border-gray-500 text-gray-100 bg-[var(--panel)] hover:bg-[var(--panel-hover)] focus-visible:ring-[var(--primary)]"}
            onClick={() => setActiveTab("servidores")}
          >
            Servidores
          </Button>
        )}
        <Button
          variant={activeTab === "mis-asignaciones" ? "default" : "outline"}
          className={activeTab === "mis-asignaciones" ? "bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90" : "border-gray-500 text-gray-100 bg-[var(--panel)] hover:bg-[var(--panel-hover)] focus-visible:ring-[var(--primary)]"}
          onClick={() => setActiveTab("mis-asignaciones")}
        >
          Mis asignaciones
        </Button>
      </div>

      <Separator className="my-4 bg-[var(--sidebar-border)]" />

      {activeTab === "equipos" && <TeamsTab />}
      {isAdmin && activeTab === "usuarios" && <UsersTab />}
      {isAdmin && activeTab === "servidores" && <ServersTab />}
      {activeTab === "mis-asignaciones" && <MyAssignmentsTab />}
    </div>
  );
}

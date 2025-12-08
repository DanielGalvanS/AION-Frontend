import { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Users, UserCheck, Server, ClipboardList } from "lucide-react";
import UsersTab from "@/components/teams/UsersTab";
import ServersTab from "@/components/teams/ServersTab";
import MyAssignmentsTab from "@/components/teams/MyAssignmentsTab";
import TeamsTab from "@/components/teams/TeamsTab";

export default function Teams() {
  const { isAdmin, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("equipos");

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-white sticky top-0 z-10">
          <div className="container mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Skeleton className="h-6 w-32" />
              </div>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-6 py-6">
          <Skeleton className="h-10 w-full mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "equipos", label: "Equipos", icon: Users, show: true },
    { id: "usuarios", label: "Usuarios", icon: UserCheck, show: isAdmin },
    { id: "servidores", label: "Servidores", icon: Server, show: isAdmin },
    { id: "mis-asignaciones", label: "Mis asignaciones", icon: ClipboardList, show: false },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white sticky top-0 z-10">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <h1 className="text-lg font-semibold">Equipo</h1>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar equipos, usuarios, servidores..."
                  className="bg-transparent border-none outline-none text-sm w-64"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6">
        {/* Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto">
          {tabs.map((tab) => {
            if (!tab.show) return null;
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "outline"}
                onClick={() => setActiveTab(tab.id)}
                className={
                  activeTab === tab.id
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "border-gray-200 text-gray-700 bg-white hover:bg-gray-50"
                }
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </Button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg border border-gray-200">
          {activeTab === "equipos" && <TeamsTab />}
          {isAdmin && activeTab === "usuarios" && <UsersTab />}
          {isAdmin && activeTab === "servidores" && <ServersTab />}
          {activeTab === "mis-asignaciones" && <MyAssignmentsTab />}
        </div>
      </div>
    </div>
  );
}

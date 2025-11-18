import { useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Bell, CheckCheck, Ticket, AlertTriangle, Settings2 } from "lucide-react";

export default function Notifications() {
    const [notifications] = useState([
        {
            id: 1,
            titulo: "Nueva tarea asignada",
            descripcion: "Se te ha asignado el log-01",
            tipo: "Ticket",
            tiempo: "Hace 10 minutos",
            minutosAtras: 10,
            estatus: "Leído",
            leido: true,
        },
        {
            id: 2,
            titulo: "Alerta de CPU",
            descripcion: "El servidor web-01 ha superado el 80% de uso",
            tipo: "Alerta",
            tiempo: "Hace 25 minutos",
            minutosAtras: 25,
            estatus: "Nuevo",
            leido: false,
        },
        {
            id: 3,
            titulo: "Mantenimiento programado",
            descripcion: "El sistema estará en mantenimiento mañana a las 2 AM",
            tipo: "Sistema",
            tiempo: "Hace 1 hora",
            minutosAtras: 60,
            estatus: "Leído",
            leido: true,
        },
        {
            id: 4,
            titulo: "Backup completado",
            descripcion: "El backup automático se completó exitosamente",
            tipo: "Sistema",
            tiempo: "Hace 2 horas",
            minutosAtras: 120,
            estatus: "Leído",
            leido: true,
        },
        {
            id: 5,
            titulo: "Ticket #234 actualizado",
            descripcion: "El ticket ha sido asignado a otro usuario",
            tipo: "Ticket",
            tiempo: "Hace 5 minutos",
            minutosAtras: 5,
            estatus: "Nuevo",
            leido: false,
        },
        {
            id: 6,
            titulo: "Alerta de memoria",
            descripcion: "Firebase está usando el 90% de memoria disponible",
            tipo: "Alerta",
            tiempo: "Hace 3 horas",
            minutosAtras: 180,
            estatus: "Archivado",
            leido: true,
        },
    ]);

    // Estados de filtros
    const [filtroTipo, setFiltroTipo] = useState("Todos");
    const [filtroTiempo, setFiltroTiempo] = useState("Todos");
    const [filtroEstatus, setFiltroEstatus] = useState("Todos");

    // Obtener valores únicos para los filtros
    const tipos = ["Todos", ...new Set(notifications.map(n => n.tipo))];
    const estatus = ["Todos", ...new Set(notifications.map(n => n.estatus))];
    const tiempos = ["Todos", "Última hora", "Últimas 24 horas", "Última semana"];

    // Filtrar notificaciones
    const notificacionesFiltradas = notifications.filter(notification => {
        // Filtro por tipo
        if (filtroTipo !== "Todos" && notification.tipo !== filtroTipo) {
            return false;
        }

        // Filtro por estatus
        if (filtroEstatus !== "Todos" && notification.estatus !== filtroEstatus) {
            return false;
        }

        // Filtro por tiempo
        if (filtroTiempo !== "Todos") {
            if (filtroTiempo === "Última hora" && notification.minutosAtras > 60) {
                return false;
            }
            if (filtroTiempo === "Últimas 24 horas" && notification.minutosAtras > 1440) {
                return false;
            }
            if (filtroTiempo === "Última semana" && notification.minutosAtras > 10080) {
                return false;
            }
        }

        return true;
    });

    const getNotificationIcon = (tipo) => {
        switch (tipo) {
            case "Ticket":
                return { icon: Ticket, color: "text-blue-500", bg: "bg-blue-100" };
            case "Alerta":
                return { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-100" };
            case "Sistema":
                return { icon: Settings2, color: "text-gray-500", bg: "bg-gray-100" };
            default:
                return { icon: Bell, color: "text-gray-500", bg: "bg-gray-100" };
        }
    };

    const getStatusBadgeClasses = (estatus) => {
        switch (estatus) {
            case "Nuevo":
                return "bg-blue-100 text-blue-700 border-blue-200";
            case "Leído":
                return "bg-gray-100 text-gray-700 border-gray-200";
            case "Archivado":
                return "bg-amber-100 text-amber-700 border-amber-200";
            default:
                return "bg-gray-100 text-gray-700 border-gray-200";
        }
    };

    const unreadCount = notifications.filter(n => !n.leido).length;

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="border-b border-border bg-white">
                <div className="container mx-auto px-6 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <Bell className="w-5 h-5" />
                                <h1 className="text-lg font-semibold">Notificaciones</h1>
                                {unreadCount > 0 && (
                                    <Badge className="bg-blue-600 hover:bg-blue-700">{unreadCount}</Badge>
                                )}
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                                <Search className="w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search notifications..."
                                    className="bg-transparent border-none outline-none text-sm w-64"
                                />
                            </div>
                        </div>
                        <Button variant="outline" size="sm">
                            <CheckCheck className="w-4 h-4 mr-2" />
                            Marcar todo como leído
                        </Button>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-6 py-6">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    {/* Filtros */}
                    <div className="mb-6 flex flex-wrap gap-4">
                        {/* Filtro por Tipo */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-medium text-gray-600">Tipo</label>
                            <div className="flex overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                                {tipos.map((tipo) => (
                                    <button
                                        key={tipo}
                                        onClick={() => setFiltroTipo(tipo)}
                                        className={`px-4 py-2 text-xs font-medium transition-all sm:text-sm ${
                                            filtroTipo === tipo
                                                ? "bg-blue-600 text-white"
                                                : "text-gray-600 hover:bg-gray-100"
                                        }`}
                                    >
                                        {tipo}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Filtro por Tiempo */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-medium text-gray-600">Tiempo</label>
                            <div className="flex overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                                {tiempos.map((tiempo) => (
                                    <button
                                        key={tiempo}
                                        onClick={() => setFiltroTiempo(tiempo)}
                                        className={`px-4 py-2 text-xs font-medium transition-all sm:text-sm ${
                                            filtroTiempo === tiempo
                                                ? "bg-blue-600 text-white"
                                                : "text-gray-600 hover:bg-gray-100"
                                        }`}
                                    >
                                        {tiempo}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Filtro por Estatus */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-medium text-gray-600">Estatus</label>
                            <div className="flex overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                                {estatus.map((est) => (
                                    <button
                                        key={est}
                                        onClick={() => setFiltroEstatus(est)}
                                        className={`px-4 py-2 text-xs font-medium transition-all sm:text-sm ${
                                            filtroEstatus === est
                                                ? "bg-blue-600 text-white"
                                                : "text-gray-600 hover:bg-gray-100"
                                        }`}
                                    >
                                        {est}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Contador de resultados */}
                    <div className="mb-4 text-sm text-gray-500">
                        Mostrando {notificacionesFiltradas.length} de {notifications.length} notificaciones
                    </div>

                    {/* Tabla */}
                    <div className="rounded-lg overflow-hidden border border-gray-200">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-gray-200 hover:bg-transparent bg-gray-50">
                                    <TableHead className="font-semibold text-gray-700 text-xs">Notificación</TableHead>
                                    <TableHead className="font-semibold text-gray-700 text-xs">Tipo</TableHead>
                                    <TableHead className="font-semibold text-gray-700 text-xs">Tiempo</TableHead>
                                    <TableHead className="font-semibold text-gray-700 text-xs">Estatus</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {notificacionesFiltradas.length > 0 ? (
                                    notificacionesFiltradas.map((notification) => {
                                        const iconData = getNotificationIcon(notification.tipo);
                                        const Icon = iconData.icon;

                                        return (
                                            <TableRow
                                                key={notification.id}
                                                className={`border-gray-100 transition-colors hover:bg-gray-50/50 ${
                                                    !notification.leido ? 'bg-blue-50/30' : ''
                                                }`}
                                            >
                                                <TableCell className="py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconData.bg}`}>
                                                            <Icon className={`h-5 w-5 ${iconData.color}`} />
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            {!notification.leido && (
                                                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                                                            )}
                                                            <div>
                                                                <p className="font-medium text-gray-900 text-sm">{notification.titulo}</p>
                                                                <p className="text-sm text-gray-600">
                                                                    {notification.descripcion}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant="outline"
                                                        className="border text-xs font-medium"
                                                    >
                                                        {notification.tipo}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-gray-600 text-sm">
                                                    {notification.tiempo}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        className={`${getStatusBadgeClasses(notification.estatus)} border text-xs font-medium`}
                                                    >
                                                        {notification.estatus}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={4} className="py-12 text-center text-gray-500">
                                            No se encontraron notificaciones con los filtros seleccionados
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </div>
    );
}

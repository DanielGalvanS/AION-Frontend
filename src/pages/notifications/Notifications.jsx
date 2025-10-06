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

const COLORS = {
    page: "#333245",
    panel: "#38364E",
    chartBg: "#41405A",
    ticks: "#D1CFDF",
    accent: "#635BFF",
};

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

    return (
        <div className="min-h-screen w-full p-6 text-white" style={{ backgroundColor: COLORS.page }}>
            <div className="rounded-2xl p-6" style={{ backgroundColor: COLORS.panel }}>
                {/* Header */}
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl font-semibold">Notificaciones</h1>

                    <div className="flex items-center gap-3">
                        <button className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-medium transition-all hover:bg-white/15">
                            Marcar todo como leído
                        </button>
                    </div>
                </div>

                {/* Filtros */}
                <div className="mb-6 flex flex-wrap gap-4">
                    {/* Filtro por Tipo */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-medium text-white/60">Tipo</label>
                        <div className="flex overflow-hidden rounded-full border border-white/10 bg-white/5">
                            {tipos.map((tipo) => (
                                <button
                                    key={tipo}
                                    onClick={() => setFiltroTipo(tipo)}
                                    className={`px-4 py-2 text-xs font-medium transition-all sm:text-sm ${filtroTipo === tipo
                                            ? "bg-white/15 text-white"
                                            : "text-white/70 hover:bg-white/10"
                                        }`}
                                >
                                    {tipo}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Filtro por Tiempo */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-medium text-white/60">Tiempo</label>
                        <div className="flex overflow-hidden rounded-full border border-white/10 bg-white/5">
                            {tiempos.map((tiempo) => (
                                <button
                                    key={tiempo}
                                    onClick={() => setFiltroTiempo(tiempo)}
                                    className={`px-4 py-2 text-xs font-medium transition-all sm:text-sm ${filtroTiempo === tiempo
                                            ? "bg-white/15 text-white"
                                            : "text-white/70 hover:bg-white/10"
                                        }`}
                                >
                                    {tiempo}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Filtro por Estatus */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-medium text-white/60">Estatus</label>
                        <div className="flex overflow-hidden rounded-full border border-white/10 bg-white/5">
                            {estatus.map((est) => (
                                <button
                                    key={est}
                                    onClick={() => setFiltroEstatus(est)}
                                    className={`px-4 py-2 text-xs font-medium transition-all sm:text-sm ${filtroEstatus === est
                                            ? "bg-white/15 text-white"
                                            : "text-white/70 hover:bg-white/10"
                                        }`}
                                >
                                    {est}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Contador de resultados */}
                <div className="mb-4 text-sm text-white/60">
                    Mostrando {notificacionesFiltradas.length} de {notifications.length} notificaciones
                </div>

                {/* Tabla */}
                <div className="rounded-xl overflow-hidden" style={{ backgroundColor: COLORS.chartBg }}>
                    <Table>
                        <TableHeader>
                            <TableRow className="border-white/10 hover:bg-transparent">
                                <TableHead className="font-semibold text-white/80">Notificación</TableHead>
                                <TableHead className="font-semibold text-white/80">Tipo</TableHead>
                                <TableHead className="font-semibold text-white/80">Tiempo</TableHead>
                                <TableHead className="font-semibold text-white/80">Estatus</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {notificacionesFiltradas.length > 0 ? (
                                notificacionesFiltradas.map((notification) => (
                                    <TableRow
                                        key={notification.id}
                                        className="border-white/10 transition-colors hover:bg-white/5"
                                        style={{ opacity: notification.leido ? 0.7 : 1 }}
                                    >
                                        <TableCell className="py-4">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className="flex h-10 w-10 items-center justify-center rounded-lg"
                                                    style={{ backgroundColor: `${COLORS.accent}20` }}
                                                >
                                                    <svg
                                                        className="h-5 w-5"
                                                        style={{ color: COLORS.accent }}
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            strokeWidth={2}
                                                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                                                        />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-white">{notification.titulo}</p>
                                                    <p className="text-sm text-white/60">
                                                        {notification.descripcion}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className="rounded-full border-white/20 bg-white/10 text-white hover:bg-white/15"
                                            >
                                                {notification.tipo}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-white/70">
                                            {notification.tiempo}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="secondary"
                                                className="rounded-full text-white"
                                                style={{
                                                    backgroundColor: notification.leido
                                                        ? "#06b6d420"
                                                        : "#59B2FF20",
                                                    color: notification.leido ? "#06b6d4" : "#59B2FF",
                                                }}
                                            >
                                                {notification.estatus}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="py-12 text-center text-white/60">
                                        No se encontraron notificaciones con los filtros seleccionados
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </div>
    );
}
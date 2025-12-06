import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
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
import { Search, Bell, CheckCheck, Ticket, AlertTriangle, Settings2, MessageSquare, CheckCircle2, Trash2, Check } from "lucide-react";
import { useNotifications } from "@/lib/notifications-context";
import { NOTIFICATION_TYPE, NOTIFICATION_TYPE_LABELS } from "@/constants/tasks";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function Notifications() {
    const navigate = useNavigate();

    const {
        notifications,
        markAllAsRead,
        markAsRead,
        archiveNotification,
        unreadCount,
        loading,
        error
    } = useNotifications();

    const [searchQuery, setSearchQuery] = useState("");
    const [filtroTipo, setFiltroTipo] = useState("Todos");
    const [filtroEstatus, setFiltroEstatus] = useState("Todos");

    // Obtener valores únicos para los filtros
    const tipos = useMemo(() => {
        const uniqueTypes = [...new Set(notifications.map(n => n.type))];
        return ["Todos", ...uniqueTypes];
    }, [notifications]);

    const estatus = ["Todos", "No leídas", "Leídas"];

    // Filtrar notificaciones
    const notificacionesFiltradas = useMemo(() => {
        return notifications.filter(notification => {
            // Filtro de búsqueda
            if (searchQuery !== "" &&
                !notification.title?.toLowerCase().includes(searchQuery.toLowerCase()) &&
                !notification.description?.toLowerCase().includes(searchQuery.toLowerCase())) {
                return false;
            }

            // Filtro por tipo
            if (filtroTipo !== "Todos" && notification.type !== filtroTipo) {
                return false;
            }

            // Filtro por estatus
            if (filtroEstatus === "No leídas" && notification.read) {
                return false;
            }
            if (filtroEstatus === "Leídas" && !notification.read) {
                return false;
            }

            return true;
        });
    }, [notifications, searchQuery, filtroTipo, filtroEstatus]);

    const getNotificationIcon = (tipo) => {
        switch (tipo) {
            case NOTIFICATION_TYPE.TASK_ASSIGNED:
                return { icon: Ticket, color: "text-blue-500", bg: "bg-blue-100" };
            case NOTIFICATION_TYPE.TASK_UPDATED:
                return { icon: AlertTriangle, color: "text-purple-500", bg: "bg-purple-100" };
            case NOTIFICATION_TYPE.TASK_COMPLETED:
                return { icon: CheckCircle2, color: "text-green-500", bg: "bg-green-100" };
            case NOTIFICATION_TYPE.TASK_DELETED:
                return { icon: Trash2, color: "text-red-500", bg: "bg-red-100" };
            case NOTIFICATION_TYPE.MENTION:
                return { icon: MessageSquare, color: "text-orange-500", bg: "bg-orange-100" };
            case NOTIFICATION_TYPE.SYSTEM:
                return { icon: Settings2, color: "text-gray-500", bg: "bg-gray-100" };
            default:
                return { icon: Bell, color: "text-gray-500", bg: "bg-gray-100" };
        }
    };

    const handleNotificationClick = async (notification) => {
        if (!notification.read) {
            try {
                await markAsRead(notification.id);
            } catch (err) {
                console.error('Error al marcar como leída:', err);
            }
        }

        // Navegar a la página del log si es una anomalía/log
        if (notification.related_entity_type === 'log' && notification.related_entity_id) {
            navigate(`/logs-activity/${notification.related_entity_id}`);
            return;
        }
    };

    const handleArchive = async (notificationId, e) => {
        e.stopPropagation();
        try {
            await archiveNotification(notificationId);
        } catch (err) {
            console.error('Error al archivar:', err);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Cargando notificaciones...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <p className="text-gray-600">{error}</p>
                </div>
            </div>
        );
    }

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
                                    placeholder="Buscar notificaciones..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="bg-transparent border-none outline-none text-sm w-64"
                                />
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={markAllAsRead}
                            disabled={unreadCount === 0}
                        >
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
                                        className={`px-4 py-2 text-xs font-medium transition-all sm:text-sm ${filtroTipo === tipo
                                                ? "bg-blue-600 text-white"
                                                : "text-gray-600 hover:bg-gray-100"
                                            }`}
                                    >
                                        {tipo === "Todos" ? tipo : NOTIFICATION_TYPE_LABELS[tipo] || tipo}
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
                                        className={`px-4 py-2 text-xs font-medium transition-all sm:text-sm ${filtroEstatus === est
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
                                    <TableHead className="font-semibold text-gray-700 text-xs">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {notificacionesFiltradas.length > 0 ? (
                                    notificacionesFiltradas.map((notification) => {
                                        const iconData = getNotificationIcon(notification.type);
                                        const Icon = iconData.icon;

                                        const isClickable = notification.related_entity_id &&
                                            ['log', 'task'].includes(notification.related_entity_type);

                                        return (
                                            <TableRow
                                                key={notification.id}
                                                onClick={() => handleNotificationClick(notification)}
                                                className={[
                                                    "border-gray-100 transition-colors",
                                                    !notification.read ? 'bg-blue-50/30' : '',
                                                    isClickable
                                                        ? 'cursor-pointer hover:bg-gray-50/50'
                                                        : 'cursor-default hover:bg-transparent',
                                                ].join(' ')}
                                            >
                                                <TableCell className="py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconData.bg}`}>
                                                            <Icon className={`h-5 w-5 ${iconData.color}`} />
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            {!notification.read && (
                                                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                                                            )}
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <p className="font-medium text-gray-900 text-sm">
                                                                        {notification.title}
                                                                    </p>
                                                                </div>
                                                                <p className="text-sm text-gray-600">
                                                                    {notification.description}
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
                                                        {NOTIFICATION_TYPE_LABELS[notification.type] || notification.type}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-gray-600 text-sm">
                                                    {formatDistanceToNow(new Date(notification.created_at), {
                                                        addSuffix: true,
                                                        locale: es
                                                    })}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {!notification.read && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={async (e) => {
                                                                    e.stopPropagation();
                                                                    try {
                                                                        await markAsRead(notification.id);
                                                                    } catch (err) {
                                                                        console.error('Error al marcar como leída:', err);
                                                                    }
                                                                }}
                                                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 text-xs"
                                                            >
                                                                <Check className="w-3 h-3 mr-1" />
                                                                Leída
                                                            </Button>
                                                        )}
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={(e) => handleArchive(notification.id, e)}
                                                            className="text-gray-500 hover:text-gray-700"
                                                        >
                                                            Archivar
                                                        </Button>
                                                    </div>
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

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { notificationsService } from "@/services/notificationsService";
import { NOTIFICATION_TYPE } from "@/constants/tasks";
import { useAuth } from "@/lib/AuthContext";

const NotificationsContext = createContext();

export function NotificationsProvider({ children }) {
  const { user: appUser, loading: authLoading } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * 🚀 Obtener notificaciones del backend
   * Solo cuando ya existe appUser
   */
  const fetchNotifications = useCallback(async (params = {}) => {
    if (!appUser) return; // Evitar peticiones sin usuario

    try {
      setLoading(true);
      setError(null);

      const response = await notificationsService.getAll({
        archived: false,
        ...params
      });

      setNotifications(response.notifications || []);
      setUnreadCount(response.unread_count || 0);
    } catch (err) {
      console.error("Error fetching notifications:", err);
      setError(err.message || "Error al cargar notificaciones");
    } finally {
      setLoading(false);
    }
  }, [appUser]);

  // Crear notificación
  const createNotification = async ({
    title,
    description,
    type = NOTIFICATION_TYPE.SYSTEM,
    related_entity_type = null,
    related_entity_id = null,
  }) => {
    if (!appUser) {
      console.warn("⛔ Ignorado createNotification: appUser aún no está listo.");
      return null;
    }

    try {
      const newNotification = await notificationsService.create({
        title,
        description,
        type,
        related_entity_type,
        related_entity_id,
      });

      setNotifications(prev => [newNotification, ...prev]);
      setUnreadCount(prev => prev + 1);

      return newNotification;
    } catch (err) {
      console.error("Error creating notification:", err);
      throw err;
    }
  };

  /**
   * Marcar como leída
   */
  const markAsRead = async (notificationId) => {
    if (!appUser) return;

    try {
      await notificationsService.markAsRead(notificationId);

      setNotifications(prev =>
        prev.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );

      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Error marking as read:", err);
      throw err;
    }
  };

  /**
   * Marcar todas como leídas
   */
  const markAllAsRead = async () => {
    if (!appUser) return;

    try {
      await notificationsService.markAllAsRead();

      setNotifications(prev =>
        prev.map(n => ({ ...n, read: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Error marking all as read:", err);
      throw err;
    }
  };

  /**
   * Archivar
   */
  const archiveNotification = async (notificationId) => {
    if (!appUser) return;

    try {
      await notificationsService.archive(notificationId);

      const notif = notifications.find(n => n.id === notificationId);

      setNotifications(prev =>
        prev.filter(n => n.id !== notificationId)
      );

      if (notif && !notif.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Error archiving notification:", err);
      throw err;
    }
  };

  /**
   * Borrar
   */
  const deleteNotification = async (notificationId) => {
    if (!appUser) return;

    try {
      await notificationsService.delete(notificationId);

      const notif = notifications.find(n => n.id === notificationId);

      setNotifications(prev =>
        prev.filter(n => n.id !== notificationId)
      );

      if (notif && !notif.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Error deleting notification:", err);
      throw err;
    }
  };

  /**
   * Estilos según el tipo
   */
  const getNotificationStyle = (type) => {
    const styles = {
      [NOTIFICATION_TYPE.TASK_ASSIGNED]: { color: "text-blue-500", bg: "bg-blue-100" },
      [NOTIFICATION_TYPE.TASK_UPDATED]: { color: "text-purple-500", bg: "bg-purple-100" },
      [NOTIFICATION_TYPE.TASK_COMPLETED]: { color: "text-green-500", bg: "bg-green-100" },
      [NOTIFICATION_TYPE.TASK_DELETED]: { color: "text-red-500", bg: "bg-red-100" },
      [NOTIFICATION_TYPE.MENTION]: { color: "text-orange-500", bg: "bg-orange-100" },
      [NOTIFICATION_TYPE.SYSTEM]: { color: "text-gray-500", bg: "bg-gray-100" },
    };

    return styles[type] || styles[NOTIFICATION_TYPE.SYSTEM];
  };

  /**
   * 📌 Cargar notificaciones SOLO cuando appUser ya existe
   */
  useEffect(() => {
    if (!authLoading && appUser) {
      fetchNotifications();
    }
  }, [authLoading, appUser, fetchNotifications]);

  const value = {
    notifications,
    unreadCount,
    loading,
    error,
    createNotification,
    markAsRead,
    markAllAsRead,
    archiveNotification,
    deleteNotification,
    getNotificationStyle,
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error("useNotifications must be used within NotificationsProvider");
  return context;
}

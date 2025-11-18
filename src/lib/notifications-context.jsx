import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { notificationsService } from "@/services/notificationsService";
import { NOTIFICATION_TYPE } from "@/constants/tasks";

const NotificationsContext = createContext();

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Fetch notifications from backend
   */
  const fetchNotifications = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      // Get notifications without archived by default
      const response = await notificationsService.getAll({
        archived: false,
        ...params
      });

      setNotifications(response.notifications || []);
      setUnreadCount(response.unread_count || 0);
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError(err.message || 'Error al cargar notificaciones');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetch only unread count (for polling)
   */
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await notificationsService.getUnreadCount();
      setUnreadCount(response.unread_count || 0);
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  }, []);

  /**
   * Mark notification as read
   */
  const markAsRead = async (notificationId) => {
    try {
      await notificationsService.markAsRead(notificationId);

      // Update local state
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === notificationId
            ? { ...notif, read: true }
            : notif
        )
      );

      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking as read:', err);
      throw err;
    }
  };

  /**
   * Mark all notifications as read
   */
  const markAllAsRead = async () => {
    try {
      await notificationsService.markAllAsRead();

      // Update local state
      setNotifications(prev =>
        prev.map(notif => ({ ...notif, read: true }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all as read:', err);
      throw err;
    }
  };

  /**
   * Archive notification
   */
  const archiveNotification = async (notificationId) => {
    try {
      await notificationsService.archive(notificationId);

      // Remove from local state (since we fetch without archived)
      setNotifications(prev =>
        prev.filter(notif => notif.id !== notificationId)
      );

      // Update unread count if it was unread
      const notification = notifications.find(n => n.id === notificationId);
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Error archiving notification:', err);
      throw err;
    }
  };

  /**
   * Delete notification
   */
  const deleteNotification = async (notificationId) => {
    try {
      await notificationsService.delete(notificationId);

      // Remove from local state
      setNotifications(prev =>
        prev.filter(notif => notif.id !== notificationId)
      );

      // Update unread count if it was unread
      const notification = notifications.find(n => n.id === notificationId);
      if (notification && !notification.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Error deleting notification:', err);
      throw err;
    }
  };

  /**
   * Get notification icon and color based on type
   */
  const getNotificationStyle = (type) => {
    const styles = {
      [NOTIFICATION_TYPE.TASK_ASSIGNED]: {
        color: 'text-blue-500',
        bg: 'bg-blue-100',
      },
      [NOTIFICATION_TYPE.TASK_UPDATED]: {
        color: 'text-purple-500',
        bg: 'bg-purple-100',
      },
      [NOTIFICATION_TYPE.TASK_COMPLETED]: {
        color: 'text-green-500',
        bg: 'bg-green-100',
      },
      [NOTIFICATION_TYPE.TASK_DELETED]: {
        color: 'text-red-500',
        bg: 'bg-red-100',
      },
      [NOTIFICATION_TYPE.MENTION]: {
        color: 'text-orange-500',
        bg: 'bg-orange-100',
      },
      [NOTIFICATION_TYPE.SYSTEM]: {
        color: 'text-gray-500',
        bg: 'bg-gray-100',
      },
    };

    return styles[type] || styles[NOTIFICATION_TYPE.SYSTEM];
  };

  // Load notifications on mount
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Setup polling for unread count every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [fetchUnreadCount]);

  const value = {
    notifications,
    unreadCount,
    loading,
    error,
    fetchNotifications,
    fetchUnreadCount,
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
  if (!context) {
    throw new Error("useNotifications must be used within NotificationsProvider");
  }
  return context;
}

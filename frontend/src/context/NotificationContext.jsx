import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { useAuth } from "./AuthContext";
import api from "../api/axiosClient";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [pushPermission, setPushPermission] = useState(
    () => typeof Notification !== "undefined" ? Notification.permission : "default"
  );
  const [notificationsAvailable, setNotificationsAvailable] = useState(true);
  const permissionRequested = useRef(false);
  // Use refs to avoid stale closures without recreating the callback on every render
  const pushPermissionRef = useRef(pushPermission);
  const notificationsAvailableRef = useRef(notificationsAvailable);
  const userRef = useRef(user);
  useEffect(() => { pushPermissionRef.current = pushPermission; }, [pushPermission]);
  useEffect(() => { notificationsAvailableRef.current = notificationsAvailable; }, [notificationsAvailable]);
  useEffect(() => { userRef.current = user; }, [user]);

  // Stable load function — never recreated, reads from refs
  const loadNotifications = useCallback(async () => {
    if (!userRef.current || !notificationsAvailableRef.current) return;
    try {
      const res = await api.get("/notifications");
      setNotifications((prev) => {
        const newNotifs = res.data;
        newNotifs.forEach((n) => {
          if (!n.read && !prev.find((p) => String(p.id) === String(n.id))) {
            if (pushPermissionRef.current === "granted" && typeof Notification !== "undefined") {
              try {
                new Notification(n.title, { body: n.body, icon: "/favicon.ico", tag: String(n.id) });
              } catch {}
            }
          }
        });
        return newNotifs;
      });
    } catch (err) {
      if (err.response?.status === 403) {
        console.debug("Notifications not available for this user");
        notificationsAvailableRef.current = false;
        setNotificationsAvailable(false);
        return;
      }
      console.error("Failed to load notifications:", err);
    }
  }, []); // stable — no deps needed because we use refs

  // Poll for notifications — only restarts when user changes (login/logout)
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    loadNotifications();
    const interval = setInterval(loadNotifications, 10000);
    return () => clearInterval(interval);
  }, [user, loadNotifications]);

  // Add a local notification (optional fallback)
  const addNotification = useCallback((type, title, body, metadata = {}) => {
    const notif = {
      id: "local_" + Math.random(),
      type, // "message" | "consultation" | "report" | "announcement" | "alert"
      title,
      body,
      metadata,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev].slice(0, 50));

    if (pushPermission === "granted" && typeof Notification !== "undefined") {
      try {
        new Notification(title, { body, icon: "/favicon.ico", tag: String(notif.id) });
      } catch {}
    }
    return notif.id;
  }, [pushPermission]);

  const markRead = useCallback(async (id) => {
    if (String(id).startsWith("local_")) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      return;
    }
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      if (err.response?.status === 403) return;
      console.error("Failed to mark notification as read:", err);
    }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      await api.post("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      if (err.response?.status === 403) return;
      console.error("Failed to mark all notifications as read:", err);
    }
  }, []);

  const clearAll = useCallback(async () => {
    try {
      await api.delete("/notifications/clear");
      setNotifications([]);
    } catch (err) {
      if (err.response?.status === 403) return;
      console.error("Failed to clear notifications:", err);
    }
  }, []);

  // Request browser push permission contextually
  const requestPushPermission = useCallback(async () => {
    if (typeof Notification === "undefined") return;
    if (pushPermission !== "default" || permissionRequested.current) return;
    permissionRequested.current = true;
    try {
      const result = await Notification.requestPermission();
      setPushPermission(result);
    } catch {}
  }, [pushPermission]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markRead,
      markAllRead,
      clearAll,
      pushPermission,
      requestPushPermission,
      notificationsAvailable,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}

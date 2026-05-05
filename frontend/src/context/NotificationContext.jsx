import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as signalR from "@microsoft/signalr";
import { notificationApi } from "../api/notificationApi";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useAuth();
  const effectiveUser = user?.user ?? user;

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const connectionRef = useRef(null);
  const startedRef = useRef(false);

  const isAuthenticated = useMemo(() => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    return !!effectiveUser && !!token;
  }, [effectiveUser]);

  const refreshNotifications = async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      const [items, count] = await Promise.all([
        notificationApi.getNotifications(),
        notificationApi.getUnreadCount(),
      ]);

      setNotifications(Array.isArray(items) ? items : []);
      setUnreadCount(Number(count || 0));
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await notificationApi.markAsRead(id);

      setNotifications((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                isRead: true,
                readAt: item.readAt ?? new Date().toISOString(),
              }
            : item
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
          readAt: item.readAt ?? new Date().toISOString(),
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  useEffect(() => {
    refreshNotifications();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (connectionRef.current) {
        connectionRef.current.stop().catch(() => {});
        connectionRef.current = null;
      }
      startedRef.current = false;
      return;
    }

    if (startedRef.current) return;

    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) return;

    startedRef.current = true;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(notificationApi.hubUrl, {
        accessTokenFactory: () =>
          localStorage.getItem("token") ||
          sessionStorage.getItem("token") ||
          "",
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();

    connection.on("notificationReceived", (notification) => {
      setNotifications((prev) => {
        const exists = prev.some((item) => item.id === notification.id);
        if (exists) return prev;
        return [notification, ...prev];
      });
    });

    connection.on("notificationUnreadCountChanged", (count) => {
      setUnreadCount(Number(count || 0));
    });

    connection.onreconnected(() => {
      refreshNotifications();
    });

    connection.onclose((error) => {
      if (error) {
        console.warn("Notification hub closed:", error);
      }
      startedRef.current = false;
    });

    connectionRef.current = connection;

    const startConnection = async () => {
      try {
        if (connection.state === signalR.HubConnectionState.Disconnected) {
          await connection.start();
          console.log("Notification hub connected");
        }
      } catch (err) {
        const message = String(err?.message || err || "");

        if (
          message.includes("stopped during negotiation") ||
          message.includes("AbortError")
        ) {
          return;
        }

        console.error("Notification hub connection failed:", err);
        startedRef.current = false;
      }
    };

    startConnection();

    return () => {
      const currentConnection = connectionRef.current;
      connectionRef.current = null;
      startedRef.current = false;

      if (currentConnection) {
        currentConnection.stop().catch(() => {});
      }
    };
  }, [isAuthenticated]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error("useNotifications must be used inside NotificationProvider");
  }

  return context;
};
import { useState, useEffect, useCallback } from "react";
import { Task } from "@/types/task";

interface UseNotificationsReturn {
  permission: NotificationPermission | "unsupported";
  requestPermission: () => Promise<boolean>;
  sendNotification: (title: string, options?: NotificationOptions) => void;
  isSupported: boolean;
}

export function useNotifications(): UseNotificationsReturn {
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  
  const isSupported = typeof window !== "undefined" && "Notification" in window;

  useEffect(() => {
    if (isSupported) {
      setPermission(Notification.permission);
    } else {
      setPermission("unsupported");
    }
  }, [isSupported]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) return false;
    
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result === "granted";
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      return false;
    }
  }, [isSupported]);

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (!isSupported || permission !== "granted") return;
    
    try {
      const notification = new Notification(title, {
        icon: "/favicon.ico",
        badge: "/favicon.ico",
        dir: "rtl",
        lang: "ar",
        ...options,
      });

      // Auto close after 5 seconds
      setTimeout(() => notification.close(), 5000);

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch (error) {
      console.error("Error sending notification:", error);
    }
  }, [isSupported, permission]);

  return {
    permission,
    requestPermission,
    sendNotification,
    isSupported,
  };
}

// Priority-based notification messages
export const getNotificationMessage = (task: Task, minutesLeft: number): { title: string; body: string } => {
  const priorityLabels = {
    urgent: "🔥 عاجل",
    important: "⭐ مهم", 
    later: "🕐 لاحقاً",
  };

  if (minutesLeft <= 0) {
    return {
      title: `${priorityLabels[task.priority]} - حان الوقت!`,
      body: task.title,
    };
  } else if (minutesLeft <= 5) {
    return {
      title: `${priorityLabels[task.priority]} - ${minutesLeft} دقائق متبقية`,
      body: task.title,
    };
  } else if (minutesLeft <= 15) {
    return {
      title: `${priorityLabels[task.priority]} - ${minutesLeft} دقيقة متبقية`,
      body: task.title,
    };
  } else if (minutesLeft <= 30) {
    return {
      title: `تذكير: ${task.title}`,
      body: `متبقي ${minutesLeft} دقيقة`,
    };
  } else {
    return {
      title: `تذكير مسبق: ${task.title}`,
      body: `متبقي ${Math.round(minutesLeft / 60)} ساعة`,
    };
  }
};

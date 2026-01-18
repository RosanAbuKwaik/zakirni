import { useEffect, useRef, useCallback } from "react";
import { Task } from "@/types/task";
import { useNotifications, getNotificationMessage } from "./use-notifications";

interface UseTaskRemindersProps {
  tasks: Task[];
  doNotDisturb: boolean;
}

export function useTaskReminders({ tasks, doNotDisturb }: UseTaskRemindersProps) {
  const { permission, sendNotification, requestPermission, isSupported } = useNotifications();
  const notifiedTasksRef = useRef<Set<string>>(new Set());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Get reminder intervals based on priority (in minutes)
  const getReminderIntervals = (priority: Task["priority"]): number[] => {
    switch (priority) {
      case "urgent":
        return [60, 30, 15, 5, 0]; // More frequent reminders
      case "important":
        return [30, 15, 5, 0];
      case "later":
        return [15, 0]; // Less frequent
      default:
        return [15, 0];
    }
  };

  const checkTasksForReminders = useCallback(() => {
    if (permission !== "granted") return;

    const now = new Date();
    const today = now.toDateString();

    tasks.forEach((task) => {
      // Skip completed tasks or tasks without due time
      if (task.completed || !task.dueTime) return;

      // Skip non-urgent tasks in do not disturb mode
      if (doNotDisturb && task.priority !== "urgent") return;

      // Parse due time
      const [hours, minutes] = task.dueTime.split(":").map(Number);
      const dueDate = new Date();
      dueDate.setHours(hours, minutes, 0, 0);

      // Skip if due time has passed by more than 5 minutes
      const diffMinutes = Math.round((dueDate.getTime() - now.getTime()) / (1000 * 60));
      if (diffMinutes < -5) return;

      // Check reminder intervals
      const intervals = getReminderIntervals(task.priority);
      
      for (const interval of intervals) {
        const notificationKey = `${task.id}-${interval}`;
        
        // Skip if already notified for this interval
        if (notifiedTasksRef.current.has(notificationKey)) continue;

        // Check if we're within 1 minute of the reminder interval
        if (Math.abs(diffMinutes - interval) <= 1) {
          const { title, body } = getNotificationMessage(task, diffMinutes);
          
          sendNotification(title, {
            body,
            tag: task.id,
          });

          notifiedTasksRef.current.add(notificationKey);
          break; // Only one notification per check
        }
      }
    });
  }, [tasks, doNotDisturb, permission, sendNotification]);

  // Request permission on mount
  useEffect(() => {
    if (isSupported && permission === "default") {
      // Delay permission request to avoid blocking initial render
      const timer = setTimeout(() => {
        requestPermission();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isSupported, permission, requestPermission]);

  // Set up interval to check tasks
  useEffect(() => {
    if (permission !== "granted") return;

    // Check immediately
    checkTasksForReminders();

    // Then check every 30 seconds
    intervalRef.current = setInterval(checkTasksForReminders, 30000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [permission, checkTasksForReminders]);

  // Reset notified tasks when tasks change significantly
  useEffect(() => {
    const currentTaskIds = new Set(tasks.map((t) => t.id));
    
    // Clean up notifications for deleted tasks
    notifiedTasksRef.current.forEach((key) => {
      const taskId = key.split("-")[0];
      if (!currentTaskIds.has(taskId)) {
        notifiedTasksRef.current.delete(key);
      }
    });
  }, [tasks]);

  return {
    permission,
    requestPermission,
    isSupported,
  };
}

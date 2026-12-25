import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Task, TaskPriority, TaskRecurrence } from "@/types/task";
import { toast } from "sonner";

const priorityPoints: Record<TaskPriority, number> = {
  urgent: 30,
  important: 20,
  later: 10,
};

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formattedTasks: Task[] = (data || []).map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description || undefined,
        priority: t.priority as TaskPriority,
        dueDate: t.due_date ? new Date(t.due_date) : undefined,
        dueTime: t.due_time || undefined,
        recurrence: t.recurrence as TaskRecurrence || undefined,
        completed: t.completed ?? false,
        createdAt: new Date(t.created_at),
        points: t.points ?? 10,
      }));

      setTasks(formattedTasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      toast.error("خطأ في تحميل المهام");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async (taskData: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueTime?: string;
    recurrence?: TaskRecurrence;
    assignToPartner?: boolean;
  }): Promise<boolean> => {
    if (!user) return false;

    try {
      // If assigning to partner, get partner ID
      let assignedTo: string | null = null;
      if (taskData.assignToPartner) {
        const { data: partnerId } = await supabase.rpc("get_partner_id", { _user_id: user.id });
        if (partnerId) assignedTo = partnerId;
      }

      const { data, error } = await supabase
        .from("tasks")
        .insert({
          user_id: user.id,
          title: taskData.title,
          description: taskData.description,
          priority: taskData.priority,
          due_time: taskData.dueTime,
          recurrence: taskData.recurrence || null,
          points: priorityPoints[taskData.priority],
          assigned_to: assignedTo,
        })
        .select()
        .single();

      if (error) throw error;

      const newTask: Task = {
        id: data.id,
        title: data.title,
        description: data.description || undefined,
        priority: data.priority as TaskPriority,
        dueTime: data.due_time || undefined,
        recurrence: data.recurrence as TaskRecurrence || undefined,
        completed: data.completed ?? false,
        createdAt: new Date(data.created_at),
        points: data.points ?? 10,
      };

      setTasks((prev) => [newTask, ...prev]);
      toast.success("تمت إضافة المهمة بنجاح!");
      return true;
    } catch (error) {
      console.error("Error adding task:", error);
      toast.error("خطأ في إضافة المهمة");
      return false;
    }
  };

  const updateTask = async (taskId: string, updates: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueTime?: string;
    recurrence?: TaskRecurrence;
  }) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("tasks")
        .update({
          title: updates.title,
          description: updates.description,
          priority: updates.priority,
          due_time: updates.dueTime,
          recurrence: updates.recurrence || null,
          points: priorityPoints[updates.priority],
        })
        .eq("id", taskId)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;

      const updatedTask: Task = {
        id: data.id,
        title: data.title,
        description: data.description || undefined,
        priority: data.priority as TaskPriority,
        dueDate: data.due_date ? new Date(data.due_date) : undefined,
        dueTime: data.due_time || undefined,
        recurrence: data.recurrence as TaskRecurrence || undefined,
        completed: data.completed ?? false,
        createdAt: new Date(data.created_at),
        points: data.points ?? 10,
      };

      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? updatedTask : t))
      );
      toast.success("تم تحديث المهمة بنجاح!");
    } catch (error) {
      console.error("Error updating task:", error);
      toast.error("خطأ في تحديث المهمة");
      throw error;
    }
  };

  const addMultipleTasks = async (tasksData: Array<{
    title: string;
    description?: string;
    priority: TaskPriority;
    dueTime?: string;
    recurrence?: TaskRecurrence;
  }>) => {
    if (!user || tasksData.length === 0) return;

    try {
      const tasksToInsert = tasksData.map(task => ({
        user_id: user.id,
        title: task.title,
        description: task.description,
        priority: task.priority,
        due_time: task.dueTime,
        recurrence: task.recurrence || null,
        points: priorityPoints[task.priority],
      }));

      const { data, error } = await supabase
        .from("tasks")
        .insert(tasksToInsert)
        .select();

      if (error) throw error;

      const newTasks: Task[] = (data || []).map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description || undefined,
        priority: t.priority as TaskPriority,
        dueTime: t.due_time || undefined,
        recurrence: t.recurrence as TaskRecurrence || undefined,
        completed: t.completed ?? false,
        createdAt: new Date(t.created_at),
        points: t.points ?? 10,
      }));

      setTasks((prev) => [...newTasks, ...prev]);
    } catch (error) {
      console.error("Error adding multiple tasks:", error);
      toast.error("خطأ في إضافة المهام");
      throw error;
    }
  };

  const completeTask = async (id: string) => {
    if (!user) return;

    const task = tasks.find((t) => t.id === id);
    if (!task || task.completed) return;

    try {
      const { error } = await supabase
        .from("tasks")
        .update({ completed: true })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: true } : t))
      );

      // Update profile stats
      await updateProfileStats(task.points);
      
      toast.success(`+${task.points} نقطة! 🎉`);
    } catch (error) {
      console.error("Error completing task:", error);
      toast.error("خطأ في إتمام المهمة");
    }
  };

  const deleteTask = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("tasks")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast.success("تم حذف المهمة");
    } catch (error) {
      console.error("Error deleting task:", error);
      toast.error("خطأ في حذف المهمة");
    }
  };

  const updateProfileStats = async (pointsEarned: number) => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profile) return;

      const today = new Date().toISOString().split("T")[0];
      const lastActivity = profile.last_activity_date;
      
      let newStreak = profile.streak;
      let completedToday = profile.completed_today;

      if (lastActivity === today) {
        completedToday += 1;
      } else {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];
        
        if (lastActivity === yesterdayStr) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
        completedToday = 1;
      }

      const newTotalPoints = profile.total_points + pointsEarned;
      const newLevel = Math.floor(newTotalPoints / 100) + 1;
      const newChestProgress = ((profile as any).chest_progress ?? 0) + 1;

      await supabase
        .from("profiles")
        .update({
          total_points: newTotalPoints,
          completed_today: completedToday,
          streak: newStreak,
          level: newLevel,
          last_activity_date: today,
          chest_progress: newChestProgress,
        })
        .eq("user_id", user.id);
    } catch (error) {
      console.error("Error updating profile stats:", error);
    }
  };

  return {
    tasks,
    loading,
    addTask,
    updateTask,
    addMultipleTasks,
    completeTask,
    deleteTask,
    refetch: fetchTasks,
  };
}

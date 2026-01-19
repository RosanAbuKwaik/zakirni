import { useState, useMemo } from "react";
import { Task, TaskPriority, UserStats } from "@/types/task";
import { Header } from "@/components/Header";
import { StatsCard } from "@/components/StatsCard";
import { TaskCard } from "@/components/TaskCard";
import { AddTaskModal } from "@/components/AddTaskModal";
import { DailySummaryModal } from "@/components/DailySummaryModal";
import { EmptyState } from "@/components/EmptyState";
import { FloatingButton } from "@/components/FloatingButton";
import { Flame, Star, Clock, BarChart3 } from "lucide-react";
import { useTaskReminders } from "@/hooks/use-task-reminders";
import { Button } from "@/components/ui/button";

const priorityOrder: Record<TaskPriority, number> = {
  urgent: 0,
  important: 1,
  later: 2,
};

const priorityPoints: Record<TaskPriority, number> = {
  urgent: 30,
  important: 20,
  later: 10,
};

const initialTasks: Task[] = [
  {
    id: "1",
    title: "تسليم المشروع النهائي",
    description: "مراجعة الكود وتجهيز العرض التقديمي",
    priority: "urgent",
    dueTime: "14:00",
    completed: false,
    createdAt: new Date(),
    points: 30,
  },
  {
    id: "2",
    title: "اجتماع فريق العمل",
    description: "مناقشة خطة الأسبوع القادم",
    priority: "important",
    dueTime: "16:30",
    completed: false,
    createdAt: new Date(),
    points: 20,
  },
  {
    id: "3",
    title: "قراءة كتاب جديد",
    priority: "later",
    completed: false,
    createdAt: new Date(),
    points: 10,
  },
];

export default function Index() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [doNotDisturb, setDoNotDisturb] = useState(false);
  const [stats, setStats] = useState<UserStats>({
    totalPoints: 125,
    completedToday: 2,
    streak: 5,
    level: 3,
  });

  // Enable smart notifications
  const { permission, requestPermission, isSupported } = useTaskReminders({
    tasks,
    doNotDisturb,
  });

  // Sort tasks by priority
  const sortedTasks = useMemo(() => {
    return [...tasks]
      .filter(t => !t.completed)
      .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }, [tasks]);

  const completedTasks = useMemo(() => {
    return tasks.filter(t => t.completed);
  }, [tasks]);

  const handleAddTask = (taskData: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueTime?: string;
  }) => {
    const newTask: Task = {
      id: Date.now().toString(),
      ...taskData,
      completed: false,
      createdAt: new Date(),
      points: priorityPoints[taskData.priority],
    };
    setTasks(prev => [...prev, newTask]);
  };

  const handleCompleteTask = (id: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id && !task.completed) {
        // Award points
        setStats(s => ({
          ...s,
          totalPoints: s.totalPoints + task.points,
          completedToday: s.completedToday + 1,
          level: Math.floor((s.totalPoints + task.points) / 100) + 1,
        }));
        return { ...task, completed: true };
      }
      return task;
    }));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const tasksByPriority = {
    urgent: sortedTasks.filter(t => t.priority === "urgent"),
    important: sortedTasks.filter(t => t.priority === "important"),
    later: sortedTasks.filter(t => t.priority === "later"),
  };

  return (
    <div className="min-h-screen pb-24">
      <Header 
        doNotDisturb={doNotDisturb} 
        onToggleDND={() => setDoNotDisturb(!doNotDisturb)}
        notificationPermission={permission}
        onRequestNotificationPermission={requestPermission}
        isNotificationSupported={isSupported}
      />

      <main className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Stats Sidebar */}
          <div className="lg:col-span-1">
            <StatsCard stats={stats} />
            
            {/* Quick Stats */}
            <div className="mt-4 gradient-card rounded-2xl border border-border p-4 shadow-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold">ملخص المهام</h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setIsSummaryOpen(true)}
                  className="text-primary hover:text-primary/80"
                >
                  <BarChart3 className="w-4 h-4 ml-1" />
                  التفاصيل
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-urgent" />
                    عاجل
                  </span>
                  <span className="font-bold text-urgent">{tasksByPriority.urgent.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-important" />
                    مهم
                  </span>
                  <span className="font-bold text-important">{tasksByPriority.important.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-later" />
                    لاحقاً
                  </span>
                  <span className="font-bold text-later">{tasksByPriority.later.length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tasks Area */}
          <div className="lg:col-span-2 space-y-6">
            {sortedTasks.length === 0 ? (
              <EmptyState onAddTask={() => setIsModalOpen(true)} />
            ) : (
              <>
                {/* Urgent Tasks */}
                {tasksByPriority.urgent.length > 0 && (
                  <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-urgent">
                      <Flame className="w-5 h-5" />
                      المهام العاجلة
                    </h2>
                    <div className="space-y-3">
                      {tasksByPriority.urgent.map((task, i) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onComplete={handleCompleteTask}
                          onDelete={handleDeleteTask}
                          index={i}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Important Tasks */}
                {tasksByPriority.important.length > 0 && (
                  <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-important">
                      <Star className="w-5 h-5" />
                      المهام المهمة
                    </h2>
                    <div className="space-y-3">
                      {tasksByPriority.important.map((task, i) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onComplete={handleCompleteTask}
                          onDelete={handleDeleteTask}
                          index={i}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Later Tasks */}
                {tasksByPriority.later.length > 0 && (
                  <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-later">
                      <Clock className="w-5 h-5" />
                      لاحقاً
                    </h2>
                    <div className="space-y-3">
                      {tasksByPriority.later.map((task, i) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onComplete={handleCompleteTask}
                          onDelete={handleDeleteTask}
                          index={i}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Completed Tasks */}
                {completedTasks.length > 0 && (
                  <section>
                    <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-success">
                      ✓ المهام المنجزة ({completedTasks.length})
                    </h2>
                    <div className="space-y-3 opacity-60">
                      {completedTasks.map((task, i) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onComplete={handleCompleteTask}
                          onDelete={handleDeleteTask}
                          index={i}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <FloatingButton onClick={() => setIsModalOpen(true)} />
      
      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddTask}
      />
      
      <DailySummaryModal
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        tasks={tasks}
        stats={stats}
      />
    </div>
  );
}

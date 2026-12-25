import { useState, useEffect } from "react";
import { X, Flame, Star, Clock, Plus, Repeat, Users } from "lucide-react";
import { TaskPriority, TaskRecurrence } from "@/types/task";
import { cn } from "@/lib/utils";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { VoiceInputButton } from "./VoiceInputButton";

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (task: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueTime?: string;
    recurrence?: TaskRecurrence;
    assignToPartner?: boolean;
  }) => Promise<boolean>;
  hasPartner?: boolean;
  partnerName?: string | null;
}

const recurrenceOptions: { value: TaskRecurrence; label: string }[] = [
  { value: null, label: "بدون تكرار" },
  { value: "daily", label: "يومياً" },
  { value: "weekly", label: "أسبوعياً" },
  { value: "monthly", label: "شهرياً" },
];

const priorities: { value: TaskPriority; label: string; icon: React.ReactNode; color: string }[] = [
  { value: "urgent", label: "عاجل", icon: <Flame className="w-5 h-5" />, color: "bg-urgent text-urgent-foreground" },
  { value: "important", label: "مهم", icon: <Star className="w-5 h-5" />, color: "bg-important text-important-foreground" },
  { value: "later", label: "لاحقاً", icon: <Clock className="w-5 h-5" />, color: "bg-later text-later-foreground" },
];

export function AddTaskModal({ isOpen, onClose, onAdd, hasPartner, partnerName }: AddTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("important");
  const [dueTime, setDueTime] = useState("");
  const [recurrence, setRecurrence] = useState<TaskRecurrence>(null);
  const [assignToPartner, setAssignToPartner] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeField, setActiveField] = useState<"title" | "description">("title");

  const {
    isListening,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
  } = useSpeechRecognition();

  // Update the active field with final transcript
  useEffect(() => {
    if (transcript) {
      if (activeField === "title") {
        setTitle(transcript);
      } else {
        setDescription(transcript);
      }
    }
  }, [transcript, activeField]);

  // Show interim results in real-time (visual feedback only)
  const displayTitle = activeField === "title" && isListening && interimTranscript 
    ? (transcript ? transcript + " " + interimTranscript : interimTranscript)
    : title;
    
  const displayDescription = activeField === "description" && isListening && interimTranscript
    ? (transcript ? transcript + " " + interimTranscript : interimTranscript)
    : description;

  // Reset when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetTranscript();
    }
  }, [isOpen, resetTranscript]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || isSaving) return;
    
    setIsSaving(true);
    const saved = await onAdd({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueTime: dueTime || undefined,
      recurrence: recurrence || undefined,
      assignToPartner: hasPartner ? assignToPartner : undefined,
    });
    setIsSaving(false);
    // Stay open with the text so the user can try again. onAdd already showed the error.
    if (!saved) return;
    
    setTitle("");
    setDescription("");
    setPriority("important");
    setDueTime("");
    setRecurrence(null);
    setAssignToPartner(false);
    onClose();
  };

  const handleVoiceStart = (field: "title" | "description") => {
    setActiveField(field);
    resetTranscript();
    startListening();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md gradient-card rounded-2xl border border-border p-6 shadow-card animate-scale-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-lg hover:bg-muted transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold mb-6 text-gradient-gold">مهمة جديدة</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">عنوان المهمة</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={displayTitle}
                onChange={(e) => setTitle(e.target.value)}
                onFocus={() => setActiveField("title")}
                placeholder="مثال: إنهاء تقرير العمل"
                className={cn(
                  "flex-1 px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all",
                  isListening && activeField === "title" && "border-urgent ring-2 ring-urgent/20"
                )}
                autoFocus
              />
              <VoiceInputButton
                isListening={isListening && activeField === "title"}
                isSupported={isSupported}
                onStart={() => handleVoiceStart("title")}
                onStop={stopListening}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">الوصف (اختياري)</label>
            <div className="flex gap-2">
              <textarea
                value={displayDescription}
                onChange={(e) => setDescription(e.target.value)}
                onFocus={() => setActiveField("description")}
                placeholder="تفاصيل إضافية..."
                rows={2}
                className={cn(
                  "flex-1 px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none",
                  isListening && activeField === "description" && "border-urgent ring-2 ring-urgent/20"
                )}
              />
              <VoiceInputButton
                isListening={isListening && activeField === "description"}
                isSupported={isSupported}
                onStart={() => handleVoiceStart("description")}
                onStop={stopListening}
                className="self-start"
              />
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium mb-3">الأولوية</label>
            <div className="flex gap-2">
              {priorities.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all",
                    priority === p.value
                      ? p.color
                      : "bg-muted hover:bg-muted/80 text-muted-foreground"
                  )}
                >
                  {p.icon}
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-medium mb-2">الوقت (اختياري)</label>
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>

          {/* Recurrence */}
          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Repeat className="w-4 h-4" />
              التكرار
            </label>
            <div className="flex gap-2 flex-wrap">
              {recurrenceOptions.map((option) => (
                <button
                  key={option.value ?? "none"}
                  type="button"
                  onClick={() => setRecurrence(option.value)}
                  className={cn(
                    "px-4 py-2 rounded-xl font-medium transition-all",
                    recurrence === option.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80 text-muted-foreground"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Assign to Partner */}
          {hasPartner && (
            <div>
              <button
                type="button"
                onClick={() => setAssignToPartner(!assignToPartner)}
                className={cn(
                  "w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all",
                  assignToPartner
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted hover:bg-muted/80 text-muted-foreground"
                )}
              >
                <Users className="w-5 h-5" />
                {assignToPartner
                  ? `سيتم تعيينها لـ ${partnerName || "الشريك"}`
                  : `تعيين لـ ${partnerName || "الشريك"}`}
              </button>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={!title.trim() || isSaving}
            className="w-full py-4 rounded-xl gradient-gold text-primary-foreground font-bold text-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-gold"
          >
            <Plus className="w-5 h-5" />
            إضافة المهمة
          </button>
        </form>
      </div>
    </div>
  );
}

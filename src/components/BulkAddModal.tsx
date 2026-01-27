import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TaskPriority } from "@/types/task";
import { Loader2, ListPlus, Mic, MicOff } from "lucide-react";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface BulkAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMultiple: (tasks: Array<{
    title: string;
    priority: TaskPriority;
    dueTime?: string;
  }>) => Promise<void>;
}

export function BulkAddModal({ isOpen, onClose, onAddMultiple }: BulkAddModalProps) {
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parsedTasks, setParsedTasks] = useState<Array<{
    title: string;
    priority: TaskPriority;
    dueTime?: string;
  }>>([]);
  const [isParsing, setIsParsing] = useState(false);

  const {
    isListening,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
  } = useSpeechRecognition({ language: "ar-SA" });

  // Update input from voice
  if (!isListening && transcript) {
    setInput(prev => prev ? prev + "\n" + transcript : transcript);
    resetTranscript();
  }

  const parseInput = async () => {
    const lines = input.split("\n").filter(line => line.trim());
    if (lines.length === 0) return;

    setIsParsing(true);
    const parsed: Array<{ title: string; priority: TaskPriority; dueTime?: string }> = [];

    for (const line of lines) {
      try {
        const { data, error } = await supabase.functions.invoke("parse-task-input", {
          body: { input: line.trim() },
        });

        if (error) {
          parsed.push({ title: line.trim(), priority: "important" });
        } else {
          parsed.push({
            title: data.title,
            priority: data.priority || "important",
            dueTime: data.dueTime,
          });
        }
      } catch {
        parsed.push({ title: line.trim(), priority: "important" });
      }
    }

    setParsedTasks(parsed);
    setIsParsing(false);
  };

  const handleSubmit = async () => {
    if (parsedTasks.length === 0) {
      await parseInput();
      return;
    }

    setIsSubmitting(true);
    try {
      await onAddMultiple(parsedTasks);
      toast.success(`تم إضافة ${parsedTasks.length} مهام!`);
      handleClose();
    } catch (err) {
      console.error("Bulk add error:", err);
      toast.error("خطأ في إضافة المهام");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setInput("");
    setParsedTasks([]);
    resetTranscript();
    onClose();
  };

  const toggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const displayValue = isListening ? (input + (interimTranscript ? "\n" + interimTranscript : "")) : input;
  const lines = input.split("\n").filter(line => line.trim());

  const priorityLabels: Record<TaskPriority, string> = {
    urgent: "عاجل",
    important: "مهم",
    later: "لاحقاً",
  };

  const priorityColors: Record<TaskPriority, string> = {
    urgent: "text-urgent",
    important: "text-important",
    later: "text-later",
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ListPlus className="w-5 h-5" />
            إضافة مهام متعددة
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            اكتب أو الصق قائمة المهام (مهمة واحدة في كل سطر)
          </p>

          <div className="relative">
            <Textarea
              value={displayValue}
              onChange={(e) => {
                setInput(e.target.value);
                setParsedTasks([]);
              }}
              placeholder={`اجتماع مع الفريق\nمراجعة التقرير\nإرسال الإيميلات`}
              rows={6}
              className="resize-none pr-12"
              disabled={isSubmitting}
            />
            
            {isSupported && (
              <button
                type="button"
                onClick={toggleVoice}
                className={cn(
                  "absolute top-2 left-2 p-2 rounded-lg transition-all",
                  isListening
                    ? "bg-urgent text-urgent-foreground animate-pulse"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Parsed Tasks Preview */}
          {parsedTasks.length > 0 && (
            <div className="space-y-2 border rounded-lg p-3 bg-muted/50">
              <p className="text-sm font-medium">المهام المستخرجة:</p>
              {parsedTasks.map((task, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span>{task.title}</span>
                  <div className="flex items-center gap-2">
                    {task.dueTime && (
                      <span className="text-muted-foreground">{task.dueTime}</span>
                    )}
                    <span className={priorityColors[task.priority]}>
                      {priorityLabels[task.priority]}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">
              {lines.length} مهام
            </span>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
                إلغاء
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={isSubmitting || isParsing || lines.length === 0}
              >
                {isSubmitting || isParsing ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    {isParsing ? "جاري التحليل..." : "جاري الإضافة..."}
                  </>
                ) : parsedTasks.length > 0 ? (
                  `إضافة ${parsedTasks.length} مهام`
                ) : (
                  "تحليل وإضافة"
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState, useCallback } from "react";
import { Mic, MicOff, Send, Flame, Star, Clock, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TaskPriority } from "@/types/task";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface QuickAddBarProps {
  onAdd: (taskData: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueTime?: string;
  }) => Promise<boolean>;
}

export function QuickAddBar({ onAdd }: QuickAddBarProps) {
  const [input, setInput] = useState("");
  const [selectedPriority, setSelectedPriority] = useState<TaskPriority>("important");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isParsing, setIsParsing] = useState(false);

  const {
    isListening,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
    error,
  } = useSpeechRecognition({ language: "ar-SA" });

  // Update input when speech transcript changes
  const handleVoiceResult = useCallback(() => {
    if (transcript) {
      setInput(transcript);
      resetTranscript();
    }
  }, [transcript, resetTranscript]);

  // Apply voice result when listening stops
  if (!isListening && transcript) {
    handleVoiceResult();
  }

  const parseAndSubmit = async (text: string) => {
    if (!text.trim()) return;

    setIsParsing(true);
    try {
      // Try smart parsing
      const { data, error } = await supabase.functions.invoke("parse-task-input", {
        body: { input: text.trim() },
      });

      if (error) {
        console.error("Parse error:", error);
        // Fallback: use input as-is
        await submitTask(text.trim(), selectedPriority);
      } else {
        await submitTask(data.title, data.priority || selectedPriority, data.dueTime);
      }
    } catch (err) {
      console.error("Parse error:", err);
      // Fallback: use input as-is
      await submitTask(text.trim(), selectedPriority);
    } finally {
      setIsParsing(false);
    }
  };

  const submitTask = async (title: string, priority: TaskPriority, dueTime?: string) => {
    setIsSubmitting(true);
    try {
      const saved = await onAdd({ title, priority, dueTime });
      // Keep the text so the user can try again. onAdd already showed the error.
      if (!saved) return;
      setInput("");
      setSelectedPriority("important");
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("خطأ في إضافة المهمة");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const textToSubmit = input.trim() || transcript.trim();
    if (textToSubmit) {
      parseAndSubmit(textToSubmit);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const toggleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const displayValue = isListening ? (interimTranscript || transcript || input) : input;
  const isLoading = isSubmitting || isParsing;

  const priorities: { value: TaskPriority; icon: React.ReactNode; label: string; color: string }[] = [
    { value: "urgent", icon: <Flame className="w-4 h-4" />, label: "عاجل", color: "text-urgent" },
    { value: "important", icon: <Star className="w-4 h-4" />, label: "مهم", color: "text-important" },
    { value: "later", icon: <Clock className="w-4 h-4" />, label: "لاحقاً", color: "text-later" },
  ];

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="gradient-card rounded-2xl border border-border p-3 shadow-card">
        <div className="flex items-center gap-2">
          {/* Voice Button */}
          <button
            type="button"
            onClick={toggleVoice}
            disabled={!isSupported || isLoading}
            className={cn(
              "p-3 rounded-xl transition-all duration-300 flex-shrink-0",
              isListening
                ? "bg-urgent text-urgent-foreground animate-pulse shadow-lg"
                : "bg-primary/10 text-primary hover:bg-primary/20",
              !isSupported && "opacity-50 cursor-not-allowed"
            )}
            title={isListening ? "إيقاف التسجيل" : "ابدأ التسجيل الصوتي"}
          >
            {isListening ? (
              <div className="relative">
                <Mic className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping" />
              </div>
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>

          {/* Input Field */}
          <Input
            id="quick-add-input"
            value={displayValue}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? "استمع..." : "أضف مهمة سريعة... (اكتب أو تحدث)"}
            disabled={isLoading}
            className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 text-base"
          />

          {/* Priority Buttons */}
          <div className="hidden sm:flex items-center gap-1">
            {priorities.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setSelectedPriority(p.value)}
                className={cn(
                  "p-2 rounded-lg transition-all",
                  selectedPriority === p.value
                    ? `${p.color} bg-current/10 ring-2 ring-current/30`
                    : "text-muted-foreground hover:text-foreground"
                )}
                title={p.label}
              >
                {p.icon}
              </button>
            ))}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            size="icon"
            disabled={isLoading || (!displayValue.trim())}
            className="rounded-xl flex-shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>

        {/* Error Display */}
        {error && (
          <p className="text-sm text-destructive mt-2 px-2">{error}</p>
        )}

        {/* Mobile Priority Buttons */}
        <div className="flex sm:hidden items-center gap-2 mt-3 justify-center">
          {priorities.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setSelectedPriority(p.value)}
              className={cn(
                "flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-all",
                selectedPriority === p.value
                  ? `${p.color} bg-current/10 ring-2 ring-current/30`
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {p.icon}
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}

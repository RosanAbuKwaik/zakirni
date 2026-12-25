import { useState, useEffect } from "react";
import { Mic, MicOff, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { supabase } from "@/integrations/supabase/client";
import { TaskPriority } from "@/types/task";
import { toast } from "sonner";

interface FloatingVoiceButtonProps {
  onAdd: (taskData: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueTime?: string;
  }) => Promise<boolean>;
}

export function FloatingVoiceButton({ onAdd }: FloatingVoiceButtonProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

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

  // Auto-submit when speech ends with a transcript
  useEffect(() => {
    if (!isListening && transcript && !isSubmitting) {
      handleSubmit(transcript);
    }
  }, [isListening, transcript]);

  const handleSubmit = async (text: string) => {
    if (!text.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setShowPreview(true);

    try {
      // Try smart parsing
      const { data, error: parseError } = await supabase.functions.invoke("parse-task-input", {
        body: { input: text.trim() },
      });

      let saved: boolean;
      if (parseError) {
        console.error("Parse error:", parseError);
        saved = await onAdd({ title: text.trim(), priority: "important" });
      } else {
        saved = await onAdd({
          title: data.title,
          priority: data.priority || "important",
          dueTime: data.dueTime,
        });
      }

      // onAdd already showed the error.
      if (!saved) return;

      toast.success("تمت إضافة المهمة!");
      resetTranscript();
    } catch (err) {
      console.error("Submit error:", err);
      toast.error("خطأ في إضافة المهمة");
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setShowPreview(false), 2000);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      startListening();
      setShowPreview(true);
    }
  };

  const cancelRecording = () => {
    stopListening();
    resetTranscript();
    setShowPreview(false);
  };

  if (!isSupported) return null;

  const displayText = interimTranscript || transcript;
  const isProcessing = isSubmitting;

  return (
    <>
      {/* Preview Bubble */}
      {showPreview && (displayText || isProcessing) && (
        <div className="fixed bottom-24 right-6 max-w-xs z-50 animate-in slide-in-from-bottom-2">
          <div className="gradient-card rounded-2xl border border-border p-4 shadow-lg">
            <div className="flex items-start gap-2">
              <div className="flex-1">
                {isProcessing ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري الإضافة...</span>
                  </div>
                ) : (
                  <p className="text-sm">
                    {displayText || "استمع..."}
                  </p>
                )}
              </div>
              {!isProcessing && (
                <button
                  onClick={cancelRecording}
                  className="p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {error && (
              <p className="text-xs text-destructive mt-2">{error}</p>
            )}
          </div>
        </div>
      )}

      {/* Floating Voice Button */}
      <button
        onClick={toggleListening}
        disabled={isProcessing}
        className={cn(
          "fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-lg z-50 transition-all duration-300",
          isListening
            ? "bg-urgent text-urgent-foreground animate-pulse scale-110"
            : "bg-primary text-primary-foreground hover:scale-105",
          isProcessing && "opacity-50 cursor-not-allowed"
        )}
      >
        {isProcessing ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : isListening ? (
          <div className="relative">
            <Mic className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping" />
          </div>
        ) : (
          <Mic className="w-6 h-6" />
        )}
      </button>
    </>
  );
}

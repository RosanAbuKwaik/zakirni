import { Mic, MicOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface VoiceInputButtonProps {
  isListening: boolean;
  isSupported: boolean;
  onStart: () => void;
  onStop: () => void;
  className?: string;
}

export function VoiceInputButton({
  isListening,
  isSupported,
  onStart,
  onStop,
  className,
}: VoiceInputButtonProps) {
  if (!isSupported) {
    return (
      <button
        type="button"
        disabled
        className={cn(
          "p-3 rounded-xl bg-muted text-muted-foreground cursor-not-allowed",
          className
        )}
        title="الإدخال الصوتي غير مدعوم في هذا المتصفح"
      >
        <MicOff className="w-5 h-5" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={isListening ? onStop : onStart}
      className={cn(
        "p-3 rounded-xl transition-all duration-300",
        isListening
          ? "bg-urgent text-urgent-foreground animate-pulse shadow-lg"
          : "bg-primary/10 text-primary hover:bg-primary/20",
        className
      )}
      title={isListening ? "إيقاف التسجيل" : "بدء التسجيل الصوتي"}
    >
      {isListening ? (
        <div className="relative">
          <Mic className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-urgent-foreground rounded-full animate-ping" />
        </div>
      ) : (
        <Mic className="w-5 h-5" />
      )}
    </button>
  );
}

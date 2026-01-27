import { useState, useEffect, useCallback, useRef } from "react";

export type SupportedLanguage = "ar-SA" | "en-US" | "fr-FR" | "es-ES" | "de-DE";

interface UseSpeechRecognitionOptions {
  language?: SupportedLanguage;
}

interface UseSpeechRecognitionReturn {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  isSupported: boolean;
  error: string | null;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
}

const ERROR_MESSAGES: Record<string, string> = {
  "not-allowed": "يرجى السماح بالوصول للميكروفون",
  "no-speech": "لم يتم اكتشاف صوت، حاول مرة أخرى",
  "audio-capture": "لا يوجد ميكروفون متاح",
  "network": "خطأ في الاتصال بالشبكة",
  "aborted": "تم إلغاء التسجيل",
  "service-not-allowed": "خدمة التعرف الصوتي غير متاحة",
  default: "حدث خطأ في التعرف الصوتي",
};

export function useSpeechRecognition(
  options: UseSpeechRecognitionOptions = {}
): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<SupportedLanguage>(options.language || "ar-SA");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const isSupported = typeof window !== "undefined" && 
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const initRecognition = useCallback(() => {
    if (!isSupported) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    
    const recognition = recognitionRef.current;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = language;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let currentInterim = "";
      let currentFinal = "";

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          currentFinal += result[0].transcript;
        } else {
          currentInterim += result[0].transcript;
        }
      }

      if (currentFinal) {
        setTranscript(prev => prev ? prev + " " + currentFinal.trim() : currentFinal.trim());
        setInterimTranscript("");
      } else {
        setInterimTranscript(currentInterim);
      }
    };

    recognition.onerror = (event) => {
      const errorMessage = ERROR_MESSAGES[event.error] || ERROR_MESSAGES.default;
      setError(errorMessage);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
    };
  }, [isSupported, language]);

  useEffect(() => {
    initRecognition();
    return () => {
      recognitionRef.current?.stop();
    };
  }, [initRecognition]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || !isSupported) return;
    
    setError(null);
    setTranscript("");
    setInterimTranscript("");
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (err) {
      setError(ERROR_MESSAGES.default);
    }
  }, [isSupported]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;
    
    recognitionRef.current.stop();
    setIsListening(false);
    setInterimTranscript("");
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript("");
    setInterimTranscript("");
    setError(null);
  }, []);

  return {
    isListening,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
    error,
    language,
    setLanguage,
  };
}

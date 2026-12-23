import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  X,
  Sparkles,
  Navigation,
  Fuel,
  Hospital,
  CornerDownLeft,
} from "lucide-react";
import { voiceAnnouncer } from "../../services/voiceAnnouncer";

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteCommand: (intent: {
    type: "SEARCH" | "DIRECTIONS" | "CATEGORY" | "PARKING" | "NAVIGATE";
    query?: string;
    category?: string;
  }) => void;
  language: "hi" | "en";
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  onExecuteCommand,
  language = "hi",
}) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>("");
  const [interimTranscript, setInterimTranscript] = useState<string>("");
  const [statusMessage, setStatusMessage] = useState<string>(
    language === "hi"
      ? "सुन रहा हूँ... बोलिए 'ग्वालियर फोर्ट ले चलो' या 'पास का पेट्रोल पंप'"
      : "Listening... Say 'Take me to Gwalior Fort' or 'Nearest petrol pump'",
  );
  const [manualText, setManualText] = useState<string>("");
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (!isOpen) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
      setIsListening(false);
      setTranscript("");
      setInterimTranscript("");
      return;
    }

    const SpeechRecognitionClass =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      setStatusMessage(
        language === "hi"
          ? "इस ब्राउज़र में वॉयस रिकग्निशन उपलब्ध नहीं है। नीचे टाइप करें।"
          : "Voice recognition not supported in this browser. Please type below.",
      );
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language === "hi" ? "hi-IN" : "en-IN";

      recognition.onstart = () => {
        setIsListening(true);
        setStatusMessage(
          language === "hi"
            ? "सुन रहा हूँ... अपनी मंजिल बोलिए"
            : "Listening... Say your destination",
        );
      };

      recognition.onresult = (event: any) => {
        let interim = "";
        let final = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        if (final) {
          setTranscript(final);
          processVoiceCommand(final);
        } else {
          setInterimTranscript(interim);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed") {
          setStatusMessage(
            language === "hi"
              ? "माइक्रोफ़ोन की अनुमति नहीं मिली।"
              : "Microphone permission denied.",
          );
        } else {
          setStatusMessage(
            language === "hi"
              ? "आवाज़ नहीं सुनी जा सकी। फिर से प्रयास करें।"
              : "Could not catch your voice. Please try again.",
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn("Speech init error:", err);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
      }
    };
  }, [isOpen, language]);

  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
        } catch (_) {}
      }
    }
  };

  // Smart Intent Parser for Voice Commands
  const processVoiceCommand = (text: string) => {
    const lower = text.toLowerCase().trim();

    // 1. Petrol / Fuel
    if (
      lower.includes("petrol") ||
      lower.includes("fuel") ||
      lower.includes("डीजल") ||
      lower.includes("पेट्रोल")
    ) {
      voiceAnnouncer.speak(
        language === "hi"
          ? "नज़दीकी पेट्रोल पंप खोजे जा रहे हैं"
          : "Finding nearest petrol pumps",
        language,
      );
      onExecuteCommand({ type: "CATEGORY", category: "petrol" });
      onClose();
      return;
    }

    // 2. Hospital / Emergency
    if (
      lower.includes("hospital") ||
      lower.includes("doctor") ||
      lower.includes("अस्पताल") ||
      lower.includes("डॉक्टर") ||
      lower.includes("medical")
    ) {
      voiceAnnouncer.speak(
        language === "hi"
          ? "निकटतम अस्पताल की सूची दिखाई जा रही है"
          : "Showing nearby hospitals",
        language,
      );
      onExecuteCommand({ type: "CATEGORY", category: "hospitals" });
      onClose();
      return;
    }

    // 3. Food / Restaurant
    if (
      lower.includes("restaurant") ||
      lower.includes("food") ||
      lower.includes("hotel") ||
      lower.includes("खाना") ||
      lower.includes("होटल") ||
      lower.includes("ढाबा")
    ) {
      voiceAnnouncer.speak(
        language === "hi"
          ? "आस-पास के रेस्टोरेंट और ढाबे खोजे जा रहे हैं"
          : "Finding restaurants and eateries nearby",
        language,
      );
      onExecuteCommand({ type: "CATEGORY", category: "food" });
      onClose();
      return;
    }

    // 4. Parking / Where is my car
    if (
      lower.includes("parking") ||
      lower.includes("car") ||
      lower.includes("गाड़ी") ||
      lower.includes("पार्किंग")
    ) {
      onExecuteCommand({ type: "PARKING" });
      onClose();
      return;
    }

    // 5. Navigation clean-up (remove filler words: "take me to", "navigate to", "jao", "chalo")
    let cleanedQuery = text
      .replace(/take me to/gi, "")
      .replace(/navigate to/gi, "")
      .replace(/directions to/gi, "")
      .replace(/route to/gi, "")
      .replace(/ले चलो/gi, "")
      .replace(/जाओ/gi, "")
      .replace(/रास्ता दिखाओ/gi, "")
      .trim();

    if (cleanedQuery.length > 0) {
      voiceAnnouncer.speak(
        language === "hi"
          ? `${cleanedQuery} के लिए सुरक्षित मार्ग खोजा जा रहा है`
          : `Calculating safest route to ${cleanedQuery}`,
        language,
      );
      onExecuteCommand({ type: "DIRECTIONS", query: cleanedQuery });
      onClose();
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualText.trim()) {
      processVoiceCommand(manualText.trim());
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center gap-5 text-center relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm tracking-wide uppercase">
          <Sparkles className="w-4 h-4" />
          <span>Sadak Drishti AI Voice Assistant</span>
        </div>

        {/* Pulsing Animated Microphone Sphere */}
        <div className="relative my-2 flex items-center justify-center">
          {isListening && (
            <>
              <div className="absolute w-28 h-28 rounded-full bg-blue-500/20 animate-ping" />
              <div className="absolute w-24 h-24 rounded-full bg-cyan-500/30 animate-pulse" />
            </>
          )}
          <button
            onClick={toggleListening}
            className={`relative w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all transform hover:scale-105 active:scale-95 ${
              isListening
                ? "bg-gradient-to-tr from-blue-600 to-cyan-500 ring-4 ring-blue-400/40"
                : "bg-slate-700 hover:bg-slate-600"
            }`}
          >
            {isListening ? (
              <Mic className="w-8 h-8 animate-bounce" />
            ) : (
              <MicOff className="w-8 h-8 text-slate-300" />
            )}
          </button>
        </div>

        {/* Transcript / Status Text */}
        <div className="min-h-[60px] flex flex-col items-center justify-center px-4 w-full">
          {transcript || interimTranscript ? (
            <p className="text-lg font-bold text-slate-800 dark:text-white line-clamp-2">
              "{transcript || interimTranscript}"
            </p>
          ) : (
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 animate-pulse">
              {statusMessage}
            </p>
          )}
        </div>

        {/* Quick Voice Command Suggestion Chips */}
        <div className="flex flex-wrap justify-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 w-full">
          <button
            onClick={() => processVoiceCommand("Gwalior Fort")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Navigation className="w-3.5 h-3.5 text-blue-500" />
            <span>"Gwalior Fort ले चलो"</span>
          </button>
          <button
            onClick={() => processVoiceCommand("petrol pump")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/50 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Fuel className="w-3.5 h-3.5 text-amber-500" />
            <span>"पास का Petrol Pump"</span>
          </button>
          <button
            onClick={() => processVoiceCommand("hospital")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950/50 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Hospital className="w-3.5 h-3.5 text-red-500" />
            <span>"Nearest Hospital"</span>
          </button>
        </div>

        {/* Manual Input Fallback */}
        <form
          onSubmit={handleManualSubmit}
          className="w-full flex items-center gap-2 mt-1"
        >
          <input
            type="text"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="Or type destination name..."
            className="flex-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            <CornerDownLeft className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

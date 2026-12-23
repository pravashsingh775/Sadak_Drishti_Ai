import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  X,
  User,
  ArrowRight,
  Shield,
  Fuel,
  CloudFog,
  CreditCard,
} from "lucide-react";
import { api } from "../../services/api";

interface Message {
  id: string;
  sender: "user" | "gemini";
  text: string;
  actions?: {
    action_type: string;
    label: string;
    target?: string;
    lat?: number;
    lon?: number;
  }[];
  quickReplies?: string[];
  source?: string;
  timestamp: number;
}

interface AskMapsGeminiPanelProps {
  isOpen: boolean;
  onClose: () => void;
  userLat: number;
  userLon: number;
  onNavigateToDestination: (lat: number, lon: number, name: string) => void;
  onFilterCategory: (category: string) => void;
  onOpenTolls: () => void;
  onOpenWeather: () => void;
  onSearchPlace: (query: string) => void;
}

export const AskMapsGeminiPanel: React.FC<AskMapsGeminiPanelProps> = ({
  isOpen,
  onClose,
  userLat,
  userLon,
  onNavigateToDestination,
  onFilterCategory,
  onOpenTolls,
  onOpenWeather,
  onSearchPlace,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "gemini",
      text: "Namaste! I am your **Google Gemini Road Safety Co-Pilot** on Sadak Drishti. Ask me anything about highway conditions, safest routes, pothole avoidance, FASTag tolls, or weather alerts across India.",
      quickReplies: [
        "Safest route with least potholes",
        "Estimate NHAI Tolls & FASTag",
        "Check live fog & weather",
        "Nearest 24x7 Petrol Pump",
      ],
      source: "Google Gemini 1.5 Flash + Road Safety Core",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Voice recognition init
  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "hi-IN";

      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
        handleSend(transcript);
      };

      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);

      recognitionRef.current = rec;
    }
  }, []);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    const historyPayload = messages.slice(-4).map((m) => ({
      role: m.sender === "user" ? "user" : "model",
      text: m.text,
    }));

    const response = await api.askMapsGemini(
      textToSend.trim(),
      userLat,
      userLon,
      "hi",
      historyPayload,
    );

    const geminiMsg: Message = {
      id: `gemini-${Date.now()}`,
      sender: "gemini",
      text: response.reply,
      actions: response.suggested_actions,
      quickReplies: response.quick_replies,
      source: response.source,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, geminiMsg]);
    setIsLoading(false);
  };

  const handleActionClick = (action: {
    action_type: string;
    target?: string;
    lat?: number;
    lon?: number;
  }) => {
    if (action.action_type === "CATEGORY" && action.target) {
      onFilterCategory(action.target);
    } else if (action.action_type === "VIEW_TOLLS") {
      onOpenTolls();
    } else if (action.action_type === "VIEW_WEATHER") {
      onOpenWeather();
    } else if (action.action_type === "NAVIGATE") {
      if (action.lat && action.lon) {
        onNavigateToDestination(
          action.lat,
          action.lon,
          action.target || "Destination",
        );
      } else {
        onSearchPlace(action.target || "Gwalior Fort");
      }
    } else if (action.action_type === "SEARCH" && action.target) {
      onSearchPlace(action.target);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="w-[360px] md:w-[410px] h-full bg-white/95 backdrop-blur-2xl border-r border-slate-200/90 flex flex-col shadow-2xl z-[1050] animate-in slide-in-from-left duration-200">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white flex items-center justify-between shadow-sm border-b border-cyan-500/30">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl overflow-hidden ring-2 ring-cyan-400/40 flex items-center justify-center shadow-md bg-slate-900 flex-shrink-0">
            <img
              src="/logo.png"
              alt="Sadak Drishti"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-[13px] tracking-tight text-white">
                Ask Maps
              </span>
              <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 font-bold px-1.5 py-0.5 rounded-full">
                Gemini AI
              </span>
            </div>
            <p className="text-[10px] text-cyan-200/80 font-medium">
              Road Intelligence • AI Highway Co-Pilot
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-white/20 transition-colors text-white/90"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-2.5 ${
              m.sender === "user" ? "flex-row-reverse" : "flex-row"
            }`}
          >
            {m.sender === "gemini" ? (
              <div className="w-7 h-7 rounded-xl overflow-hidden ring-1 ring-cyan-500/40 flex-shrink-0 mt-0.5 shadow-xs bg-slate-950">
                <img
                  src="/logo.png"
                  alt="Sadak Drishti"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-7 h-7 rounded-xl bg-slate-800 flex items-center justify-center text-white flex-shrink-0 mt-0.5 shadow-xs">
                <User className="w-3.5 h-3.5" />
              </div>
            )}

            <div
              className={`max-w-[84%] flex flex-col ${
                m.sender === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                  m.sender === "user"
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-sm shadow-blue-500/20 font-medium"
                    : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-none shadow-sm"
                }`}
              >
                <div className="whitespace-pre-line font-normal">{m.text}</div>

                {/* Interactive Action Buttons */}
                {m.actions && m.actions.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {m.actions.map((act, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleActionClick(act)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold rounded-xl text-[11px] transition-all hover:scale-[1.02] active:scale-[0.98] border border-blue-200/70 shadow-2xs"
                      >
                        {act.action_type === "CATEGORY" && (
                          <Fuel className="w-3 h-3 text-amber-600" />
                        )}
                        {act.action_type === "VIEW_TOLLS" && (
                          <CreditCard className="w-3 h-3 text-blue-600" />
                        )}
                        {act.action_type === "VIEW_WEATHER" && (
                          <CloudFog className="w-3 h-3 text-cyan-600" />
                        )}
                        {act.action_type === "NAVIGATE" && (
                          <Shield className="w-3 h-3 text-emerald-600" />
                        )}
                        <span>{act.label}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {m.source && (
                <span className="text-[9px] text-slate-400 mt-1 px-1 font-medium">
                  {m.source}
                </span>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-2.5 items-center">
            <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white flex-shrink-0 animate-pulse">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white border border-slate-200/80 px-3.5 py-2.5 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce" />
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
              <span className="text-[11px] font-medium text-slate-500 ml-1">
                Gemini analyzing telemetry...
              </span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Quick Replies */}
      {messages.length > 0 &&
        messages[messages.length - 1].quickReplies &&
        messages[messages.length - 1].quickReplies!.length > 0 && (
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {messages[messages.length - 1].quickReplies!.map((reply, i) => (
              <button
                key={i}
                onClick={() => handleSend(reply)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 text-[10px] font-semibold transition-all border border-slate-200/80 flex-shrink-0 hover:scale-[1.02] active:scale-[0.98]"
              >
                {reply}
              </button>
            ))}
          </div>
        )}

      {/* Input Bar */}
      <div className="p-3 bg-white border-t border-slate-200/80">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-1.5 bg-slate-50 rounded-2xl px-3 py-1.5 border border-slate-200 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20 transition-all shadow-inner"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Gemini about routes, tolls, hazards..."
            className="flex-1 bg-transparent text-slate-800 text-xs font-medium focus:outline-none placeholder:text-slate-400"
          />

          <button
            type="button"
            onClick={toggleVoiceInput}
            title={isListening ? "Listening..." : "Voice input"}
            className={`p-1.5 rounded-full transition-colors ${
              isListening
                ? "bg-red-500 text-white animate-pulse"
                : "text-slate-400 hover:text-slate-700 hover:bg-slate-200"
            }`}
          >
            {isListening ? (
              <MicOff className="w-3.5 h-3.5" />
            ) : (
              <Mic className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="w-7 h-7 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-40 text-white flex items-center justify-center transition-all shadow-sm shadow-blue-500/20"
          >
            <Send className="w-3 h-3 ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
};

import { useState } from "react";
import { motion } from "motion/react";
import { Mic, MicOff, Bot } from "lucide-react";
import { useResumeStore } from "@/src/store/useResumeStore";

export default function InterviewMode() {
  const { resumeText } = useResumeStore();
  const [question, setQuestion] = useState("Tell me about yourself based on your resume.");
  const [answer, setAnswer] = useState("");
  const [history, setHistory] = useState<{ question: string; answer: string }[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);
  const [round, setRound] = useState(1);
  const [isComplete, setIsComplete] = useState(false);

  // Note: SpeechRecognition is browser-dependent
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  const startListening = () => {
    if (recognition) {
      recognition.start();
      setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setAnswer(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
    }
  };

  const submitAnswer = async () => {
    if (!answer) return; // Basic validation
    const newHistory = [...history, { question, answer }];
    setHistory(newHistory);
    setFeedback(null); // Clear previous feedback
    
    const res = await fetch("/api/interview/analyze-answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeText, history: newHistory, round }),
    });
    const data = await res.json();
    setFeedback(data);
    
    if (data.nextQuestion === "INTERVIEW_COMPLETE") {
      setIsComplete(true);
    } else {
      setQuestion(data.nextQuestion);
      setAnswer(""); // Reset for next answer
      setRound(prev => prev + 1);
    }
  };

  if (isComplete) {
    return (
      <div className="fixed inset-0 bg-neutral-950 z-50 flex items-center justify-center p-8">
        <div className="text-white text-center">
            <h2 className="text-4xl font-bold">Interview Complete</h2>
            <p className="text-neutral-400">Thank you for your time.</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 bg-neutral-950 z-50 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full bg-neutral-900 border border-neutral-800 p-8 rounded-3xl text-center space-y-8">
        <div className="flex justify-between items-center text-sm">
            <span className="text-neutral-500">Round {round} / 3</span>
            <div className="w-32 h-2 bg-neutral-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all" style={{ width: `${(round / 3) * 100}%` }}></div>
            </div>
        </div>
        
        <Bot className="w-16 h-16 text-indigo-400 mx-auto" />
        <p className="text-2xl font-bold tracking-tighter">{question}</p>
        
        {answer && <p className="text-neutral-400 italic">You: "{answer}"</p>}
        
        <button 
          onClick={isListening ? () => recognition?.stop() : startListening}
          className={cn("p-6 rounded-full transition-all relative", isListening ? "bg-rose-500" : "bg-indigo-600")}
        >
          {isListening && (
            <motion.div 
                initial={{ scale: 0.8, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="absolute inset-0 rounded-full bg-rose-500"
            />
          )}
          {isListening ? <MicOff className="relative z-10" /> : <Mic className="relative z-10" />}
        </button>
        
        <button 
            disabled={!answer}
            onClick={submitAnswer} 
            className="bg-white text-black px-8 py-3 rounded-xl font-semibold disabled:opacity-50"
        >
            Submit Answer
        </button>

        {feedback && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-xl text-left border ${feedback.score >= 5 ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400' : 'bg-rose-950/20 border-rose-500/20 text-rose-400'}`}
          >
            <p className="font-bold">Score: {feedback.score}/10</p>
            <p>{feedback.feedback}</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

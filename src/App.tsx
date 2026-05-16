/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { Upload, Sparkles, BrainCircuit } from "lucide-react";
import { cn } from "./lib/utils";
import { useResumeStore } from "@/src/store/useResumeStore";
import InterviewMode from "@/src/components/InterviewMode";
import ResumeDashboard from "@/src/components/dashboard/ResumeDashboard";
import { useState } from "react";
import * as pdfjsLib from 'pdfjs-dist';
import PersonalityAnalysis from "@/src/components/dashboard/PersonalityAnalysis";
import TimelineIntelligence from "@/src/components/dashboard/TimelineIntelligence";
import SkillGapIntelligence from "@/src/components/dashboard/SkillGapIntelligence";
import { auth } from "./lib/firebase";

// Configure the worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/5.7.284/pdf.worker.min.js';

export default function App() {
  const { resumeText, setResumeText, setLoading, setAnalysis, analysis, matchAnalysis, setMatchAnalysis, loading, mode, setMode } = useResumeStore();
  const [showInterview, setShowInterview] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [matchLoading, setMatchLoading] = useState(false);
  
  if (showInterview) return <InterviewMode />;
  if (showDashboard) return <ResumeDashboard onBack={() => setShowDashboard(false)} />;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const typedarray = new Uint8Array(event.target?.result as ArrayBuffer);
                const pdf = await pdfjsLib.getDocument(typedarray).promise;
                let fullText = "";
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    fullText += textContent.items.map((item: any) => item.str).join(" ");
                }
                
                if (fullText.trim().length < 50) {
                    const page = await pdf.getPage(1);
                    setResumeText("Detected scanned PDF. Please upload as image/text for now.");
                } else {
                    setResumeText(fullText);
                }
            } catch (err) {
                console.error("PDF parsing failed:", err);
                setUploadError("Failed to parse PDF.");
            }
        };
        reader.readAsArrayBuffer(file);
    } else if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
            const base64Data = (event.target?.result as string).split(',')[1];
            try {
                const response = await fetch("/api/ocr", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ base64Data, mimeType: file.type }),
                });
                const data = await response.json();
                setResumeText(data.text);
            } catch (err) {
                console.error("OCR failed:", err);
                setUploadError("Failed to perform OCR on image.");
            }
        };
        reader.readAsDataURL(file);
    } else {
        const reader = new FileReader();
        reader.onload = (event) => {
            setResumeText(event.target?.result as string);
        };
        reader.onerror = () => setUploadError("Failed to read file.");
        reader.readAsText(file);
    }
  };

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, mode }),
      });
      const data = await response.json();
      setAnalysis(data.analysis);
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMatchJob = async () => {
    setMatchLoading(true);
    try {
        const response = await fetch("/api/job-match", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ resumeText, jobDescription }),
        });
        const data = await response.json();
        setMatchAnalysis(data.analysis);
    } catch (error) {
        console.error("Match failed", error);
    } finally {
        setMatchLoading(false);
    }
  }

  // ... rest of component ...
  // ... in UI:
  // Add section after textarea:
  /*
  <div className="mt-8 space-y-4">
      <textarea 
          className="w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-6 text-white min-h-[150px]"
          placeholder="Paste job description here..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
      />
      <button 
          onClick={handleMatchJob} 
          disabled={matchLoading || !resumeText || !jobDescription}
          className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-indigo-500 transition-colors whitespace-nowrap disabled:opacity-50"
      >
          {matchLoading ? "Matching..." : "Match Job"}
      </button>
  </div>
  */


  const handleSaveVersion = async () => {
    if (!analysis) return;
    const name = prompt("Enter version name");
    if (!name) return;
    try {
        const { saveResumeVersion } = await import("./services/resumeVersionService");
        await saveResumeVersion(resumeText, analysis, name);
        alert("Saved!");
    } catch (err) {
        console.error("Save failed", err);
        alert("Save failed, try logging in.");
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-sans selection:bg-indigo-500/30">
      <nav className="fixed w-full z-50 flex items-center justify-between px-8 py-6 backdrop-blur-md bg-neutral-950/50">
        <div className="flex items-center gap-2">
            <BrainCircuit className="text-indigo-400 w-8 h-8" />
            <span className="text-xl font-bold tracking-tighter">ProResume AI</span>
        </div>
        <div className="flex gap-4 text-sm text-neutral-400">
            {["Engine", "Simulator", "Careers", "Dashboard"].map(item => (
                <button key={item} 
                    onClick={item === "Simulator" ? () => setShowInterview(true) : (item === "Dashboard" ? () => setShowDashboard(true) : undefined)}
                    className="hover:text-white transition-colors"
                >{item}</button>
            ))}
        </div>
        <div className="flex items-center gap-2">
            <button 
               onClick={handleSaveVersion}
               className="bg-neutral-800 px-5 py-2 rounded-full text-sm font-medium hover:bg-neutral-700 transition-colors">
               Save Version
            </button>
            <button 
               onClick={async () => {
                 const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');
                 await signInWithPopup(auth, new GoogleAuthProvider());
               }}
               className="bg-indigo-600 px-5 py-2 rounded-full text-sm font-medium hover:bg-indigo-500 transition-colors">
               Login / {auth.currentUser ? auth.currentUser.displayName : 'Google'}
            </button>
        </div>
      </nav>

      <main className="pt-32 px-8">
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center space-y-8"
        >
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 text-indigo-400 px-4 py-1 rounded-full text-sm font-medium border border-indigo-500/20">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Career Intelligence</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tighter bg-gradient-to-b from-white to-neutral-500 bg-clip-text text-transparent">
            Your Career <br/> Accelerated.
          </h1>
          <p className="text-neutral-400 text-xl max-w-2xl mx-auto">
            Experience next-generation ATS analysis, recruiter simulation, and AI-driven growth tracking.
          </p>

          <div className="flex gap-2 justify-center mt-4">
              <button 
                onClick={() => setMode('professional')}
                className={cn("px-4 py-2 rounded-full text-sm font-medium transition-colors", mode === 'professional' ? "bg-indigo-600" : "bg-neutral-800 hover:bg-neutral-700")}
              >
                  Professional Mode
              </button>
              <button 
                onClick={() => setMode('roast')}
                className={cn("px-4 py-2 rounded-full text-sm font-medium transition-colors", mode === 'roast' ? "bg-rose-600" : "bg-neutral-800 hover:bg-neutral-700")}
              >
                  Roast Mode
              </button>
          </div>

          <div className="mt-12 space-y-4 max-w-xl mx-auto">
            <div className="p-1 bg-neutral-900 rounded-3xl border border-neutral-800 flex items-center shadow-2xl">
              <label className="flex-1 px-6 py-4 flex items-center gap-4 text-neutral-500 cursor-pointer hover:text-white transition-colors">
                  <Upload className="w-6 h-6" />
                  <span>{resumeText ? "File loaded / Text Ready" : (uploadError ? uploadError : "Upload your resume (TXT, PDF)")}</span>
                  <input type="file" className="hidden" onChange={handleFileChange} accept=".txt,.pdf" />
              </label>
              <button 
                  onClick={handleAnalyze} 
                  disabled={loading || !resumeText}
                  className="bg-white text-black px-8 py-4 rounded-2xl font-semibold hover:bg-neutral-200 transition-colors whitespace-nowrap disabled:opacity-50"
              >
                  {loading ? "Analyzing..." : "Analyze Now"}
              </button>
            </div>
            <textarea 
                className="w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-6 text-white min-h-[150px]"
                placeholder="Or paste your resume text here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
            />
            <div className="space-y-4 pt-8 border-t border-neutral-800">
                <textarea 
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-6 text-white min-h-[150px]"
                    placeholder="Paste job description here to analyze match..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                />
                <button 
                    onClick={handleMatchJob} 
                    disabled={matchLoading || !resumeText || !jobDescription}
                    className="bg-indigo-600 text-white w-full py-4 rounded-2xl font-semibold hover:bg-indigo-500 transition-colors disabled:opacity-50"
                >
                    {matchLoading ? "Matching..." : "Match Job"}
                </button>
            </div>
          </div>
          
          {matchAnalysis && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-12 p-8 bg-neutral-900 rounded-3xl text-left border border-indigo-500/20 space-y-8"
              >
                  <h2 className="text-3xl font-bold tracking-tighter">Job Match Results</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-neutral-800/50 p-6 rounded-2xl border border-neutral-700">
                        <h4 className="text-sm font-bold text-neutral-400 mb-2 uppercase">Match Score</h4>
                        <div className="text-5xl font-extrabold text-indigo-400">{matchAnalysis.matchScore}%</div>
                      </div>
                      <div className="bg-neutral-800/50 p-6 rounded-2xl border border-neutral-700">
                        <h4 className="text-sm font-bold text-neutral-400 mb-2 uppercase">ATS Compatibility</h4>
                        <div className="text-5xl font-extrabold text-sky-400">{matchAnalysis.atsCompatibility}%</div>
                      </div>
                  </div>
                  <div>
                      <h4 className="text-lg font-bold text-white mb-4">Missing Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {matchAnalysis.missingSkills.map((skill: string, i: number) => (
                            <span key={i} className="bg-rose-500/10 text-rose-300 px-3 py-1 rounded-full text-sm border border-rose-500/20">{skill}</span>
                        ))}
                      </div>
                  </div>
              </motion.div>
          )}

          {analysis && analysis.recruiterAnalysis && (
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-12 p-8 bg-neutral-900 rounded-3xl text-left border border-neutral-800 space-y-8"
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-bold tracking-tighter">Recruiter Simulation</h2>
                    <div className="flex gap-4">
                        <div className="bg-indigo-500/10 text-indigo-400 px-4 py-2 rounded-xl text-sm font-bold border border-indigo-500/20">
                            Hiring: {analysis.recruiterAnalysis.hiringProbability}%
                        </div>
                        <div className="bg-sky-500/10 text-sky-400 px-4 py-2 rounded-xl text-sm font-bold border border-sky-500/20">
                            ATS Score: {analysis.recruiterAnalysis.atsScore}/100
                        </div>
                        <div className="bg-emerald-500/10 text-emerald-400 px-4 py-2 rounded-xl text-sm font-bold border border-emerald-500/20">
                            Confidence: {analysis.recruiterAnalysis.recruiterConfidenceScore}/10
                        </div>
                    </div>
                </div>

                <p className="text-neutral-300 text-lg">{analysis.recruiterAnalysis.summary}</p>

                {analysis.recruiterAnalysis.rejectionReasons && analysis.recruiterAnalysis.rejectionReasons.length > 0 && (
                    <div className="mt-6 bg-rose-500/10 p-6 rounded-2xl border border-rose-500/20">
                        <h4 className="text-sm font-bold text-rose-400 uppercase tracking-wider mb-2">Potential Rejection Reasons</h4>
                        <ul className="space-y-2">
                            {analysis.recruiterAnalysis.rejectionReasons.map((reason: string, i: number) => (
                                <li key={i} className="text-rose-200">⚠️ {reason}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Strengths</h3>
                        <ul className="space-y-2">
                            {analysis.recruiterAnalysis.strengths.slice(0, 3).map((s: string, i: number) => (
                                <li key={i} className="text-emerald-400 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/10">✓ {s}</li>
                            ))}
                        </ul>
                    </div>
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Weaknesses</h3>
                        <ul className="space-y-2">
                            {analysis.recruiterAnalysis.weaknesses.slice(0, 3).map((w: string, i: number) => (
                                <li key={i} className="text-rose-400 bg-rose-500/10 p-3 rounded-xl border border-rose-500/10">✗ {w}</li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                     <PersonalityAnalysis data={analysis.psychologicalPersonalityEstimation} />
                     <TimelineIntelligence data={analysis.careerTimelineIntelligence} />
                     <SkillGapIntelligence data={analysis.skillGapIntelligence} />
                </div>

                <div className="border-t border-neutral-800 pt-8 mt-8">
                    <h3 className="text-xl font-bold tracking-tighter mb-6">Recruiter Attention Heatmap</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-emerald-950/20 p-6 rounded-2xl border border-emerald-500/20">
                            <h4 className="text-emerald-400 font-bold mb-2">High Attention</h4>
                            <ul className="text-sm text-emerald-200/70 space-y-1">
                                {analysis.recruiterAnalysis.attentionHeatmap.strongSections.map((s: string, i: number) => <li key={i}>• {s}</li>)}
                            </ul>
                        </div>
                        <div className="bg-amber-950/20 p-6 rounded-2xl border border-amber-500/20">
                            <h4 className="text-amber-400 font-bold mb-2">Needs Improvement</h4>
                            <ul className="text-sm text-amber-200/70 space-y-1">
                                {analysis.recruiterAnalysis.attentionHeatmap.weakSections.map((s: string, i: number) => <li key={i}>• {s}</li>)}
                            </ul>
                        </div>
                        <div className="bg-rose-950/20 p-6 rounded-2xl border border-rose-500/20">
                            <h4 className="text-rose-400 font-bold mb-2">Ignored / Low Value</h4>
                            <ul className="text-sm text-rose-200/70 space-y-1">
                                {analysis.recruiterAnalysis.attentionHeatmap.ignoredSections.map((s: string, i: number) => <li key={i}>• {s}</li>)}
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="border-t border-neutral-800 pt-8 mt-8">
                    <h3 className="text-xl font-bold tracking-tighter mb-6">Industry Competitive Comparison</h3>
                    <div className="bg-neutral-800/50 p-6 rounded-2xl border border-neutral-700">
                        <p className="text-neutral-300 italic mb-4">"{analysis.industryComparison.competitiveComparison}"</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <h4 className="text-sm font-bold text-neutral-500 uppercase mb-2">Missing Achievements</h4>
                                <ul className="space-y-1">
                                    {analysis.industryComparison.missingAchievements.map((item: string, i: number) => <li key={i} className="text-sm text-neutral-300">• {item}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-neutral-500 uppercase mb-2">Missing Keywords</h4>
                                <ul className="space-y-1">
                                    {analysis.industryComparison.missingKeywords.map((item: string, i: number) => <li key={i} className="text-sm text-neutral-300">• {item}</li>)}
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-neutral-500 uppercase mb-2">Improvement Suggestions</h4>
                                <ul className="space-y-1">
                                    {analysis.industryComparison.improvementSuggestions.map((item: string, i: number) => <li key={i} className="text-sm text-neutral-300">• {item}</li>)}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
          )}
        </motion.div>
      </main>
    </div>
  );
}

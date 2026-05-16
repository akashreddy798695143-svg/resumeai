import React, { useState, useEffect } from 'react';
import { getResumeVersions, ResumeVersion } from '../../services/resumeVersionService';
import { motion } from 'motion/react';
import { ArrowLeft, History, FileText, BarChart2 } from 'lucide-react';

export default function ResumeDashboard({ onBack }: { onBack: () => void }) {
    const [versions, setVersions] = useState<ResumeVersion[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchVersions() {
            try {
                const data = await getResumeVersions();
                setVersions(data);
            } catch (err) {
                console.error("Fetch failed", err);
            } finally {
                setLoading(false);
            }
        }
        fetchVersions();
    }, []);

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-neutral-950 text-white p-8 pt-24"
        >
            <button onClick={onBack} className="flex items-center gap-2 text-neutral-400 hover:text-white mb-8">
                <ArrowLeft className="w-5 h-5" /> Back to Analysis
            </button>
            <h1 className="text-4xl font-bold mb-8 flex items-center gap-3">
                <History className="w-8 h-8 text-indigo-500" /> Resume Version History
            </h1>
            
            {loading ? (
                <div className="text-center py-20">Loading...</div>
            ) : (
                <div className="grid gap-6">
                    {versions.map((v) => (
                        <div key={v.id} className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl hover:border-indigo-500/50 transition-all">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-xl font-bold text-white">{v.versionName}</h3>
                                <span className="text-sm text-neutral-500">{v.timestamp?.toDate().toLocaleString()}</span>
                            </div>
                            <div className="flex gap-4">
                                <div className="bg-neutral-800 p-4 rounded-xl flex-1 flex items-center gap-3">
                                    <FileText className="w-5 h-5 text-indigo-400" />
                                    <span>{v.resumeText.length > 100 ? v.resumeText.substring(0, 100) + '...' : v.resumeText}</span>
                                </div>
                                <div className="bg-neutral-800 p-4 rounded-xl flex items-center gap-3">
                                    <BarChart2 className="w-5 h-5 text-emerald-400" />
                                    <span>Hiring Prob: {v.analysis?.recruiterAnalysis?.hiringProbability}%</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </motion.div>
    );
}

import { motion } from "motion/react";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";

export default function PersonalityAnalysis({ data }: { data: any }) {
    const chartData = [
        { subject: 'Leadership', A: data.leadershipQuality, fullMark: 10 },
        { subject: 'Communication', A: data.communicationStrength, fullMark: 10 },
        { subject: 'Collaboration', A: data.teamCollaboration, fullMark: 10 },
        { subject: 'Creativity', A: data.creativity, fullMark: 10 },
        { subject: 'Confidence', A: data.confidenceLevel, fullMark: 10 },
    ];

    return (
        <div className="bg-neutral-800/50 p-6 rounded-2xl border border-neutral-700">
            <h3 className="text-xl font-bold tracking-tighter mb-6">Psychological Personality Estimation</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                        <PolarGrid stroke="#404040" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#a3a3a3', fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 10]} />
                        <Radar name="Personality" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                        <Tooltip />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
            <ul className="mt-6 space-y-2 text-sm text-neutral-300">
                {data.insights.map((insight: string, i: number) => <li key={i}>• {insight}</li>)}
            </ul>
        </div>
    );
}

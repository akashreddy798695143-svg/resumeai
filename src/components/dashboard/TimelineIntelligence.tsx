export default function TimelineIntelligence({ data }: { data: any }) {
    return (
        <div className="bg-neutral-800/50 p-6 rounded-2xl border border-neutral-700">
            <h3 className="text-xl font-bold tracking-tighter mb-6">Career Timeline Intelligence</h3>
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <span className="text-neutral-400">Stability Score</span>
                    <span className="font-bold text-indigo-400 text-lg">{data.careerStabilityScore}/10</span>
                </div>
                <div className="w-full h-2 bg-neutral-700 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: `${(data.careerStabilityScore / 10) * 100}%` }}></div>
                </div>
                <p className="text-neutral-300">Trend: <span className="font-semibold text-white">{data.growthTrend}</span></p>
                <p className="text-neutral-300">Industry Maturity: <span className="font-semibold text-white">{data.industryMaturity}</span></p>
                {data.careerGaps && data.careerGaps.length > 0 && (
                    <div className="bg-rose-500/10 p-4 rounded-xl border border-rose-500/20">
                        <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">Detected Career Gaps</h4>
                        <ul className="text-sm text-rose-200">
                            {data.careerGaps.map((gap: string, i: number) => <li key={i}>• {gap}</li>)}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}

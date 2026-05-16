export default function SkillGapIntelligence({ data }: { data: any }) {
    return (
        <div className="bg-neutral-800/50 p-6 rounded-2xl border border-neutral-700">
            <h3 className="text-xl font-bold tracking-tighter mb-6">Skill Gap Intelligence</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <h4 className="text-sm font-bold text-neutral-500 uppercase mb-2">Missing Skills</h4>
                    <ul className="space-y-1 text-sm text-neutral-300">
                        {data.missingSkills.map((s: string, i: number) => <li key={i}>• {s}</li>)}
                    </ul>
                </div>
                <div>
                    <h4 className="text-sm font-bold text-neutral-500 uppercase mb-2">Weak Technologies</h4>
                    <ul className="space-y-1 text-sm text-neutral-300">
                        {data.weakTechnologies.map((s: string, i: number) => <li key={i}>• {s}</li>)}
                    </ul>
                </div>
            </div>
            <div className="mt-6">
                <h4 className="text-sm font-bold text-neutral-500 uppercase mb-2">Priority Roadmap</h4>
                <ol className="space-y-1 text-sm text-neutral-300 list-decimal pl-4">
                    {data.priorityRoadmap.map((s: string, i: number) => <li key={i}>{s}</li>)}
                </ol>
            </div>
        </div>
    );
}

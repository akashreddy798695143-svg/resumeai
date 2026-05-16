import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY environment variable is required");
}

const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function analyzeResume(resumeText: string, mode: 'professional' | 'roast' = 'professional'): Promise<string> {
  const prompt = `You are an expert ${mode === 'professional' ? 'AI Career Intelligence Architect' : 'brutally honest, sarcastic roast comedian recruiter'}. Analyze the following resume deeply.
  
  Resume:
  ${resumeText}
  
  You are currently in ${mode} mode.
  Analyze the resume and provide a detailed structured JSON response with:
  {
    "recruiterAnalysis": {
      "hiringProbability": number (0-100),
      "recruiterConfidenceScore": number (0-10),
      "summary": string,
      "rejectionReasons": string[],
      "attentionHeatmap": {
          "strongSections": string[],
          "weakSections": string[],
          "ignoredSections": string[]
      },
      "atsScore": number (0-100),
      "strengths": string[],
      "weaknesses": string[],
      "improvements": string[],
      "optimizedResume": string
    },
    "psychologicalPersonalityEstimation": {
        "leadershipQuality": number (0-10),
        "communicationStrength": number (0-10),
        "teamCollaboration": number (0-10),
        "creativity": number (0-10),
        "confidenceLevel": number (0-10),
        "insights": string[]
    },
    "careerTimelineIntelligence": {
        "careerStabilityScore": number (0-10),
        "careerGaps": string[],
        "growthTrend": string,
        "industryMaturity": string
    },
    "skillGapIntelligence": {
        "missingSkills": string[],
        "weakTechnologies": string[],
        "priorityRoadmap": string[]
    },
    "industryComparison": {
        "competitiveComparison": string,
        "missingAchievements": string[],
        "missingKeywords": string[],
        "improvementSuggestions": string[]
    }
  }`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return response.text || "{}";
}

export async function interviewInterviewer(
  resumeText: string,
  history: { question: string; answer: string }[],
  round: number
): Promise<string> {
  const previousTurns = history
    .map((turn, i) => `Turn ${i + 1}:\nQuestion: ${turn.question}\nAnswer: ${turn.answer}`)
    .join("\n\n");

  const prompt = `You are an EXTREMELY STRICT, CRITICAL, and NO-NONSENSE Senior HR recruiter conducting a 3-round high-stakes interview.
  
  Resume: ${resumeText}
  
  Interview History:
  ${previousTurns || "No previous turns."}
  
  Current Round: ${round} of 3.
  
  Rules:
  - Round ${round} of 3. Round 1 is general, Round 2 focuses on experience, Round 3 is behavioral/technical deep dive.
  - Your goal is to EXPOSE weak candidates and verify actual competence.
  - Vague, generic, or non-quantifiable answers MUST be met with immediate, challenging follow-up questions asking for specific data, metrics, or detailed scenarios.
  - If an answer is weak, fluffy, or inconsistent with the resume, CUT through the fluff. Be blunt, critical, and demanding in your feedback.
  - Scoring:
    - Poor/Silent/Vague: 0-2 (Harshly reprimand).
    - Average/Generic: 3-5 (Criticize for lack of depth).
    - Specific/Quantifiable: 6-10 (Acknowledge, but test deeper).

  Provide a structured JSON response:
  {
    "nextQuestion": "Challenging follow-up based on resume inconsistencies or need for more metrics.",
    "score": number (0-10),
    "feedback": "Blunt, critical, and specific feedback on why the answer was sufficient or failed."
  }
  
  If the interview is complete based on progress, set nextQuestion to "INTERVIEW_COMPLETE".`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return response.text || '{"nextQuestion": "INTERVIEW_COMPLETE", "score": 0, "feedback": "Interview failed."}';
}

export async function matchJob(resumeText: string, jobDescription: string): Promise<string> {
  const prompt = `You are an expert AI Career Intelligence Architect. Analyze the following resume against the given job description and provide a detailed structured JSON response to estimate matching probability and provide actionable advice.
  
  Resume:
  ${resumeText}
  
  Job Description:
  ${jobDescription}
  
  Analyze and provide a structured JSON response with:
  {
    "matchScore": number (0-100),
    "missingSkills": string[],
    "keywordComparison": {
        "foundKeywords": string[],
        "missingKeywords": string[]
    },
    "atsCompatibility": number (0-100),
    "improvementSuggestions": string[],
    "optimizedResumeVersion": string
  }`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    },
  });

  return response.text || "{}";
}

export async function ocrResume(base64Data: string, mimeType: string): Promise<string> {
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
         text: "Extract all text from this resume image or PDF accurately. Return only the full extracted text, maintaining any structure/layout cues if possible as plain text."
      },
      {
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      }
    ],
  });

  return response.text || "";
}

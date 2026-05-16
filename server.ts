import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { analyzeResume, interviewInterviewer, matchJob, ocrResume } from "./src/services/geminiService";

async function startServer() {
  const app = express();
  const PORT = 3000;
  const __dirname = path.dirname(fileURLToPath(import.meta.url));

  // API routes
  app.use(express.json({ limit: '50mb' }));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Example API route for resume analysis
  app.post("/api/analyze", async (req, res) => {
    try {
      const { resumeText, mode } = req.body;
      const rawAnalysis = await analyzeResume(resumeText, mode);
      
      // Clean up potential Markdown code block wrappers
      const cleanedAnalysis = rawAnalysis.replace(/```json/g, '').replace(/```/g, '').trim();
      
      res.json({ analysis: JSON.parse(cleanedAnalysis) });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze" });
    }
  });

  app.post("/api/interview/generate-question", async (req, res) => {
    try {
      const { resumeText, round } = req.body;
      const initialQuestion = "Tell me about yourself based on your resume.";
      res.json({ question: initialQuestion });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate question" });
    }
  });

  app.post("/api/interview/analyze-answer", async (req, res) => {
    try {
      const { resumeText, history, round } = req.body;
      
      const analysis = await interviewInterviewer(resumeText, history, round);
      const cleanedAnalysis = analysis.replace(/```json/g, '').replace(/```/g, '').trim();
      res.json(JSON.parse(cleanedAnalysis));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze answer" });
    }
  });

  app.post("/api/job-match", async (req, res) => {
    try {
      const { resumeText, jobDescription } = req.body;
      
      const rawAnalysis = await matchJob(resumeText, jobDescription);
      
      // Clean up potential Markdown code block wrappers
      const cleanedAnalysis = rawAnalysis.replace(/```json/g, '').replace(/```/g, '').trim();
      
      res.json({ analysis: JSON.parse(cleanedAnalysis) });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze job match" });
    }
  });

  app.post("/api/ocr", async (req, res) => {
    try {
      const { base64Data, mimeType } = req.body;
      const text = await ocrResume(base64Data, mimeType);
      res.json({ text });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "OCR failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

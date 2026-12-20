
import { useState } from "react";
import {
  Sparkles, FileSearch, ShieldCheck, Zap
} from "lucide-react";
import Analyzer from "./components/Analyzer";
import Results from "./components/Results";
import { analyzeResume } from "./utils/analyzer";
import type { AnalysisResult } from "./utils/analyzer";

export default function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);

  function handleAnalyze(resume: string, job: string) {
    setResult(analyzeResume(resume, job));

    setTimeout(() => {
      document.getElementById("results")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 100);
  }

  return (
    <div className="app">
      <header className="navbar">
        <a href="#" className="brand">
          <div className="brand-logo">
            <FileSearch size={23} />
          </div>
          <span>Resume<span className="brand-highlight">Match</span></span>
        </a>

        <div className="nav-label">
          <ShieldCheck size={16} />
          Private & Secure
        </div>
      </header>

      <main className="main-content">
        <section className="hero">
          <div className="hero-badge">
            <Sparkles size={14} />
            SMART RESUME ANALYSIS
          </div>

          <h1>
            Your next opportunity
            <br />
            starts with a <span>better match.</span>
          </h1>

          <p>
            Compare your resume against any job description.
            Discover keyword gaps and get actionable insights
            to improve your application.
          </p>

          <div className="hero-features">
            <span><Zap size={16} /> Instant analysis</span>
            <span><ShieldCheck size={16} /> Browser-based privacy</span>
            <span><FileSearch size={16} /> Keyword insights</span>
          </div>
        </section>

        <div className="section-title">
          <div>
            <span className="eyebrow">GET STARTED</span>
            <h2>Analyze your resume</h2>
          </div>
          <span className="step-label">01 — INPUT</span>
        </div>

        <Analyzer onAnalyze={handleAnalyze} />

        {result && (
          <div id="results" className="results-section">
            <div className="section-title">
              <div>
                <span className="eyebrow">YOUR RESULTS</span>
                <h2>Match insights</h2>
              </div>
              <span className="step-label">02 — ANALYSIS</span>
            </div>

            <Results
              result={result}
              onReset={() => {
                setResult(null);
                window.scrollTo({
                  top: 0,
                  behavior: "smooth"
                });
              }}
            />
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="brand footer-brand">
          <div className="brand-logo">
            <FileSearch size={19} />
          </div>
          Resume<span className="brand-highlight">Match</span>
        </div>

        <p>Make every application count.</p>
        <span>© {new Date().getFullYear()} ResumeMatch. MIT License.</span>
      </footer>
    </div>
  );
}

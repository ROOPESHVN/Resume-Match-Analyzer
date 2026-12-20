
import {
  CheckCircle2, XCircle, Lightbulb,
  FileText, RotateCcw, Download
} from "lucide-react";
import type { AnalysisResult } from "../utils/analyzer";
import ScoreCircle from "./ScoreCircle";

interface Props {
  result: AnalysisResult;
  onReset: () => void;
}

export default function Results({ result, onReset }: Props) {
  const status =
    result.score >= 75 ? "Strong Match" :
    result.score >= 50 ? "Moderate Match" :
    "Needs Improvement";

  function downloadReport() {
    const report = `
RESUME MATCH ANALYSIS REPORT
============================

Match Score: ${result.score}%
Status: ${status}

Resume Words: ${result.resumeWords}
Job Description Words: ${result.jobWords}

MATCHED KEYWORDS
${result.matched.map(k => "- " + k).join("\n")}

MISSING KEYWORDS
${result.missing.map(k => "- " + k).join("\n")}

SUGGESTIONS
${result.suggestions.map(s => "- " + s).join("\n")}

Note: This is a keyword-based estimate, not an assessment
of actual qualifications or a guaranteed ATS score.
`;

    const blob = new Blob([report], {
      type: "text/plain"
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "resume-analysis-report.txt";
    anchor.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="results">
      <div className="results-header">
        <div>
          <span className="eyebrow">ANALYSIS COMPLETE</span>
          <h2>Your Resume Analysis</h2>
          <p>Here is how your resume compares with the job description.</p>
        </div>

        <button className="secondary-button" onClick={onReset}>
          <RotateCcw size={16} />
          New Analysis
        </button>
      </div>

      <section className="score-panel">
        <div className="score-main">
          <ScoreCircle score={result.score} />
          <div>
            <span className="eyebrow">OVERALL COMPATIBILITY</span>
            <h3>{status}</h3>
            <p>
              {result.matched.length} out of {result.keywords.length}
              {" "}detected keywords matched.
            </p>
          </div>
        </div>

        <div className="stats">
          <div>
            <strong>{result.matched.length}</strong>
            <span>Matched</span>
          </div>
          <div>
            <strong>{result.missing.length}</strong>
            <span>Missing</span>
          </div>
          <div>
            <strong>{result.keywords.length}</strong>
            <span>Analyzed</span>
          </div>
        </div>
      </section>

      <div className="result-grid">
        <section className="panel">
          <div className="result-heading">
            <CheckCircle2 color="#16a34a" size={21} />
            <h3>Matched Keywords</h3>
            <span className="count green-count">
              {result.matched.length}
            </span>
          </div>

          {result.matched.length ? (
            <div className="keyword-list">
              {result.matched.map(word => (
                <span className="keyword matched" key={word}>
                  <CheckCircle2 size={13} />
                  {word}
                </span>
              ))}
            </div>
          ) : (
            <p className="empty-text">No matching keywords detected.</p>
          )}
        </section>

        <section className="panel">
          <div className="result-heading">
            <XCircle color="#dc2626" size={21} />
            <h3>Missing Keywords</h3>
            <span className="count red-count">
              {result.missing.length}
            </span>
          </div>

          {result.missing.length ? (
            <div className="keyword-list">
              {result.missing.map(word => (
                <span className="keyword missing" key={word}>
                  <XCircle size={13} />
                  {word}
                </span>
              ))}
            </div>
          ) : (
            <p className="empty-text">
              All detected keywords matched.
            </p>
          )}
        </section>
      </div>

      <section className="panel suggestions-panel">
        <div className="result-heading">
          <Lightbulb color="#d97706" size={22} />
          <h3>Recommendations to Improve Your Resume</h3>
        </div>

        {result.suggestions.map((suggestion, index) => (
          <div className="suggestion" key={index}>
            <span>{index + 1}</span>
            <p>{suggestion}</p>
          </div>
        ))}
      </section>

      <section className="panel summary-panel">
        <div className="result-heading">
          <FileText size={21} />
          <h3>Document Summary</h3>
        </div>

        <div className="summary-stats">
          <div>
            <strong>{result.resumeWords}</strong>
            <span>Resume words</span>
          </div>
          <div>
            <strong>{result.jobWords}</strong>
            <span>Job description words</span>
          </div>
        </div>

        <button className="download-button" onClick={downloadReport}>
          <Download size={17} />
          Download Analysis Report
        </button>
      </section>

      <p className="disclaimer">
        This analysis uses keyword matching and is an indicative tool.
        It does not reproduce proprietary ATS scoring or assess the
        quality, truthfulness or actual suitability of qualifications.
      </p>
    </div>
  );
}

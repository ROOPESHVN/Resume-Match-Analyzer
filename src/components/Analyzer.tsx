
import { useRef, useState } from "react";
import {
  Upload, FileText, X, Sparkles, Briefcase
} from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import mammoth from "mammoth";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

interface Props {
  onAnalyze: (resume: string, job: string) => void;
}

export default function Analyzer({ onAnalyze }: Props) {
  const [resume, setResume] = useState("");
  const [job, setJob] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file?: File) {
    if (!file) return;

    setError("");

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "docx", "txt"].includes(extension || "")) {
      setError("Please upload a PDF, DOCX or TXT file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      return;
    }

    setLoading(true);

    try {
      let text = "";

      if (extension === "txt") {
        text = await file.text();
      }

      if (extension === "docx") {
        const buffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({
          arrayBuffer: buffer
        });
        text = result.value;
      }

      if (extension === "pdf") {
        const buffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({
          data: new Uint8Array(buffer)
        }).promise;

        const pages: string[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();

          pages.push(
            content.items
              .map(item => "str" in item ? item.str : "")
              .join(" ")
          );
        }

        text = pages.join("\n");
        await pdf.destroy();
      }

      if (!text.trim()) {
        throw new Error(
          "No readable text found. Your PDF may be scanned or image-based."
        );
      }

      setResume(text);
      setFileName(file.name);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not read this file."
      );
    } finally {
      setLoading(false);
    }
  }

  function analyze() {
    setError("");

    if (!resume.trim()) {
      setError("Please upload your resume or paste its text.");
      return;
    }

    if (!job.trim()) {
      setError("Please enter the job description.");
      return;
    }

    if (resume.trim().length < 30 || job.trim().length < 30) {
      setError("Please provide more text for a meaningful analysis.");
      return;
    }

    onAnalyze(resume, job);
  }

  return (
    <div className="analyzer-grid">
      <section className="panel">
        <div className="panel-heading">
          <div className="heading-icon blue">
            <FileText size={20} />
          </div>
          <div>
            <h2>Your Resume</h2>
            <p>Upload or paste your resume</p>
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.txt"
          hidden
          onChange={e => handleFile(e.target.files?.[0])}
        />

        <button
          className="upload-area"
          onClick={() => fileRef.current?.click()}
          disabled={loading}
        >
          <Upload size={30} />
          <strong>
            {loading ? "Reading file..." : "Click to upload resume"}
          </strong>
          <span>PDF, DOCX or TXT · Maximum 10 MB</span>
        </button>

        {fileName && (
          <div className="file-info">
            <FileText size={18} />
            <span>{fileName}</span>
            <button
              className="icon-button"
              onClick={() => {
                setFileName("");
                setResume("");
                if (fileRef.current) fileRef.current.value = "";
              }}
              aria-label="Remove resume"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div className="divider-text">
          <span>OR PASTE RESUME TEXT</span>
        </div>

        <textarea
          className="text-area"
          placeholder="Paste your resume content here..."
          value={resume}
          onChange={e => {
            setResume(e.target.value);
            setFileName("");
          }}
          rows={12}
        />

        <div className="word-count">
          {resume.trim() ? resume.trim().split(/\s+/).length : 0} words
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div className="heading-icon purple">
            <Briefcase size={20} />
          </div>
          <div>
            <h2>Job Description</h2>
            <p>Paste your target job description</p>
          </div>
        </div>

        <textarea
          className="text-area job-area"
          placeholder="Paste the job description here...

Example:
We are looking for a React Developer with experience in JavaScript, TypeScript, HTML, CSS, REST APIs and Git..."
          value={job}
          onChange={e => setJob(e.target.value)}
          rows={19}
        />

        <div className="word-count">
          {job.trim() ? job.trim().split(/\s+/).length : 0} words
        </div>
      </section>

      <div className="analyze-container">
        {error && <p className="error-message">{error}</p>}

        <button
          className="analyze-button"
          onClick={analyze}
          disabled={loading}
        >
          <Sparkles size={19} />
          Analyze Resume Match
        </button>

        <p className="privacy-note">
          <span>🔒</span> Your resume stays in your browser.
        </p>
      </div>
    </div>
  );
}


export interface AnalysisResult {
  score: number;
  matched: string[];
  missing: string[];
  keywords: string[];
  suggestions: string[];
  resumeWords: number;
  jobWords: number;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "you", "your", "are",
  "our", "this", "that", "will", "from", "have", "has",
  "had", "was", "were", "can", "who", "what", "when",
  "where", "how", "their", "they", "them", "about",
  "into", "using", "use", "used", "work", "working",
  "ability", "skills", "experience", "years", "year",
  "role", "job", "team", "candidate", "required",
  "preferred", "including", "such", "other", "must",
  "should", "would", "could", "well", "strong",
  "knowledge", "responsibilities", "requirements",
  "looking", "seeking", "good", "excellent", "plus",
  "also", "both", "more", "than", "been", "being",
  "all", "any", "each", "its", "not", "but", "with",
  "within", "through", "across", "based", "able",
  "support", "develop", "provide", "manage"
]);

const SKILLS = [
  "javascript", "typescript", "python", "java", "c++",
  "c#", "react", "angular", "vue", "node.js", "nodejs",
  "express", "next.js", "html", "css", "tailwind",
  "bootstrap", "sql", "mysql", "postgresql", "mongodb",
  "firebase", "redis", "aws", "azure", "gcp", "docker",
  "kubernetes", "git", "github", "linux", "devops",
  "ci/cd", "machine learning", "deep learning",
  "artificial intelligence", "data science", "pandas",
  "numpy", "tensorflow", "pytorch", "power bi",
  "tableau", "excel", "data analysis", "statistics",
  "rest api", "graphql", "microservices", "agile",
  "scrum", "jira", "figma", "ui/ux", "communication",
  "leadership", "problem solving", "teamwork",
  "project management", "critical thinking",
  "time management", "marketing", "seo", "sales",
  "content writing", "financial analysis",
  "accounting", "testing", "automation",
  "selenium", "playwright", "jest", "cypress",
  "spring boot", "django", "flask", "fastapi",
  "data visualization", "networking", "cybersecurity",
  "wordpress", "php", "laravel", "swift", "kotlin",
  "figma", "canva", "communication skills"
];

function normalize(text: string): string {
  return text.toLowerCase()
    .replace(/[^\w\s.+#/-]/g, " ")
    .replace(/\s+/g, " ");
}

function containsPhrase(text: string, phrase: string): boolean {
  const escaped = phrase.replace(
    /[.*+?^${}()|[\]\\]/g, "\\$&"
  );

  return new RegExp(
    `(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`,
    "i"
  ).test(text);
}

function extractKeywords(jobText: string): string[] {
  const normalized = normalize(jobText);

  const skills = SKILLS.filter(skill =>
    containsPhrase(normalized, skill)
  );

  const words = normalized.match(/[a-z][a-z0-9+#.-]{2,}/g) || [];

  const frequency = new Map<string, number>();

  for (const word of words) {
    if (STOP_WORDS.has(word)) continue;
    if (SKILLS.includes(word)) continue;

    frequency.set(word, (frequency.get(word) || 0) + 1);
  }

  const commonWords = [...frequency.entries()]
    .filter(([, count]) => count >= 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);

  return [...new Set([...skills, ...commonWords])].slice(0, 35);
}

export function analyzeResume(
  resume: string,
  jobDescription: string
): AnalysisResult {
  const normalizedResume = normalize(resume);
  const normalizedJob = normalize(jobDescription);

  const keywords = extractKeywords(jobDescription);

  const matched = keywords.filter(keyword =>
    containsPhrase(normalizedResume, keyword)
  );

  const missing = keywords.filter(keyword =>
    !containsPhrase(normalizedResume, keyword)
  );

  const score = keywords.length
    ? Math.round((matched.length / keywords.length) * 100)
    : 0;

  const suggestions: string[] = [];

  if (missing.length > 0) {
    suggestions.push(
      `Consider addressing relevant missing keywords: ${missing.slice(0, 5).join(", ")}.`
    );
  }

  if (!/education|degree|university|college/i.test(resume)) {
    suggestions.push(
      "Consider adding an education section if relevant to the role."
    );
  }

  if (!/project|projects/i.test(resume)) {
    suggestions.push(
      "Include relevant projects to demonstrate practical experience."
    );
  }

  if (!/achievement|achievements|accomplished|improved|increased/i.test(resume)) {
    suggestions.push(
      "Add measurable achievements and results to strengthen your resume."
    );
  }

  if (resume.trim().split(/\s+/).length < 150) {
    suggestions.push(
      "Your resume is relatively short. Add relevant experience and accomplishments where appropriate."
    );
  }

  if (suggestions.length === 0) {
    suggestions.push(
      "Your resume covers the detected keywords well. Continue tailoring your achievements to the job requirements."
    );
  }

  return {
    score,
    matched,
    missing,
    keywords,
    suggestions,
    resumeWords: resume.trim().split(/\s+/).filter(Boolean).length,
    jobWords: jobDescription.trim().split(/\s+/).filter(Boolean).length
  };
}

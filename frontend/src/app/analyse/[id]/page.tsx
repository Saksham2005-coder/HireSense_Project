"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  Loader2, AlertTriangle, CheckCircle2, Copy, Download,
  ChevronDown, ChevronUp, Eye, ArrowUpRight, BookOpen,
  Sparkles, Shield, TrendingUp, DollarSign, FileText, Target,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import api from "@/lib/api";
import { cn, formatCurrency } from "@/lib/utils";
import type { Analysis, MissingSkill, RedFlag, Suggestion, RoadmapItem } from "@/types/api";

// ── Score Circle Component ──────────────────────────────────────────────────
function ScoreCircle({ score, label, size = 160 }: { score: number; label: string; size?: number }) {
  const r = (size - 16) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? "#059669" : score >= 60 ? "#D97706" : "#E11D48";
  const ringBg = score >= 80 ? "#ECFDF5" : score >= 60 ? "#FFFBEB" : "#FFF1F2";
  const ringStroke = score >= 80 ? "#D1FAE5" : score >= 60 ? "#FEF3C7" : "#FFE4E6";

  return (
    <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-white border border-[#E5E1D8]" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={ringStroke} strokeWidth="8" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          className="transition-all duration-[1500ms] ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center" style={{ marginTop: size / 2 - 20 }}>
        <span className="text-4xl font-display font-bold" style={{ color }}>{score}</span>
        <span className="text-xs text-[#78716C]">/100</span>
      </div>
      <p className="text-sm font-medium text-[#78716C] mt-1">{label}</p>
    </div>
  );
}

// ── Priority Badge ──────────────────────────────────────────────────────────
function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    high:   "bg-rose-50 text-rose-700 border-rose-200",
    medium: "bg-amber-50 text-amber-700 border-amber-200",
    low:    "bg-teal-50 text-teal-700 border-teal-200",
  };
  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase border", styles[priority] || styles.low)}>
      {priority}
    </span>
  );
}

export default function AnalysisPage() {
  const { id } = useParams<{ id: string }>();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [generatingCover, setGeneratingCover] = useState(false);
  const [showRecruiterView, setShowRecruiterView] = useState(false);
  const [rewriteResults, setRewriteResults] = useState<Record<string, Record<string, string>>>({});
  const [rewritingIdx, setRewritingIdx] = useState<number | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // ── Poll for analysis completion ────────────────────────────────────────
  const fetchAnalysis = useCallback(async () => {
    try {
      const res = await api.get(`/analyse/${id}`);
      const data = res.data.data;
      setAnalysis(data);
      if (data.status === "complete" || data.status === "failed") {
        setLoading(false);
      }
      return data.status;
    } catch {
      toast.error("Failed to load analysis");
      setLoading(false);
      return "failed";
    }
  }, [id]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    const poll = async () => {
      const status = await fetchAnalysis();
      if (status === "pending" || status === "processing") {
        interval = setInterval(async () => {
          const s = await fetchAnalysis();
          if (s === "complete" || s === "failed") clearInterval(interval);
        }, 2000);
      }
    };
    poll();
    return () => clearInterval(interval);
  }, [fetchAnalysis]);

  // ── Bullet rewrite handler ──────────────────────────────────────────────
  const handleRewrite = async (text: string, idx: number) => {
    setRewritingIdx(idx);
    try {
      const res = await api.post(`/analyse/${id}/rewrite`, { text, style: "aggressive" });
      setRewriteResults((prev) => ({ ...prev, [idx]: res.data.data.all_styles || res.data.data }));
    } catch {
      toast.error("Rewrite failed");
    } finally {
      setRewritingIdx(null);
    }
  };

  // ── Cover letter handler ────────────────────────────────────────────────
  const handleGenerateCoverLetter = async () => {
    setGeneratingCover(true);
    try {
      const res = await api.post(`/analyse/${id}/cover-letter`);
      setCoverLetter(res.data.data.coverLetter || res.data.data);
      toast.success("Cover letter generated!");
    } catch {
      toast.error("Cover letter generation failed");
    } finally {
      setGeneratingCover(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  // ── Loading state ───────────────────────────────────────────────────────
  if (loading || !analysis) {
    const step = analysis?.status === "processing" ? "Running AI analysis…" : "Preparing your analysis…";
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
        <div className="flex flex-col items-center gap-6 max-w-md text-center px-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-2 border-teal-200 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-teal-600 animate-spin" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-teal-100 animate-ping" />
          </div>
          <div>
            <h2 className="text-xl font-display font-semibold mb-2 text-[#1C1C17]">{step}</h2>
            <p className="text-[#78716C] text-sm">This usually takes 15–30 seconds. We&apos;re analyzing your resume against live job data.</p>
          </div>
          <div className="flex items-center gap-2">
            {["Parsing PDF", "Fetching jobs", "AI Analysis", "Complete"].map((s, i) => (
              <div key={s} className="flex items-center gap-1.5">
                <div className={cn("w-2 h-2 rounded-full", i <= 2 ? "bg-teal-500" : "bg-[#E5E1D8]")} />
                {i < 3 && <div className={cn("w-6 h-0.5", i < 2 ? "bg-teal-500" : "bg-[#E5E1D8]")} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (analysis.status === "failed") {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center">
        <div className="text-center space-y-4 px-6">
          <AlertTriangle className="w-16 h-16 text-rose-500 mx-auto" />
          <h2 className="text-2xl font-display font-bold text-[#1C1C17]">Analysis Failed</h2>
          <p className="text-[#78716C] max-w-sm">Something went wrong during analysis. Please try uploading your resume again.</p>
        </div>
      </div>
    );
  }

  // ── Parsed data ─────────────────────────────────────────────────────────
  const missingSkills: MissingSkill[] = (analysis.missingSkills as MissingSkill[]) || [];
  const redFlags: RedFlag[] = (analysis.redFlags as RedFlag[]) || [];
  const suggestions: Suggestion[] = (analysis.suggestions as Suggestion[]) || [];
  const roadmap: RoadmapItem[] = (analysis.roadmap as RoadmapItem[]) || [];
  const salaryBefore = analysis.salaryRangeBefore;
  const salaryAfter = analysis.salaryRangeAfter;

  // Skills chart data
  const skillChartData = missingSkills.slice(0, 12).map((s) => ({
    name: s.skill,
    demand: s.demandPct,
    color: s.priority === "high" ? "#E11D48" : s.priority === "medium" ? "#D97706" : "#0F766E",
  }));

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* ── A) Score Hero ──────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-[#E5E1D8] p-8 space-y-6" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8">
            <div className="relative"><ScoreCircle score={analysis.atsScore || 0} label="ATS Score" /></div>
            <div className="relative"><ScoreCircle score={analysis.hmScore || 0} label="Hiring Manager Score" /></div>
          </div>
          {analysis.personalityFingerprint && (
            <p className="text-center text-[#78716C] italic text-sm max-w-lg mx-auto">
              &ldquo;{analysis.personalityFingerprint}&rdquo;
            </p>
          )}
          <div className="flex items-center justify-center gap-2 text-xs text-[#78716C]">
            <span>Role: {analysis.jobRole}</span>
            {analysis.targetCompany && (<><span>•</span><span>Target: {analysis.targetCompany}</span></>)}
          </div>
        </div>

        {/* ── B) Missing Skills ──────────────────────────────────────────── */}
        {missingSkills.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Target className="w-5 h-5 text-cl-primary" />
              <h2 className="text-xl font-display font-semibold">Missing Skills</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {missingSkills.sort((a, b) => {
                const order = { high: 0, medium: 1, low: 2 };
                return (order[a.priority] ?? 2) - (order[b.priority] ?? 2);
              }).map((skill) => (
                <div key={skill.skill} className="bg-white rounded-2xl border border-[#E5E1D8] p-5 space-y-3 hover:border-teal-300 hover:shadow-md transition-all" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-[#1C1C17] text-sm">{skill.skill}</h3>
                    <PriorityBadge priority={skill.priority} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-[#78716C]">
                      <span>Market Demand</span>
                      <span className="font-medium">{skill.demandPct}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#E5E1D8] rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-teal-500 transition-all duration-1000 ease-out" style={{ width: `${skill.demandPct}%` }} />
                    </div>
                  </div>
                  {skill.salaryImpactInr > 0 && (
                    <p className="text-xs text-emerald-600 flex items-center gap-1">
                      <ArrowUpRight className="w-3 h-3" />
                      +{formatCurrency(skill.salaryImpactInr)} salary impact
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── C) Red Flags ───────────────────────────────────────────────── */}
        {redFlags.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-cl-danger" />
              <h2 className="text-xl font-display font-semibold">Red Flags</h2>
            </div>
            <div className="space-y-3">
              {redFlags.map((flag, i) => (
                <div key={i} className={cn(
                  "rounded-2xl border p-5 space-y-2",
                  flag.severity === "high"   ? "bg-rose-50 border-rose-200" :
                  flag.severity === "medium" ? "bg-amber-50 border-amber-200" :
                                              "bg-white border-[#E5E1D8]"
                )}>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={cn("w-4 h-4", flag.severity === "high" ? "text-rose-600" : flag.severity === "medium" ? "text-amber-600" : "text-[#78716C]")} />
                    <span className="text-sm font-semibold capitalize text-[#1C1C17]">{flag.type}</span>
                    <PriorityBadge priority={flag.severity} />
                  </div>
                  <p className="text-sm text-[#78716C]">{flag.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── D) Bullet Point Rewriter ───────────────────────────────────── */}
        {suggestions.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-violet-400" />
              <h2 className="text-xl font-display font-semibold">Bullet Point Rewriter</h2>
            </div>
            <div className="space-y-3">
              {suggestions.filter((s) => s.type === "bullet").slice(0, 6).map((s, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-[#E5E1D8] p-5 space-y-3" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="text-xs text-[#78716C] mb-1">{s.section}</p>
                      <p className="text-sm text-[#1C1C17]">{s.original}</p>
                    </div>
                    <button onClick={() => handleRewrite(s.original, idx)} disabled={rewritingIdx === idx}
                      className="flex-shrink-0 px-4 py-2 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 text-xs font-semibold hover:bg-teal-100 transition-colors disabled:opacity-50">
                      {rewritingIdx === idx ? <Loader2 className="w-4 h-4 animate-spin" /> : "Rewrite"}
                    </button>
                  </div>
                  {s.rewritten && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                      <p className="text-xs text-emerald-600 font-medium mb-1">AI Suggestion</p>
                      <p className="text-sm text-[#1C1C17]">{s.rewritten}</p>
                      <button onClick={() => copyToClipboard(s.rewritten)} className="mt-2 flex items-center gap-1 text-xs text-[#78716C] hover:text-teal-600">
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                    </div>
                  )}
                  {rewriteResults[idx] && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {(["conservative", "aggressive", "startup"] as const).map((style) => (
                        <div key={style} className="bg-[#F7F5F0] rounded-xl p-3 space-y-2">
                          <p className="text-xs font-semibold capitalize text-teal-700">{style}</p>
                          <p className="text-sm text-[#1C1C17]">{rewriteResults[idx][style]}</p>
                          <button onClick={() => copyToClipboard(rewriteResults[idx][style])} className="flex items-center gap-1 text-xs text-[#78716C] hover:text-teal-600"><Copy className="w-3 h-3" /> Copy</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── E) Salary Intelligence ─────────────────────────────────────── */}
        {salaryBefore && salaryAfter && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <DollarSign className="w-5 h-5 text-cl-success" />
              <h2 className="text-xl font-display font-semibold">Salary Intelligence</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 space-y-3">
                <p className="text-sm font-medium text-[#78716C]">Current Resume</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-display font-bold text-[#1C1C17]">{formatCurrency(salaryBefore.min)}</span>
                  <span className="text-[#78716C]">—</span>
                  <span className="text-2xl font-display font-bold text-[#1C1C17]">{formatCurrency(salaryBefore.max)}</span>
                </div>
                <div className="w-full h-2.5 bg-[#E5E1D8] rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-400" style={{ width: "60%" }} />
                </div>
              </div>
              <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6 space-y-3">
                <p className="text-sm font-medium text-emerald-600">After Adding Top Skills</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-display font-bold text-emerald-700">{formatCurrency(salaryAfter.min)}</span>
                  <span className="text-[#78716C]">—</span>
                  <span className="text-2xl font-display font-bold text-emerald-700">{formatCurrency(salaryAfter.max)}</span>
                </div>
                <div className="w-full h-2.5 bg-emerald-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500" style={{ width: "85%" }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── F) Skill Demand Chart ──────────────────────────────────────── */}
        {skillChartData.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              <h2 className="text-xl font-display font-semibold">Skill Demand Heatmap</h2>
            </div>
            <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6" style={{ height: 400 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillChartData} layout="vertical" margin={{ left: 80 }}>
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: "#78716C", fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" tick={{ fill: "#1C1C17", fontSize: 12 }} width={80} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E1D8", borderRadius: 12, color: "#1C1C17", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}
                    formatter={(value: number) => [`${value}%`, "Market Demand"]}
                  />
                  <Bar dataKey="demand" radius={[0, 6, 6, 0]}>
                    {skillChartData.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* ── G) Learning Roadmap ────────────────────────────────────────── */}
        {roadmap.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              <h2 className="text-xl font-display font-semibold">Learning Roadmap</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((week) => {
                const weekItems = roadmap.filter((r) => r.week === week);
                return (
                  <div key={week} className="bg-white rounded-2xl border border-[#E5E1D8] p-5 space-y-3" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-sm font-bold text-teal-700">W{week}</div>
                      <h3 className="font-semibold text-[#1C1C17]">Week {week}</h3>
                    </div>
                    {weekItems.map((item, i) => (
                      <div key={i} className="space-y-1">
                        <p className="text-sm font-medium text-[#1C1C17]">{item.skill}</p>
                        {item.resources?.map((url, ri) => (
                          <a key={ri} href={url} target="_blank" rel="noopener noreferrer"
                            className="text-xs text-teal-600 hover:text-teal-700 flex items-center gap-1 truncate">
                            <ArrowUpRight className="w-3 h-3" />{url.replace(/https?:\/\//, "").slice(0, 40)}
                          </a>
                        ))}
                      </div>
                    ))}
                    {weekItems.length === 0 && <p className="text-xs text-[#78716C]">No items for this week.</p>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── H) Cover Letter Generator ──────────────────────────────────── */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-violet-400" />
            <h2 className="text-xl font-display font-semibold">Cover Letter Generator</h2>
          </div>
          <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 space-y-4">
            {coverLetter ? (
              <>
                <textarea value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={12}
                  className="w-full bg-[#F7F5F0] border border-[#E5E1D8] rounded-xl p-4 text-sm leading-relaxed text-[#1C1C17] focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 resize-y" />
                <div className="flex gap-3">
                  <button onClick={() => copyToClipboard(coverLetter)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-50 text-teal-700 border border-teal-200 text-sm font-medium hover:bg-teal-100 transition-colors">
                    <Copy className="w-4 h-4" /> Copy
                  </button>
                  <button onClick={() => { const blob = new Blob([coverLetter], { type: "text/plain" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "cover_letter.txt"; a.click(); }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-[#1C1C17] text-sm font-medium hover:bg-[#F7F5F0] transition-colors border border-[#E5E1D8]">
                    <Download className="w-4 h-4" /> Download .txt
                  </button>
                </div>
              </>
            ) : (
              <button onClick={handleGenerateCoverLetter} disabled={generatingCover}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold transition-all shadow-md shadow-teal-600/20 disabled:opacity-50 text-sm">
                {generatingCover ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                Generate Cover Letter
              </button>
            )}
          </div>
        </div>

        {/* ── I) Recruiter View Mode ─────────────────────────────────────── */}
        <div className="space-y-4">
          <button
            onClick={() => setShowRecruiterView(!showRecruiterView)}
            className="flex items-center gap-3 text-[#78716C] hover:text-[#1C1C17] transition-colors"
          >
            <Eye className="w-5 h-5" />
            <span className="text-xl font-display font-semibold">Recruiter ATS View</span>
            {showRecruiterView ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showRecruiterView && (
            <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6">
              <p className="text-xs text-[#78716C] mb-3">This is what an ATS parser sees from your resume:</p>
              <div className="bg-[#F7F5F0] rounded-xl p-4 font-mono text-sm leading-relaxed text-[#78716C] whitespace-pre-wrap max-h-96 overflow-y-auto border border-[#E5E1D8]">
                {analysis.personalityFingerprint || "Resume text data not available in this view. Full text is processed server-side for privacy."}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useDropzone } from "react-dropzone";
import {
  Upload, FileText, TrendingUp, Zap, Clock, ChevronRight,
  Loader2, BarChart3, Target, Sparkles, CheckCircle2,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useResumeStore } from "@/store/useResumeStore";
import { JOB_ROLES, COMPANY_TYPES, PLAN_LIMITS } from "@/lib/constants";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Analysis, Resume } from "@/types/api";

type UploadStep = "idle" | "uploading" | "parsing" | "fetching" | "analysing" | "complete";
const STEPS: UploadStep[] = ["uploading", "parsing", "fetching", "analysing", "complete"];
const STEP_LABELS: Record<UploadStep, string> = {
  idle: "",
  uploading: "Uploading PDF…",
  parsing: "Parsing resume text…",
  fetching: "Fetching live job data…",
  analysing: "Running AI analysis…",
  complete: "Analysis complete!",
};

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { resumes, setResumes } = useResumeStore();
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [jobRole, setJobRole] = useState(JOB_ROLES[0]);
  const [companyType, setCompanyType] = useState(COMPANY_TYPES[0]);
  const [uploadStep, setUploadStep] = useState<UploadStep>("idle");

  const fetchData = useCallback(async () => {
    try {
      const [resumeRes, analysisRes] = await Promise.allSettled([
        api.get("/resume/"),
        api.get("/analyse/recent"),
      ]);
      if (resumeRes.status === "fulfilled") setResumes(resumeRes.value.data.data);
      if (analysisRes.status === "fulfilled") setAnalyses(analysisRes.value.data.data || []);
    } catch { /* empty state */ } finally { setLoading(false); }
  }, [setResumes]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length > 0) setSelectedFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    onDropRejected: () => toast.error("Only PDF files under 5MB are accepted."),
  });

  const handleAnalyse = async () => {
    if (!selectedFile) return toast.error("Please select a PDF file first.");
    try {
      setUploadStep("uploading");
      const formData = new FormData();
      formData.append("resume", selectedFile);
      formData.append("label", selectedFile.name.replace(".pdf", ""));
      const uploadRes = await api.post("/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const resume: Resume = uploadRes.data.data;

      setUploadStep("parsing");
      await new Promise((r) => setTimeout(r, 500));
      setUploadStep("fetching");
      await new Promise((r) => setTimeout(r, 500));
      setUploadStep("analysing");

      const analyseRes = await api.post("/analyse/", {
        resumeId: resume.id,
        jobRole,
        targetCompany: companyType,
      });

      setUploadStep("complete");
      toast.success("Analysis complete! Redirecting…");
      setTimeout(() => { router.push(`/analyse/${analyseRes.data.data.analysisId}`); }, 900);
    } catch (err: unknown) {
      setUploadStep("idle");
      const error = err as { response?: { data?: { error?: string; code?: string } } };
      if (error.response?.data?.code === "PLAN_LIMIT") {
        toast.error("Free plan limit reached. Upgrade to Pro for unlimited analyses.");
      } else {
        toast.error(error.response?.data?.error || "Upload failed. Please try again.");
      }
    }
  };

  const avgScore = analyses.length > 0
    ? Math.round(analyses.filter((a) => a.atsScore).reduce((s, a) => s + (a.atsScore || 0), 0) / analyses.filter((a) => a.atsScore).length)
    : 0;
  const planLimit = PLAN_LIMITS[user?.plan as keyof typeof PLAN_LIMITS || "free"];
  const usedAnalyses = user?.analysesUsedThisMonth || 0;

  const scoreColor = (s: number) => s >= 80 ? "text-emerald-600" : s >= 60 ? "text-amber-600" : "text-rose-600";
  const scoreBg = (s: number) => s >= 80 ? "bg-emerald-50 border-emerald-200" : s >= 60 ? "bg-amber-50 border-amber-200" : "bg-rose-50 border-rose-200";

  const selectClass = "w-full px-4 py-3 rounded-xl bg-[#F7F5F0] border border-[#E5E1D8] text-[#1C1C17] focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-sm";

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl">
      {/* ── Welcome ──────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[#1C1C17]">
            Good to see you, <span className="text-teal-600">{user?.name || "there"}</span> 👋
          </h1>
          <p className="text-sm text-[#78716C] mt-1">
            {usedAnalyses} of {planLimit.analysesPerMonth === Infinity ? "∞" : planLimit.analysesPerMonth} analyses used this month
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200 capitalize">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
          {user?.plan || "free"} plan
        </span>
      </div>

      {/* ── Quick Stats ──────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Avg ATS Score", value: avgScore ? `${avgScore}` : "—", sub: avgScore ? "/ 100" : "No data", icon: Target, accent: "text-teal-600", bg: "bg-teal-50 border-teal-100" },
          { label: "Total Analyses", value: String(analyses.length || 0), sub: "all time", icon: BarChart3, accent: "text-violet-600", bg: "bg-violet-50 border-violet-100" },
          { label: "Resumes Uploaded", value: String(resumes.length || 0), sub: "in library", icon: FileText, accent: "text-amber-600", bg: "bg-amber-50 border-amber-100" },
          { label: "This Month", value: String(usedAnalyses), sub: "analyses run", icon: TrendingUp, accent: "text-emerald-600", bg: "bg-emerald-50 border-emerald-100" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-[#E5E1D8] p-5 hover:shadow-md transition-all duration-200" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center mb-3 ${stat.bg}`}>
              <stat.icon className={`w-4.5 h-4.5 ${stat.accent}`} style={{ width: "18px", height: "18px" }} />
            </div>
            <div className="flex items-baseline gap-1">
              <p className={`text-2xl font-display font-bold ${stat.accent}`}>{stat.value}</p>
              <p className="text-xs text-[#78716C]">{stat.sub}</p>
            </div>
            <p className="text-xs text-[#78716C] mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ── Upload Card ───────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#E5E1D8] p-6 lg:p-8" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.03)" }}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-teal-600" />
          </div>
          <div>
            <h2 className="text-lg font-display font-semibold text-[#1C1C17]">Analyse New Resume</h2>
            <p className="text-sm text-[#78716C]">Upload a PDF and get AI-powered career insights in seconds.</p>
          </div>
        </div>

        {uploadStep !== "idle" ? (
          <div className="py-10 flex flex-col items-center gap-6">
            {uploadStep === "complete" ? (
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center">
                <Loader2 className="w-7 h-7 text-teal-600 animate-spin" />
              </div>
            )}
            <p className="text-base font-semibold text-[#1C1C17]">{STEP_LABELS[uploadStep]}</p>
            {/* Step dots */}
            <div className="flex items-center gap-2">
              {STEPS.map((step, i) => {
                const currentIdx = STEPS.indexOf(uploadStep);
                return (
                  <div key={step} className="flex items-center gap-2">
                    <div className={cn("w-2.5 h-2.5 rounded-full transition-all duration-500",
                      i <= currentIdx ? "bg-teal-500 scale-110" : "bg-[#E5E1D8]"
                    )} />
                    {i < STEPS.length - 1 && (
                      <div className={cn("w-8 h-0.5 transition-colors duration-500",
                        i < currentIdx ? "bg-teal-500" : "bg-[#E5E1D8]"
                      )} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Dropzone */}
            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200",
                isDragActive
                  ? "border-teal-500 bg-teal-50"
                  : selectedFile
                  ? "border-emerald-400 bg-emerald-50"
                  : "border-[#E5E1D8] hover:border-teal-400 hover:bg-teal-50/50"
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-3">
                {selectedFile ? (
                  <>
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 border border-emerald-200 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-emerald-600" />
                    </div>
                    <p className="font-semibold text-emerald-700 text-sm">{selectedFile.name}</p>
                    <p className="text-xs text-[#78716C]">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB · Click to change</p>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-xl bg-[#F7F5F0] border border-[#E5E1D8] flex items-center justify-center">
                      <Upload className="w-6 h-6 text-[#78716C]" />
                    </div>
                    <p className="font-medium text-[#1C1C17] text-sm">
                      {isDragActive ? "Drop your PDF here" : "Drag & drop your resume PDF"}
                    </p>
                    <p className="text-xs text-[#78716C]">or click to browse · PDF only, max 5MB</p>
                  </>
                )}
              </div>
            </div>

            {/* Options + CTA */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="job-role-select" className="text-sm font-medium text-[#1C1C17]">Target Job Role</label>
                <select id="job-role-select" value={jobRole} onChange={(e) => setJobRole(e.target.value)} className={selectClass}>
                  {JOB_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="company-type-select" className="text-sm font-medium text-[#1C1C17]">Target Company Type</label>
                <select id="company-type-select" value={companyType} onChange={(e) => setCompanyType(e.target.value)} className={selectClass}>
                  {COMPANY_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>

              <button
                onClick={handleAnalyse}
                disabled={!selectedFile}
                className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-3.5 rounded-xl transition-all duration-200 shadow-md shadow-teal-600/20 hover:shadow-teal-600/30 disabled:opacity-40 disabled:cursor-not-allowed text-sm mt-2"
              >
                <Zap className="w-4 h-4" />
                Analyse Resume
              </button>

              <p className="text-xs text-[#78716C] text-center">✓ Results ready in ~30 seconds</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Recent Analyses ───────────────────────────────────── */}
      <div className="space-y-4">
        <h2 className="text-lg font-display font-semibold text-[#1C1C17]">Recent Analyses</h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-[#E5E1D8] p-5 animate-pulse space-y-3">
                <div className="h-4 bg-[#E5E1D8] rounded w-2/3" />
                <div className="h-3 bg-[#E5E1D8] rounded w-1/2" />
                <div className="h-8 bg-[#E5E1D8] rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : analyses.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5E1D8] p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-7 h-7 text-teal-600" />
            </div>
            <h3 className="text-base font-semibold text-[#1C1C17] mb-2">No analyses yet</h3>
            <p className="text-sm text-[#78716C] max-w-sm mx-auto leading-relaxed">
              Upload your first resume above to get AI-powered ATS scoring, skill gap analysis, and career intelligence.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analyses.map((analysis) => (
              <button
                key={analysis.id}
                onClick={() => router.push(`/analyse/${analysis.id}`)}
                className="bg-white rounded-2xl border border-[#E5E1D8] p-5 text-left hover:border-teal-300 hover:shadow-md transition-all duration-200 group"
                style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-[#1C1C17] truncate">{analysis.jobRole}</span>
                  <span className={cn(
                    "px-2.5 py-0.5 rounded-full text-xs font-medium capitalize",
                    analysis.status === "complete" ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : analysis.status === "processing" ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : analysis.status === "failed" ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-teal-50 text-teal-700 border border-teal-200"
                  )}>
                    {analysis.status}
                  </span>
                </div>

                {analysis.atsScore !== undefined && analysis.atsScore !== null && (
                  <div className={cn("inline-flex items-baseline gap-1.5 px-3 py-1.5 rounded-xl border mb-3", scoreBg(analysis.atsScore))}>
                    <span className={cn("text-2xl font-display font-bold", scoreColor(analysis.atsScore))}>
                      {analysis.atsScore}
                    </span>
                    <span className="text-xs font-medium text-[#78716C]">ATS Score</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#78716C] flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(analysis.createdAt).toLocaleDateString()}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#78716C] group-hover:text-teal-600 transition-colors" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

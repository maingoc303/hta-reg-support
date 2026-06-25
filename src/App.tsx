/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import Markdown from "react-markdown";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import {
  TrendingUp,
  FileText,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Upload,
  Globe2,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Zap,
  CheckSquare,
  Square,
  FileCheck2,
  Info,
  Layers,
  Sparkles,
  RefreshCw,
  Search,
  PlusCircle,
  Activity,
  ChevronRight,
  GitCompare,
  ExternalLink,
  Calendar,
  Award,
  Printer,
  Download,
  Mail,
  Send,
  Database,
  Trash2,
  Sun,
  Moon
} from "lucide-react";
import { HTA_AGENCIES, MANDATORY_DOCUMENTS, INITIAL_SUBMISSIONS, PRE_CONFIGURED_ALERTS } from "./data/htaAgencies";
import { Submission, EvaluationResult, DocumentItem, PolicyAlert, RegionId, ActionableRecommendation, ProductType } from "./types";
import { REGULATORY_VERSIONS } from "./data/regulatoryGraphData";

export default function App() {
  // --- Persistent Local States ---
  const [submissions, setSubmissions] = useState<Submission[]>(() => {
    const saved = localStorage.getItem("hta_submissions");
    return saved ? JSON.parse(saved) : INITIAL_SUBMISSIONS;
  });

  const [activeSubmissionId, setActiveSubmissionId] = useState<string>(() => {
    const saved = localStorage.getItem("hta_submissions");
    const parsed = saved ? JSON.parse(saved) : INITIAL_SUBMISSIONS;
    return parsed.length > 0 ? parsed[0].id : "";
  });

  const [documents, setDocuments] = useState<DocumentItem[]>(() => {
    const saved = localStorage.getItem("hta_documents");
    return saved ? JSON.parse(saved) : MANDATORY_DOCUMENTS;
  });

  const [evaluations, setEvaluations] = useState<{ [subId: string]: EvaluationResult }>(() => {
    const saved = localStorage.getItem("hta_evaluations");
    return saved ? JSON.parse(saved) : {};
  });

  const [alerts, setAlerts] = useState<PolicyAlert[]>(() => {
    const saved = localStorage.getItem("hta_alerts");
    return saved ? JSON.parse(saved) : PRE_CONFIGURED_ALERTS;
  });

  const [activeTab, setActiveTab] = useState<"submissions" | "ai-advisor" | "policy-alerts" | "guidelines" | "knowledge-base">("submissions");
  
  // --- Background Theme selection: day or night ---
  const [theme, setTheme] = useState<"day" | "night">(() => {
    const saved = localStorage.getItem("hta_theme");
    return saved === "day" ? "day" : "night";
  });

  useEffect(() => {
    localStorage.setItem("hta_theme", theme);
  }, [theme]);
  
  // --- Expert Knowledge RAG States ---
  const [knowledgeItems, setKnowledgeItems] = useState<any[]>([]);
  const [isLoadingKnowledge, setIsLoadingKnowledge] = useState<boolean>(false);
  const [showAddKnowledgeForm, setShowAddKnowledgeForm] = useState<boolean>(false);
  const [newKName, setNewKName] = useState("");
  const [newKAuthor, setNewKAuthor] = useState("");
  const [newKRegions, setNewKRegions] = useState<string>("EU");
  const [newKRules, setNewKRules] = useState<string>("");
  const [newKArchitecture, setNewKArchitecture] = useState("");
  const [newKId, setNewKId] = useState("");

  const [filterRegion, setFilterRegion] = useState<"ALL" | RegionId>("ALL");

  // --- Modal or Creation Form States ---
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<ProductType>("Therapeutic");
  const [newArea, setNewArea] = useState("");
  const [newClinical, setNewClinical] = useState<Submission["clinicalEvidence"]>("phase_3_rct");
  const [newEfficacy, setNewEfficacy] = useState<Submission["comparativeEfficacy"]>("superior");
  const [newEconomic, setNewEconomic] = useState<Submission["economicApproach"]>("cost_utility");
  const [newPatient, setNewPatient] = useState<Submission["patientDataIncluded"]>("robust");
  const [newBudget, setNewBudget] = useState<Submission["budgetImpact"]>("medium");
  const [newRegions, setNewRegions] = useState<RegionId[]>(["EU", "UK"]);

  // --- AI Consultation Inputs ---
  const [consultQuery, setConsultQuery] = useState("");
  const [consultRegion, setConsultRegion] = useState<RegionId | "Global">("Global");
  const [consultAnswer, setConsultAnswer] = useState<string | null>(null);
  const [isConsulting, setIsConsulting] = useState(false);

  // --- General UI States ---
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadTargetDocId, setUploadTargetDocId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Regulatory Knowledge Graph States ---
  const [selectedGraphRegion, setSelectedGraphRegion] = useState<RegionId>("EU");
  const [selectedVersionId, setSelectedVersionId] = useState<string>("eu-jca-v2");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>("center");

  // Reset version selection when graph region changes
  useEffect(() => {
    const matchingVersions = REGULATORY_VERSIONS.filter(v => v.region === selectedGraphRegion);
    const activeVersion = matchingVersions.find(v => v.status === "Active") || matchingVersions[0];
    if (activeVersion) {
      setSelectedVersionId(activeVersion.id);
      setSelectedNodeId("center");
    }
  }, [selectedGraphRegion]);

  // --- New Resource Modal and Report States ---
  const [activeResourceModal, setActiveResourceModal] = useState<"none" | "guidance" | "tutorial" | "example" | "contact">("none");
  const [isSummaryReportOpen, setIsSummaryReportOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // --- Synchronize to LocalStorage ---
  useEffect(() => {
    localStorage.setItem("hta_submissions", JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    localStorage.setItem("hta_documents", JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem("hta_evaluations", JSON.stringify(evaluations));
  }, [evaluations]);

  useEffect(() => {
    localStorage.setItem("hta_alerts", JSON.stringify(alerts));
  }, [alerts]);

  const activeSubmission = submissions.find(s => s.id === activeSubmissionId) || submissions[0];

  // If activeSubmission was deleted, fall back
  useEffect(() => {
    if (!activeSubmission && submissions.length > 0) {
      setActiveSubmissionId(submissions[0].id);
    }
  }, [submissions, activeSubmission]);

  // --- Expert Knowledge RAG Mechanics ---
  const fetchKnowledgeBase = async () => {
    setIsLoadingKnowledge(true);
    try {
      const res = await fetch("/api/knowledge-base");
      if (res.ok) {
        const data = await res.json();
        setKnowledgeItems(data);
      }
    } catch (e) {
      console.error("Failed to fetch expert reference rules:", e);
    } finally {
      setIsLoadingKnowledge(false);
    }
  };

  useEffect(() => {
    fetchKnowledgeBase();
  }, []);

  const toggleKnowledgeActive = async (item: any) => {
    try {
      const updated = { ...item, active: !item.active };
      const res = await fetch("/api/knowledge-base", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        fetchKnowledgeBase();
        // If there is an active evaluation, re-run to dynamically adapt
        if (activeSubmission && evaluations[activeSubmission.id]) {
          setTimeout(() => {
            triggerEvaluation();
          }, 200);
        }
      }
    } catch (e) {
      console.error("Error toggling expert rules status:", e);
    }
  };

  const handleSaveKnowledgeItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKName.trim() || !newKId.trim()) return;

    const formattedId = newKId.toLowerCase().replace(/[^a-z0-9_\-]/g, "");
    const generatedRules = newKRules
      .split("\n")
      .map(r => r.trim())
      .filter(r => r.length > 0);

    const payload = {
      id: formattedId,
      name: newKName,
      active: true,
      author: newKAuthor || "Scientific Expert Team",
      applicableRegions: newKRegions.split(",").map(r => r.trim().toUpperCase()),
      rules: generatedRules,
      architectureDetails: newKArchitecture,
      updatedAt: new Date().toISOString().split("T")[0]
    };

    try {
      const res = await fetch("/api/knowledge-base", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setNewKId("");
        setNewKName("");
        setNewKAuthor("");
        setNewKRegions("EU");
        setNewKRules("");
        setNewKArchitecture("");
        setShowAddKnowledgeForm(false);
        fetchKnowledgeBase();
        
        if (activeSubmission && evaluations[activeSubmission.id]) {
          setTimeout(() => {
            triggerEvaluation();
          }, 200);
        }
      }
    } catch (e) {
      console.error("Failed to append custom expert guideline:", e);
    }
  };

  const handleDeleteKnowledgeItem = async (id: string) => {
    try {
      const res = await fetch(`/api/knowledge-base/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchKnowledgeBase();
        if (activeSubmission && evaluations[activeSubmission.id]) {
          setTimeout(() => {
            triggerEvaluation();
          }, 200);
        }
      }
    } catch (e) {
      console.error("Failed to delete expert module:", e);
    }
  };

  // --- File Upload Mechanics (Drag & Drop) ---
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processMockUpload = (fileName: string, fileSizeVal: number) => {
    if (!uploadTargetDocId) return;
    const sizeInMB = (fileSizeVal / (1024 * 1024)).toFixed(1) + " MB";
    const dateStr = new Date().toISOString().split("T")[0];

    setDocuments(prev =>
      prev.map(doc => {
        if (doc.id === uploadTargetDocId) {
          return {
            ...doc,
            uploaded: true,
            fileName,
            fileSize: sizeInMB,
            lastModified: dateStr,
            reviewStatus: "Verified" // Grant instantaneous clinical verification
          };
        }
        return doc;
      })
    );
    setUploadTargetDocId(null);

    // Automatically write down and save the shared document to the knowledge base folder for future appraisals
    try {
      const cleanFileName = fileName.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
      const payload = {
        id: `shared_doc_${cleanFileName}`,
        name: `Shared Doc: ${fileName}`,
        active: true,
        author: "Uploaded Regulatory Document",
        applicableRegions: activeSubmission?.regions || ["Global"],
        rules: [
          `RULE: Align evaluation and clinical comparisons with shared regulatory guidelines in file '${fileName}'.`,
          `RULE: Check comparator protocols and patient quality of life parameters defined in '${fileName}'.`
        ],
        architectureDetails: `Automatically registered from uploaded document '${fileName}' (${sizeInMB}) on ${dateStr}.`
      };

      fetch("/api/knowledge-base", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(res => {
        if (res.ok) {
          fetchKnowledgeBase(); // Refresh knowledge-base files list
        }
      });
    } catch (e) {
      console.error("Error auto-registering uploaded document as knowledge-base rule:", e);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processMockUpload(file.name, file.size);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processMockUpload(file.name, file.size);
    }
  };

  // --- Action Handlers ---
  const createNewSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newArea.trim()) return;

    const newSub: Submission = {
      id: "sub-" + Date.now(),
      title: newTitle,
      productType: newType,
      therapeuticArea: newArea,
      clinicalEvidence: newClinical,
      comparativeEfficacy: newEfficacy,
      economicApproach: newEconomic,
      patientDataIncluded: newPatient,
      budgetImpact: newBudget,
      regions: newRegions,
      status: "Draft",
      updatedAt: new Date().toISOString().split("T")[0]
    };

    setSubmissions(prev => [newSub, ...prev]);
    setActiveSubmissionId(newSub.id);
    setIsCreating(false);

    // Clear Form fields
    setNewTitle("");
    setNewArea("");
    setNewRegions(["EU", "UK"]);
    // Go directly to evaluate view
    setActiveTab("submissions");
  };

  const handleDirectSubmissionValueChange = <K extends keyof Submission>(key: K, value: Submission[K]) => {
    if (!activeSubmission) return;
    const updatedSub = {
      ...activeSubmission,
      [key]: value,
      updatedAt: new Date().toISOString().split("T")[0]
    };
    setSubmissions(prev => prev.map(s => s.id === activeSubmission.id ? updatedSub : s));
  };

  const toggleRegionInSubmission = (regionId: RegionId) => {
    if (!activeSubmission) return;
    const current = activeSubmission.regions;
    const updated = current.includes(regionId)
      ? current.filter(r => r !== regionId)
      : [...current, regionId];

    // Maintain at least one region
    if (updated.length === 0) return;
    handleDirectSubmissionValueChange("regions", updated);
  };

  const triggerEvaluation = async () => {
    if (!activeSubmission) return;
    setIsEvaluating(true);
    setActiveTab("ai-advisor");

    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submission: activeSubmission })
      });
      const data = await res.json();
      setEvaluations(prev => ({
        ...prev,
        [activeSubmission.id]: data
      }));
    } catch (error) {
      console.error("Failed to run compliance evaluator:", error);
    } finally {
      setIsEvaluating(false);
    }
  };

  const triggerConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultQuery.trim()) return;
    setIsConsulting(true);
    setConsultAnswer(null);

    try {
      const res = await fetch("/api/ask-compliance-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: consultQuery, region: consultRegion })
      });
      const data = await res.json();
      setConsultAnswer(data.answer);
      fetchKnowledgeBase(); // Instantly reload auto-saved guidelines in knowledge-base
    } catch (err) {
      console.error("Compliance advice service error:", err);
      setConsultAnswer("Advisor connection failed. Please try again.");
    } finally {
      setIsConsulting(false);
    }
  };

  const toggleRecommendationApplied = (recId: string) => {
    if (!activeSubmission) return;
    const currentEval = evaluations[activeSubmission.id];
    if (!currentEval) return;

    const updatedApproaches = currentEval.evidenceBasedApproaches.map(appr =>
      appr.id === recId ? { ...appr, isApplied: !appr.isApplied } : appr
    );

    setEvaluations(prev => ({
      ...prev,
      [activeSubmission.id]: {
        ...currentEval,
        evidenceBasedApproaches: updatedApproaches
      }
    }));
  };

  const downloadDossierMarkdown = (sub: Submission, ev?: EvaluationResult | null) => {
    if (!sub) return;
    
    let content = `# HTA REGULATORY APPRISAL SUMMARY REPORT\n`;
    content += `**Generated Profile:** Compiled via HTA Regulatory Advisor v2.0\n`;
    content += `**Date:** ${new Date().toLocaleDateString()}\n`;
    content += `**Consultant Agency:** Seesami Data Consulting\n\n`;
    
    content += `## 1. DOSSIER PROFILE IDENTIFICATION\n`;
    content += `- **Therapy Title:** ${sub.title}\n`;
    content += `- **Specialty Area:** ${sub.therapeuticArea}\n`;
    content += `- **Product Type Category:** ${sub.productType}\n`;
    content += `- **Admitted Target Regions:** ${sub.regions.join(", ")}\n`;
    content += `- **Status Flag:** ${sub.status}\n\n`;
    
    content += `## 2. METRICAL CALIBRATIONS\n`;
    content += `- **Clinical Evidence Level Required:** ${sub.clinicalEvidence}\n`;
    content += `- **Comparative Efficacy Index:** ${sub.comparativeEfficacy}\n`;
    content += `- **Economic Appraisal Model Choice:** ${sub.economicApproach}\n`;
    content += `- **Patient Preference Registry Size:** ${sub.patientDataIncluded}\n`;
    content += `- **Budget Impact Rating:** ${sub.budgetImpact}\n\n`;

    if (ev) {
      content += `## 3. AUDIT RISK & CROSS-REGION SCORES\n`;
      content += `- **Clinical Evidence Score:** ${ev.criteriaScores.clinicalEvidence}/100\n`;
      content += `- **Pharmacoeconomic Score:** ${ev.criteriaScores.pharmacoeconomic}/100\n`;
      content += `- **Patient Centricity Score:** ${ev.criteriaScores.patientCentricity}/100\n`;
      content += `- **Budget Impact Score:** ${ev.criteriaScores.budgetImpact}/100\n`;
      
      const overall = currentFeedbackLoop?.adjustedOverall ?? ev.overallScore;
      const risk = currentFeedbackLoop?.adjustedRisk ?? ev.riskLevel;
      content += `- **Overall Compliance Rating:** ${overall}%\n`;
      content += `- **Consolidated Assessment Risk:** ${risk}\n\n`;

      content += `## 4. ACTIONABLE SIMULATIONS COMPLIANCE STATUS\n`;
      const appliedRecommendations = ev.evidenceBasedApproaches.filter(a => a.isApplied);
      if (appliedRecommendations.length > 0) {
        content += `\n### Applied Evidence Upgrades:\n`;
        appliedRecommendations.forEach(rec => {
          content += `- [x] **${rec.title}** (Impact: +${rec.impactOnScore} points) — ${rec.description}\n`;
        });
      } else {
        content += `- No evidence enhancement modifications simulated yet.\n`;
      }
      
      content += `\n### Mandatory Regulatory Documentation Checklist:\n`;
      const relevantDocs = documents.filter(doc =>
        doc.requiredFor.some((regId) => sub.regions.includes(regId))
      );
      relevantDocs.forEach(doc => {
        content += `- [${doc.uploaded ? "x" : " "}] **${doc.name}** (${doc.requiredFor.join(", ")}) — Status: ${doc.uploaded ? "Uploaded & Verified (" + doc.fileName + ")" : "Pending Submission"}\n`;
      });
    }

    content += `\n## 5. EXPERT CONSULTATION SUGGESTIONS\n`;
    content += `For absolute regulatory alignment across JCA, NICE, and PBAC, connect directly at seesami@seesamidata.consulting. Our expert scientific team at *Seesami Data Consulting* specializes in global pricing, Bayesian meta-analyses, and parallel submission dossiers.\n\n`;
    content += `--- \n*End of Report • HTA Science Suite & Seesami Data Consulting*`;

    const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `HTA_Report_${sub.title.replace(/\s+/g, '_')}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const deleteSubmission = (idToDelete: string) => {
    if (submissions.length <= 1) {
      alert("At least one submission project must remain in tracker database.");
      return;
    }
    const filtered = submissions.filter(s => s.id !== idToDelete);
    setSubmissions(filtered);
    setActiveSubmissionId(filtered[0].id);
  };

  // --- CALCULATE FEEDBACK LOOP VALUES ---
  // If the user uploads required documents or applies recommended evidence-based approaches,
  // we project a dynamic compliance and risk adjustment.
  const activeEvResult = activeSubmission ? evaluations[activeSubmission.id] : null;

  const currentFeedbackLoop = (() => {
    if (!activeSubmission || !activeEvResult) return null;

    // 1. Calculate points from checked recommendations
    const appliedRecommendations = activeEvResult.evidenceBasedApproaches.filter(a => a.isApplied);
    const addedPointsFromRecs = appliedRecommendations.reduce((sum, a) => sum + a.impactOnScore, 0);

    // 2. Calculate points from newly uploaded mandatory documents
    // Filter documents required for selected regions
    const relevantDocuments = documents.filter(doc =>
      doc.requiredFor.some((regId) => activeSubmission.regions.includes(regId))
    );
    const uploadedRelCount = relevantDocuments.filter(d => d.uploaded).length;
    const totalRelCount = relevantDocuments.length;
    const percentDocumentsCompleted = totalRelCount > 0 ? (uploadedRelCount / totalRelCount) * 100 : 100;
    
    // Each uploaded documentation completes compliance. Let's grant 4 points per verified file
    const docPoints = uploadedRelCount * 4;

    // Combined score
    const adjustedOverall = Math.min(100, activeEvResult.overallScore + addedPointsFromRecs + docPoints);

    // Sync regional adherence
    const adjustedAdherence: { [key in RegionId]?: number } = {};
    activeSubmission.regions.forEach((regId) => {
      const origRegionScore = activeEvResult.adherenceScores[regId] || activeEvResult.overallScore;
      // Tailored improvement on region
      let regionalAdded = addedPointsFromRecs;
      // docs that are specifically required for this region
      const regDocs = relevantDocuments.filter(doc => doc.requiredFor.includes(regId));
      const regDocsUploaded = regDocs.filter(d => d.uploaded).length;
      regionalAdded += regDocsUploaded * 5;

      adjustedAdherence[regId] = Math.min(100, origRegionScore + regionalAdded);
    });

    // Dynamic Risk level mapping based on refined score
    let adjustedRisk: "High" | "Medium" | "Low" = activeEvResult.riskLevel;
    if (adjustedOverall >= 82) {
      adjustedRisk = "Low";
    } else if (adjustedOverall >= 60) {
      adjustedRisk = "Medium";
    } else {
      adjustedRisk = "High";
    }

    return {
      appliedCount: appliedRecommendations.length,
      pointsFromRecs: addedPointsFromRecs,
      percentDocumentsCompleted,
      uploadedCount: uploadedRelCount,
      totalCount: totalRelCount,
      docPoints,
      adjustedOverall,
      adjustedAdherence,
      adjustedRisk
    };
  })();

  // --- CHARTS FORMATTING ---
  const radarChartData = activeEvResult ? [
    { name: "Clinical Evidence", A: activeEvResult.criteriaScores.clinicalEvidence, fullMark: 100 },
    { name: "Pharmacoeconomics", A: activeEvResult.criteriaScores.pharmacoeconomic, fullMark: 100 },
    { name: "Patient Centricity", A: activeEvResult.criteriaScores.patientCentricity, fullMark: 100 },
    { name: "Budget Impact Plan", A: activeEvResult.criteriaScores.budgetImpact, fullMark: 100 },
  ] : [];

  const barChartData = (() => {
    if (!activeSubmission) return [];
    
    return activeSubmission.regions.map(regCode => {
      const agencyInfo = HTA_AGENCIES.find(a => a.id === regCode);
      const originalScore = activeEvResult?.adherenceScores[regCode] || 50;
      const refinedScore = currentFeedbackLoop?.adjustedAdherence[regCode] || originalScore;

      return {
        name: regCode,
        fullName: agencyInfo?.name || regCode,
        "Baseline Score": originalScore,
        "Refined Score": refinedScore
      };
    });
  })();

  return (
    <div className={`min-h-screen font-sans flex flex-col relative overflow-hidden transition-all duration-300 ${
      theme === "day" 
        ? "theme-day bg-slate-50 text-slate-800" 
        : "theme-night bg-slate-950 text-slate-100 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.2),rgba(255,255,255,0))]"
    }`}>
      
      {/* Background Decor - Ambient Space Glow */}
      <div className={`absolute top-[-10%] left-[10%] w-[50%] h-[50%] rounded-full blur-[120px] pointer-events-none transition-all duration-300 ${theme === "day" ? "bg-blue-500/5 opacity-45" : "bg-blue-500/10"}`} />
      <div className={`absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[100px] pointer-events-none transition-all duration-300 ${theme === "day" ? "bg-indigo-500/5 opacity-45" : "bg-indigo-500/10"}`} />
      <div className={`absolute bottom-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full blur-[140px] pointer-events-none transition-all duration-300 ${theme === "day" ? "bg-slate-300/10 opacity-40" : "bg-slate-900/10"}`} />
      <div className={`absolute bottom-[15%] right-[10%] w-[35%] h-[35%] rounded-full blur-[110px] pointer-events-none transition-all duration-300 ${theme === "day" ? "bg-violet-550/5 opacity-30" : "bg-violet-500/5"}`} />

      {/* --- HEADER BAR (Frosted Dark Glass) --- */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b shadow-lg transition-all duration-300 ${
        theme === "day" ? "bg-white/80 border-slate-200 text-slate-800 shadow-sm" : "bg-slate-950/80 border-white/10 text-white"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-300 flex items-center justify-center border border-blue-500/25 shadow-md" id="logo-icon-container">
              <Activity className="w-6 h-6 text-blue-400 animate-pulse" />
            </div>
            <div>
              <h1 className={`text-xl font-extrabold tracking-tight bg-clip-text text-transparent ${
                theme === "day"
                  ? "bg-gradient-to-r from-slate-900 via-slate-700 to-slate-850"
                  : "bg-gradient-to-r from-white via-slate-200 to-slate-400"
              }`}>
                HTA Regulatory Advisor
              </h1>
              <span className={`text-[10px] font-mono block tracking-wider uppercase ${theme === "day" ? "text-slate-500" : "text-slate-400"}`}>Streamlined Compliance & Evidence Appraiser • v2.0 • Seesami</span>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
            {/* Theme selector: Day / Night */}
            <button
              onClick={() => setTheme(prev => prev === "day" ? "night" : "day")}
              className={`p-2.5 rounded-lg border transition duration-150 flex items-center justify-center cursor-pointer ${
                theme === "day" 
                  ? "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700" 
                  : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-200"
              }`}
              title={`Switch to ${theme === "day" ? "Night" : "Day"} mode`}
              id="theme-toggle-btn"
            >
              {theme === "day" ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5 text-amber-400" />}
            </button>

            <label className="text-xs text-slate-405 font-semibold">Active Dossier:</label>
            <select
              value={activeSubmissionId}
              onChange={(e) => setActiveSubmissionId(e.target.value)}
              className="bg-slate-900 text-slate-100 text-sm py-1.5 px-3 rounded-lg border border-white/10 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer min-w-[200px]"
              id="submission-selector"
            >
              {submissions.map(sub => (
                <option key={sub.id} value={sub.id} className="bg-slate-950 text-slate-100">
                  {sub.title} ({sub.therapeuticArea.split(" ")[0]})
                </option>
              ))}
            </select>

            <button
              onClick={() => setIsSummaryReportOpen(true)}
              className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer hover:border-slate-400"
              id="header-summary-report-btn"
              title="Generate summary compliance report for active dossier"
            >
              <FileCheck2 className="w-4 h-4 text-emerald-405" />
              <span>Summary Report</span>
            </button>

            <button
              onClick={() => setIsCreating(true)}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer hover:shadow-lg glow-btn"
              id="header-create-btn"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Dossier</span>
            </button>
          </div>
        </div>
      </header>

      {/* --- KNOWLEDGE & CONSULTING RESOURCE TABS BAR --- */}
      <div className="bg-slate-900/40 backdrop-blur-md border-b border-white/5 relative z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-2xs md:text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 font-bold block">
              Seesami HTA Intelligence Center:
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveResourceModal("guidance")}
              className="text-slate-350 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1 rounded-md transition font-medium flex items-center gap-1.5 cursor-pointer text-2xs"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-400" />
              <span>Guidance Manual</span>
            </button>
            <button
              onClick={() => setActiveResourceModal("tutorial")}
              className="text-slate-350 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1 rounded-md transition font-medium flex items-center gap-1.5 cursor-pointer text-2xs"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
              <span>System Tutorial</span>
            </button>
            <button
              onClick={() => setActiveResourceModal("example")}
              className="text-slate-350 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1 rounded-md transition font-medium flex items-center gap-1.5 cursor-pointer text-2xs"
            >
              <Award className="w-3.5 h-3.5 text-blue-400" />
              <span>Example Dossiers</span>
            </button>
            <button
              onClick={() => setActiveResourceModal("contact")}
              className="text-white hover:text-white bg-gradient-to-r from-blue-900/30 to-indigo-900/30 border border-blue-500/20 px-3 py-1 rounded-md transition font-semibold flex items-center gap-1.5 cursor-pointer text-2xs shadow-sm"
            >
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span>Contact Seesami Data Consulting</span>
            </button>
          </div>
        </div>
      </div>
 
      {/* --- MAIN PAGE GRAPH & METRICS PANEL (FROSTED GLASS CARD WRAPPER) --- */}
      {activeSubmission && activeEvResult && (
        <div className="w-full bg-slate-900/30 backdrop-blur-md py-6 border-b border-white/5 px-4 sm:px-6 lg:px-8 relative z-10 text-slate-100">
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            
            {/* Project Quick Overview */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-xl">
              <div>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-3xs font-semibold tracking-wider bg-blue-500/10 text-blue-300 border border-blue-500/20 mb-2 uppercase">
                  {activeSubmission.productType}
                </span>
                <h3 className="text-base font-bold truncate text-white">{activeSubmission.title}</h3>
                <p className="text-[10px] text-slate-400 mt-1 font-mono tracking-tight uppercase">{activeSubmission.therapeuticArea}</p>
              </div>
 
              <div className="border-t border-white/5 pt-3 mt-4">
                <div className="flex justify-between text-2xs text-slate-400">
                  <span>Appraisal Risk:</span>
                  <span className={`font-bold tracking-wider ${
                    (currentFeedbackLoop?.adjustedRisk === "Low") ? "text-emerald-400" :
                    (currentFeedbackLoop?.adjustedRisk === "Medium") ? "text-amber-400" : "text-rose-455"
                  }`}>
                    {currentFeedbackLoop?.adjustedRisk.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between text-2xs text-slate-400 mt-1">
                  <span>Target Agencies:</span>
                  <span className="font-bold text-slate-300">{activeSubmission.regions.join(", ")}</span>
                </div>
              </div>
            </div>
 
            {/* Overall Adherence Score Gauge */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden shadow-xl">
              <div className="flex justify-between items-start">
                <h4 className="text-3xs uppercase tracking-widest text-slate-400 font-bold flex items-center gap-1">
                  Compliance Rating
                  <span title="Global cross-region standard score" className="cursor-help">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-450 hover:text-slate-300 transition" />
                  </span>
                </h4>
                {currentFeedbackLoop && currentFeedbackLoop.pointsFromRecs + currentFeedbackLoop.docPoints > 0 && (
                  <span className="text-[9px] text-emerald-300 font-mono flex items-center gap-0.5 animate-pulse bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                    <Zap className="w-2.5 h-2.5 text-emerald-400" />
                    +{currentFeedbackLoop.pointsFromRecs + currentFeedbackLoop.docPoints} Boosted
                  </span>
                )}
              </div>
 
              <div className="my-2.5 flex items-baseline gap-2">
                <span className="text-4xl font-mono font-extrabold tracking-tight text-white">
                  {currentFeedbackLoop?.adjustedOverall ?? activeEvResult.overallScore}%
                </span>
                <span className="text-slate-400 text-xs font-mono">baseline: {activeEvResult.overallScore}%</span>
              </div>
 
              <div>
                <div className="flex justify-between text-3xs text-slate-400 mb-1">
                  <span>Status Bar</span>
                  <span>Goal: 85%+ (Optimal)</span>
                </div>
                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400" 
                    style={{ width: `${currentFeedbackLoop?.adjustedOverall ?? activeEvResult.overallScore}%` }}
                  />
                </div>
              </div>
            </div>
 
            {/* Document Completeness Percentage */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-xl">
              <h4 className="text-3xs uppercase tracking-widest text-slate-400 font-bold">Dossier Binder Completeness</h4>
              
              <div className="my-2.5">
                <span className="text-3xl font-mono font-bold text-white">
                  {currentFeedbackLoop?.uploadedCount ?? 0}
                  <span className="text-slate-500 font-medium text-base"> / </span>
                  {currentFeedbackLoop?.totalCount ?? 0}
                </span>
                <p className="text-[10px] text-slate-400 mt-1">Legally mapped required files provided</p>
              </div>
 
              <div>
                <div className="flex justify-between text-3xs text-slate-400 mb-0.5">
                  <span>Provided Ratio</span>
                  <span className="text-blue-400">{Math.round(currentFeedbackLoop?.percentDocumentsCompleted ?? 0)}%</span>
                </div>
                <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="h-full rounded-full bg-blue-500 transition-all duration-350"
                    style={{ width: `${currentFeedbackLoop?.percentDocumentsCompleted ?? 0}%` }}
                  />
                </div>
              </div>
            </div>
 
            {/* Realtime Action Improvements Count */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex flex-col justify-between shadow-xl">
              <h4 className="text-3xs uppercase tracking-widest text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500/60" />
                Adaptive Learning Status
              </h4>
 
              <div className="my-2.5">
                <span className="text-3xl font-mono font-semibold text-emerald-400">
                  {currentFeedbackLoop?.appliedCount ?? 0}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">Recommendations simulated & aligned</span>
              </div>
 
              <div className="text-[10px] text-slate-400 leading-normal border-t border-white/5 pt-2 italic">
                Toggle compliance checklist checkboxes in the app tabs below to dynamically simulate evidence enhancement.
              </div>
            </div>
 
          </div>
        </div>
      )}
 
      {/* --- INTERACTIVE MULTI-TAB NAVIGATION (Frosted Dark Glass) --- */}
      <nav className="bg-slate-950/40 backdrop-blur-md border-b border-white/5 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-2 sm:space-x-6">
          <button
            onClick={() => setActiveTab("submissions")}
            className={`py-4 px-3 border-b-2 font-semibold text-sm flex items-center gap-2 transition cursor-pointer ${
              activeTab === "submissions"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-white/10"
            }`}
            id="tab-submissions"
          >
            <Layers className="w-4 h-4" />
            <span>Submission Benders</span>
          </button>
 
          <button
            onClick={() => setActiveTab("ai-advisor")}
            className={`py-4 px-3 border-b-2 font-semibold text-sm flex items-center gap-2 transition cursor-pointer ${
              activeTab === "ai-advisor"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-white/10"
            }`}
            id="tab-ai-advisor"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Evidence Appraiser</span>
            {activeSubmission && !evaluations[activeSubmission.id] && (
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            )}
          </button>
 
          <button
            onClick={() => setActiveTab("policy-alerts")}
            className={`py-4 px-3 border-b-2 font-semibold text-sm flex items-center gap-2 transition cursor-pointer ${
              activeTab === "policy-alerts"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-white/10"
            }`}
             id="tab-policy-alerts"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Compliance Policy Feed</span>
            <span className="px-1.5 py-0.5 text-[9px] font-mono rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">5</span>
          </button>
 
          <button
            onClick={() => setActiveTab("guidelines")}
            className={`py-4 px-3 border-b-2 font-semibold text-sm flex items-center gap-2 transition cursor-pointer ${
              activeTab === "guidelines"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-white/10"
            }`}
            id="tab-guidelines"
          >
            <BookOpen className="w-4 h-4" />
            <span>Regional Boards Reference</span>
          </button>
 
          <button
            onClick={() => setActiveTab("knowledge-base")}
            className={`py-4 px-3 border-b-2 font-semibold text-sm flex items-center gap-2 transition cursor-pointer ${
              activeTab === "knowledge-base"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-slate-200 hover:border-white/10"
            }`}
            id="tab-knowledge-base"
          >
            <Database className="w-4 h-4 text-emerald-400" />
            <span>Expert RAG Rules</span>
            <span className="px-1.5 py-0.5 text-[9px] font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {knowledgeItems.length}
            </span>
          </button>
        </div>
      </nav>

      {/* --- TAB BODY CONTENT --- */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 relative z-10" id="main-tab-content">
        
        {/* ==================================
            TAB: SUBMISSIONS DRAFT ENGINE & CHECKLISTS
           ================================== */}
        {activeTab === "submissions" && (
          <div className="space-y-8 animate-fade-in">
            {/* Split layout: Edit variables left, Docchecklist right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Submission Specifications Form Panel (Left - Frosted Window) */}
              <div className="lg:col-span-4 bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl space-y-6 text-slate-200">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
                    <FileText className="w-4 h-4 text-blue-400" />
                    Dossier Configuration
                  </h2>
                  <p className="text-2xs text-slate-400 mt-1">Calibrate clinical trial endpoints and economic approach models</p>
                </div>

                {activeSubmission ? (
                  <div className="space-y-4">
                    {/* Title */}
                    <div>
                      <label className="block text-2xs font-bold uppercase tracking-wider text-slate-300 mb-1">Dossier / Therapy Title</label>
                      <input
                        type="text"
                        value={activeSubmission.title}
                        onChange={(e) => handleDirectSubmissionValueChange("title", e.target.value)}
                        className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-slate-850 transition font-medium"
                      />
                    </div>

                    {/* Area */}
                    <div>
                      <label className="block text-2xs font-bold uppercase tracking-wider text-slate-300 mb-1">Therapeutic Specialty Area</label>
                      <input
                        type="text"
                        value={activeSubmission.therapeuticArea}
                        onChange={(e) => handleDirectSubmissionValueChange("therapeuticArea", e.target.value)}
                        className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-slate-850 transition font-medium"
                      />
                    </div>

                    {/* Regions Selector checkboxes */}
                    <div>
                      <label className="block text-2xs font-bold uppercase tracking-wider text-slate-300 mb-1">Target HTA Regional Agencies</label>
                      <div className="grid grid-cols-2 gap-2 mt-1.5">
                        {HTA_AGENCIES.map(a => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => toggleRegionInSubmission(a.id)}
                            className={`px-3 py-1.5 rounded-lg text-2xs font-bold border text-left flex items-center justify-between transition cursor-pointer ${
                              activeSubmission.regions.includes(a.id)
                                ? "bg-blue-500/20 border-blue-450 text-blue-300 animate-pulse"
                                : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                            }`}
                          >
                            <span>{a.id} - {a.name}</span>
                            {activeSubmission.regions.includes(a.id) && (
                              <CheckCircle className="w-3.5 h-3.5 text-blue-400 inline" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Clinical trial rating dropdown */}
                    <div>
                      <label className="block text-2xs font-bold uppercase tracking-wider text-slate-300 mb-1">Efficacy Evidence Level</label>
                      <select
                        value={activeSubmission.clinicalEvidence}
                        onChange={(e) => handleDirectSubmissionValueChange("clinicalEvidence", e.target.value as any)}
                        className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-550 transition cursor-pointer font-medium"
                      >
                        <option value="phase_3_rct" className="bg-slate-950 text-white">Phase III randomised control trial (RCT)</option>
                        <option value="phase_2_single_arm" className="bg-slate-950 text-white">Phase II Single-arm survival trial</option>
                        <option value="rwe" className="bg-slate-950 text-white">Real-World Evidence Focus (Observational / Registry)</option>
                        <option value="surrogate_only" className="bg-slate-950 text-white">Surrogate Biomarker study only (PFS, ORR)</option>
                        <option value="observational" className="bg-slate-950 text-white">Observational clinical reviews</option>
                      </select>
                    </div>

                    {/* Comparative Efficacy */}
                    <div>
                      <label className="block text-2xs font-bold uppercase tracking-wider text-slate-300 mb-1">Demonstrated Comparative Efficacy</label>
                      <select
                        value={activeSubmission.comparativeEfficacy}
                        onChange={(e) => handleDirectSubmissionValueChange("comparativeEfficacy", e.target.value as any)}
                        className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-550 transition cursor-pointer font-medium"
                      >
                        <option value="superior" className="bg-slate-950 text-white">Superior efficacy compared to local drug standard</option>
                        <option value="non_inferior" className="bg-slate-950 text-white">Non-inferior efficacy compared to alternative</option>
                        <option value="unproven" className="bg-slate-950 text-white">Unproven relative clinical comparative benefit</option>
                      </select>
                    </div>

                    {/* Economic model */}
                    <div>
                      <label className="block text-2xs font-bold uppercase tracking-wider text-slate-300 mb-1">Economic Appraisal Model</label>
                      <select
                        value={activeSubmission.economicApproach}
                        onChange={(e) => handleDirectSubmissionValueChange("economicApproach", e.target.value as any)}
                        className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-550 transition cursor-pointer font-medium"
                      >
                        <option value="cost_utility" className="bg-slate-950 text-white">Cost-Utility analysis (QALY / ICER focus)</option>
                        <option value="cost_effectiveness" className="bg-slate-950 text-white">Cost-Effectiveness analysis (Clinical endpoint focus)</option>
                        <option value="cost_minimisation" className="bg-slate-950 text-white">Cost-Minimisation analysis (Equivalence demonstrated)</option>
                        <option value="budget_impact_only" className="bg-slate-950 text-white">Budget Impact study only (unpriced product)</option>
                      </select>
                    </div>

                    {/* Patient centricity */}
                    <div>
                      <label className="block text-2xs font-bold uppercase tracking-wider text-slate-300 mb-1">Patient Experience Data (PROs)</label>
                      <select
                        value={activeSubmission.patientDataIncluded}
                        onChange={(e) => handleDirectSubmissionValueChange("patientDataIncluded", e.target.value as any)}
                        className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-550 transition cursor-pointer font-medium"
                      >
                        <option value="robust" className="bg-slate-950 text-white">Robust (EQ-5D mapping + direct quality-of-life polls)</option>
                        <option value="partial" className="bg-slate-950 text-white">Partial (Secondary surveys, literature estimates)</option>
                        <option value="none" className="bg-slate-950 text-white">None (No client-reported registry files included)</option>
                      </select>
                    </div>

                    {/* Budget impact */}
                    <div>
                      <label className="block text-2xs font-bold uppercase tracking-wider text-slate-300 mb-1">Estimated Net Local Budget Impact</label>
                      <select
                        value={activeSubmission.budgetImpact}
                        onChange={(e) => handleDirectSubmissionValueChange("budgetImpact", e.target.value as any)}
                        className="w-full text-sm bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-550 transition cursor-pointer font-medium"
                      >
                        <option value="low" className="bg-slate-950 text-white">Low Impact (Negligible health system strain)</option>
                        <option value="medium" className="bg-slate-950 text-white">Medium Impact (Fits standard fiscal projections)</option>
                        <option value="high" className="bg-slate-950 text-white">High Impact (Severe budgetary exposure risk)</option>
                      </select>
                    </div>

                    <div className="border-t border-white/5 pt-4 flex gap-2.5">
                      <button
                        onClick={triggerEvaluation}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-750 text-white py-2 px-4 rounded-lg text-sm font-semibold transition cursor-pointer hover:shadow-lg glow-btn"
                        id="evaluate-submission-ai-btn"
                      >
                        <Sparkles className="w-4 h-4 text-blue-105 animate-pulse" />
                        <span>Evaluate with AI</span>
                      </button>

                      <button
                        onClick={() => deleteSubmission(activeSubmission.id)}
                        className="px-3 py-2 border border-rose-500/30 text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg text-xs font-semibold transition cursor-pointer"
                        title="Delete this draft dossier"
                        id="delete-submission-btn"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No active dossiers. Click Create Dossier to initiate.</p>
                )}
              </div>

              {/* Dossier Document Management binder (Right - Frosted Window) */}
              <div className="lg:col-span-8 space-y-6 text-slate-100">
                
                {/* Drag and Drop File ingestion component */}
                <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                    <div>
                      <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/5 pb-1 sm:border-0 sm:pb-0">
                        <FileCheck2 className="w-5 h-5 text-blue-405" />
                        Compliance Document Binder
                      </h2>
                      <p className="text-2xs text-slate-400 mt-1">Associate trial evidence manuscripts, economic calculators, and surveys.</p>
                                     {activeSubmission && (
                      <span className="text-[10px] font-mono bg-blue-500/10 text-blue-300 px-3 py-1 rounded-full font-bold border border-blue-500/20 tracking-wider">
                        {documents.filter(d => d.requiredFor.some(r => activeSubmission.regions.includes(r)) && d.uploaded).length} 
                        / {documents.filter(d => d.requiredFor.some(r => activeSubmission.regions.includes(r))).length} Files Provided
                      </span>
                    )}
                  </div>

                  {activeSubmission ? (
                    <div className="space-y-4">
                      {/* Document Checklist list table */}
                      <div className="overflow-x-auto border border-white/10 rounded-xl bg-slate-900/40">
                        <table className="min-w-full divide-y divide-white/10 text-sm">
                          <thead className="bg-slate-900/60 text-slate-300">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-bold tracking-wider uppercase">Document Name</th>
                              <th className="px-4 py-3 text-left text-xs font-bold tracking-wider uppercase">Category</th>
                              <th className="px-4 py-3 text-left text-xs font-bold tracking-wider uppercase">Required For</th>
                              <th className="px-4 py-3 text-left text-xs font-bold tracking-wider uppercase">Status</th>
                              <th className="px-4 py-3 text-right text-xs font-bold tracking-wider uppercase">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 bg-transparent">
                            {documents.map((doc) => {
                              // Is it required for current selection?
                              const isRequired = doc.requiredFor.some((r) => activeSubmission.regions.includes(r));
                              
                              return (
                                <tr key={doc.id} className={`transition duration-150 ${isRequired ? "opacity-100 hover:bg-white/5" : "opacity-30 bg-white/5"}`}>
                                  <td className="px-4 py-3.5">
                                    <div className="font-bold text-white">{doc.name}</div>
                                    {doc.uploaded ? (
                                      <div className="text-2xs font-mono text-slate-350 mt-1 flex items-center gap-1.5 bg-white/5 py-1 px-2 rounded-md border border-white/10 w-fit">
                                        <span>📁 {doc.fileName} ({doc.fileSize})</span>
                                        <span className="text-slate-400">•</span>
                                        <span>uploaded {doc.lastModified}</span>
                                      </div>
                                    ) : (
                                      <div className="text-2xs text-rose-400 font-bold mt-1.5 flex items-center gap-1">
                                        <Info className="w-3.5 h-3.5 text-rose-500" /> Mandatory attachment missing
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-4 py-3.5 text-xs text-slate-300 font-medium">{doc.category}</td>
                                  <td className="px-4 py-3.5">
                                    <div className="flex gap-1 flex-wrap">
                                      {doc.requiredFor.map(r => (
                                        <span 
                                          key={r} 
                                          className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold border ${
                                            activeSubmission.regions.includes(r)
                                              ? "bg-blue-500/20 text-blue-300 border-blue-400/30"
                                              : "bg-white/5 text-slate-500 border-white/5"
                                          }`}
                                        >
                                          {r}
                                        </span>
                                      ))}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3.5">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-2xs font-mono font-bold border ${
                                      doc.uploaded 
                                        ? doc.reviewStatus === "Verified" ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                        : "bg-white/5 text-slate-500 border-white/10"
                                    }`}>
                                      {doc.uploaded ? doc.reviewStatus : "Missing"}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3.5 text-right">
                                    <div className="flex justify-end gap-2.5">
                                      <button
                                        onClick={() => {
                                          setUploadTargetDocId(doc.id);
                                          fileInputRef.current?.click();
                                        }}
                                        className="inline-flex items-center gap-1 bg-white/5 hover:bg-white/10 text-slate-100 px-3 py-1 rounded-lg text-xs font-bold border border-white/15 transition cursor-pointer"
                                      >
                                        <Upload className="w-3 h-3 text-slate-300" />
                                        <span>Upload</span>
                                      </button>
                                      {doc.uploaded && (
                                        <button
                                          onClick={() => {
                                            setDocuments(prev => prev.map(d => d.id === doc.id ? { ...d, uploaded: false, fileName: null, fileSize: null, lastModified: null, reviewStatus: "Missing" } : d));
                                          }}
                                          className="text-xs text-rose-300 hover:text-rose-200 hover:underline px-1 py-1 font-bold transition cursor-pointer"
                                        >
                                          Clear
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Manual mock file selector input */}
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                        accept=".pdf,.xlsx,.xlsm,.docx,.csv"
                      />

                      {/* Drag & drop section */}
                      <div
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-8 text-center transition ${
                          dragActive ? "border-blue-500 bg-blue-500/10" : "border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20"
                        }`}
                      >
                        <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                        <h4 className="text-xs font-bold text-slate-200">Drag trial results or economic model worksheets here</h4>
                        <p className="text-[10px] text-slate-400 mt-1">Accepts PDF, XLSX, XLSM, or CSV up to 25MB.</p>
                        
                        {uploadTargetDocId && (
                          <div className="mt-3 text-xs bg-blue-500/20 text-blue-300 inline-flex items-center gap-1.5 px-3 py-1 rounded border border-blue-500/30">
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                            Targeting: <strong className="font-bold">{documents.find(d => d.id === uploadTargetDocId)?.name}</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Please choose or create a dossier file first.</p>
                  )}
                </div>

                {/* Regional appraisal highlights widget */}
                <div className="bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 shadow-xl">
                  <h3 className="text-3xs font-bold text-slate-400 uppercase tracking-widest mb-3">Priority Guidelines Checkpoints</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-200 border-b border-white/5 pb-2 mb-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                        EMA / EU JCA Framework
                      </div>
                      <p className="text-2xs text-slate-400 leading-relaxed text-justify">
                        Evaluations prioritize RCT comparative effectiveness using strictly direct PICO mappings. Economical cost-minimisation models are completely decoupled.
                      </p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-200 border-b border-white/5 pb-2 mb-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                        UK NICE ICER Framework
                      </div>
                      <p className="text-2xs text-slate-400 leading-relaxed text-justify">
                        Appraisals mandate Cost-Utility analysis mapping standard EQ-5D measurements. ICER threshold rests firmly within £20,000–£30,000/QALY increments.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              </div>

            </div>
          </div>
        )}

        {/* ==================================
            TAB: AI EVALUATION ENGINE & FEEDBACK LOOP
           ================================== */}
        {activeTab === "ai-advisor" && (
          <div className="space-y-8">
            
            {/* If app is evaluating, show a gorgeous clinical progress loader */}
            {isEvaluating ? (
              <div className="bg-white/5 backdrop-blur-md p-12 text-center rounded-2xl border border-white/10 max-w-2xl mx-auto space-y-6">
                <div className="w-16 h-16 rounded-full border-4 border-white/10 border-t-blue-500 animate-spin mx-auto" />
                <div>
                  <h3 className="text-lg font-bold text-white">Appraising Dossier Evidence with Gemini Clinical Intelligence...</h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Analyzing clinical endpoints compatibility, scoring regional pharmacoeconomics alignment, synthesizing safety profiles and structuring country advisory insights...
                  </p>
                </div>
                <div className="bg-slate-950/80 p-4 rounded-xl border border-white/5 text-left font-mono text-2xs text-slate-300 divide-y divide-white/5 max-h-48 overflow-y-auto">
                  <div className="py-1.5 flex items-center gap-1.5 text-emerald-400">
                    <span>✅</span>
                    <span>Parsing clinical evidence portfolio: &apos;{activeSubmission?.clinicalEvidence}&apos;</span>
                  </div>
                  <div className="py-1.5 flex items-center justify-between text-blue-400">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping" />
                      Consulting European Commission (JCA) comparator requirements...
                    </span>
                    <span className="font-bold">ACTIVE</span>
                  </div>
                  <div className="py-1.5 text-slate-500">⏳ Computing United Kingdom NICE Cost-utility ratios...</div>
                  <div className="py-1.5 text-slate-500">⏳ Formulating evidence improvements checklist guidelines...</div>
                </div>
              </div>
            ) : activeEvResult ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
                
                {/* Visual statistics graphs / figures column (Left 5) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Satisfaction radar chart */}
                  <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl">
                    <h3 className="text-xs font-bold text-slate-450 uppercase tracking-widest mb-1">Metrics Satisfaction Portfolio</h3>
                    <p className="text-3xs text-slate-400 mb-4">Core HTA dimensions alignment ratings (Index 0-100)</p>

                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarChartData}>
                          <PolarGrid stroke="rgba(255, 255, 255, 0.15)" />
                          <PolarAngleAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 500 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#64748b", fontSize: 8 }} />
                          <Radar name="Active Dossier" dataKey="A" stroke="#3b82f6" fill="#60a5fa" fillOpacity={0.25} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4 border-t border-white/5 pt-4">
                      <div className="bg-slate-900/40 p-2.5 rounded-lg border border-white/5">
                        <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Clinical trial index</div>
                        <div className="text-base font-mono font-bold text-slate-100 mt-0.5">{activeEvResult.criteriaScores.clinicalEvidence}</div>
                      </div>
                      <div className="bg-slate-900/40 p-2.5 rounded-lg border border-white/5">
                        <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Pharmacoeconomic score</div>
                        <div className="text-base font-mono font-bold text-slate-100 mt-0.5">{activeEvResult.criteriaScores.pharmacoeconomic}</div>
                      </div>
                      <div className="bg-slate-900/40 p-2.5 rounded-lg border border-white/5">
                        <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Patient voice metrics</div>
                        <div className="text-base font-mono font-bold text-slate-100 mt-0.5">{activeEvResult.criteriaScores.patientCentricity}</div>
                      </div>
                      <div className="bg-slate-900/40 p-2.5 rounded-lg border border-white/5">
                        <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Budget safety level</div>
                        <div className="text-base font-mono font-bold text-slate-100 mt-0.5">{activeEvResult.criteriaScores.budgetImpact}</div>
                      </div>
                    </div>
                  </div>

                  {/* Adherence comparative levels chart */}
                  <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl">
                    <h3 className="text-xs font-bold text-slate-450 uppercase tracking-widest mb-1">Regional HTA Compliance Indices</h3>
                    <p className="text-3xs text-slate-400 mb-4 font-normal">Comparison of structural adherence ratings across selected boards</p>

                    <div className="h-56 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                          <XAxis dataKey="name" tick={{ fill: "#cbd5e1", fontSize: 10 }} />
                          <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: "rgba(15, 23, 42, 0.95)", borderRadius: "8px", border: "1px solid rgba(255, 255, 255, 0.15)", color: "#fff" }}
                            itemStyle={{ color: "#fff" }}
                          />
                          <Legend wrapperStyle={{ fontSize: 10, color: "#cbd5e1" }} />
                          <Bar dataKey="Baseline Score" fill="rgba(255, 255, 255, 0.12)" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Refined Score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <p className="text-3xs text-slate-450 leading-relaxed mt-3 border-t border-white/5 pt-3 text-center italic font-mono">
                      Refined bars track dynamic score updates as recommendations/files are resolved.
                    </p>
                  </div>

                  {/* Risk & explanation briefing */}
                  <div className={`p-5 rounded-2xl border ${
                    currentFeedbackLoop?.adjustedRisk === "Low" ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-100" :
                    currentFeedbackLoop?.adjustedRisk === "Medium" ? "bg-amber-500/10 border-amber-500/30 text-amber-100" :
                    "bg-rose-500/10 border-rose-500/30 text-rose-100"
                  }`}>
                    <div className="flex items-center gap-2 mb-2 font-bold text-sm">
                      <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                      <div>
                        HTA Approval Risk Category: <strong className="underline uppercase">{currentFeedbackLoop?.adjustedRisk}</strong>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed opacity-90 text-justify">
                      {activeEvResult.riskExplanation}
                    </p>
                  </div>

                </div>

                {/* Feedback loop checksheets & Markdown details column (Right 7) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* CONTINUOUS IMPROVEMENT LOOP COMPONENT */}
                  <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border-2 border-blue-500/30 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-blue-600/30 text-blue-200 text-[8px] font-mono font-bold px-3 py-1 uppercase rounded-bl-lg tracking-wider flex items-center gap-1.5 shadow-sm border-l border-b border-white/10">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Continuous Advisor Loop
                    </div>

                    <div className="mb-4">
                      <h2 className="text-base font-bold text-white flex items-center gap-2">
                        <CheckSquare className="w-5 h-5 text-blue-400" />
                        Continuous Improvement Roadmap
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Select completed scientific evidence enhancements below to calculate refined HTA compliance index modifications in real-time.
                      </p>
                    </div>

                    <div className="space-y-3.5 mt-4">
                      {activeEvResult.evidenceBasedApproaches.map((appr) => (
                        <div
                          key={appr.id}
                          onClick={() => toggleRecommendationApplied(appr.id)}
                          className={`p-4 rounded-xl border text-left transition duration-200 cursor-pointer flex items-start gap-3.5 group ${
                            appr.isApplied
                              ? "bg-emerald-500/15 border-emerald-500/30 text-slate-100 shadow-lg"
                              : "bg-white/5 border-white/10 text-slate-200 hover:bg-white/10"
                          }`}
                        >
                          {/* Checkbox Icon */}
                          <div className="flex-shrink-0 mt-0.5">
                            {appr.isApplied ? (
                              <div className="w-5 h-5 rounded bg-emerald-600 text-white flex items-center justify-center border border-emerald-700">
                                <CheckCircle className="w-3.5 h-3.5" />
                              </div>
                            ) : (
                              <div className="w-5 h-5 rounded border border-white/20 bg-slate-900 group-hover:border-blue-400 transition" />
                            )}
                          </div>

                          {/* Recommendation info */}
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className={`text-xs font-bold ${appr.isApplied ? "text-slate-100 line-through decoration-emerald-500/100" : "text-slate-100"}`}>
                                {appr.title}
                              </h4>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded text-[8px] font-mono font-bold bg-white/5 text-slate-300 border border-white/5">
                                  {appr.category}
                                </span>
                                <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                                  appr.evidenceLevel === "High" ? "bg-blue-500/20 text-blue-300 border border-blue-500/25" : "bg-white/5 text-slate-400"
                                }`}>
                                  {appr.evidenceLevel} Evidence
                                </span>
                                <span className="text-xs font-mono font-bold text-blue-400 bg-blue-500/5 px-1.5 rounded">
                                  +{appr.impactOnScore} pts Compliance
                                </span>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                              {appr.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Detailed compliance Advisory Markdown Report */}
                  <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl">
                    <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-blue-400" />
                        Executive Advisory Report
                      </h3>
                      <button 
                        onClick={triggerEvaluation}
                        className="text-2xs text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer font-bold tracking-wide uppercase transition"
                      >
                        <RefreshCw className="w-3 h-3" /> Re-Appraise with AI
                      </button>
                    </div>

                    <div className="markdown-body">
                      <Markdown>{activeEvResult.detailedAnalysis}</Markdown>
                    </div>
                  </div>

                </div>

              </div>
            ) : (
              <div className="bg-white/5 backdrop-blur-md p-12 text-center rounded-2xl border border-white/10 max-w-xl mx-auto space-y-5">
                <Sparkles className="w-12 h-12 text-blue-500 mx-auto animate-pulse" />
                <div>
                  <h3 className="text-base font-bold text-white">Initiate Compliance Trial Appraisal</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mt-2 text-justify">
                    Connect your submission binder specifications with Gemini 3.5 appraisal matrix engines. It evaluates structural compliance score ratios, reviews NICE & CMS parallel satisfaction rules, and charts interactive country evidence metrics in real-time.
                  </p>
                </div>
                <button
                  onClick={triggerEvaluation}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-6 rounded-lg text-xs transition cursor-pointer hover:shadow-lg glow-btn uppercase tracking-wider"
                  id="empty-dossier-evaluate-btn"
                >
                  Evaluate Active Dossier
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================================
            TAB: PATHWAY ALERTS & CUSTOM AI CONSULTANT
           ================================== */}
        {activeTab === "policy-alerts" && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Split layout: Alerts list panel left (7), Dynamic query panel right (5) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Regional policy alerts (Left 7) */}
              <div className="lg:col-span-7 bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl space-y-5 text-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/5 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                      <Globe2 className="w-5 h-5 text-blue-405" />
                      HTA Compliance Policy Shifts
                    </h2>
                    <p className="text-2xs text-slate-400 mt-1">Monitored agency updates, PICO transitions, & regulatory modifications</p>
                  </div>
 
                  {/* Filter tabs */}
                  <div className="flex gap-1 flex-wrap">
                    {(["ALL", "EU", "UK", "USA", "CAN", "AUS"] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => setFilterRegion(r)}
                        className={`px-2.5 py-1 text-[9px] font-mono font-bold rounded-md border transition cursor-pointer ${
                          filterRegion === r
                            ? "bg-blue-500/20 border-blue-305 text-blue-300 shadow-md"
                            : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
 
                 <div className="divide-y divide-white/5 space-y-3">
                  {alerts
                    .filter((al) => filterRegion === "ALL" || al.agency === filterRegion)
                    .map((alertItem) => (
                      <div key={alertItem.id} className="py-4 first:pt-1 last:pb-1 space-y-2 group text-left">
                        <div className="flex items-center justify-between gap-2.5 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold tracking-tight ${
                              alertItem.severity === "critical" ? "bg-rose-500/20 text-rose-300 border border-rose-500/30" :
                              alertItem.severity === "warning" ? "bg-amber-500/20 text-amber-300 border-amber-500/30" :
                              "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                            }`}>
                              {alertItem.severity.toUpperCase()}
                            </span>
                            <span className="text-[8px] font-mono text-slate-400 border border-white/10 rounded px-1.5 py-0.5 bg-white/5 uppercase">
                              {alertItem.agency} AGENCY
                            </span>
                            <h4 className="text-xs font-bold text-white font-sans group-hover:text-blue-400 transition ml-1">
                              {alertItem.title}
                            </h4>
                          </div>
                          <span className="text-2xs font-mono text-slate-400">{alertItem.date}</span>
                        </div>
 
                        <p className="text-xs text-slate-300 pl-2.5 border-l-2 border-slate-500 italic leading-relaxed text-justify">
                          {alertItem.summary}
                        </p>
 
                        <div className="bg-white/5 rounded-lg p-3 border border-white/5 text-2xs text-slate-350 leading-relaxed font-normal">
                          <span className="font-bold text-slate-200 block mb-1 text-[9px] uppercase tracking-wider">Submission Impact Implications</span>
                          {alertItem.impactOnSubmission}
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Dynamic compliance AI advisory service (Right 5) */}
              <div className="lg:col-span-5 bg-white/5 backdrop-blur-md text-slate-100 p-6 rounded-2xl border border-white/10 shadow-xl space-y-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-3 border-b border-white/5 pb-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/10 mt-0.5">
                      <Sparkles className="text-blue-400 w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Ask AI HTA Compliance Expert</h3>
                      <span className="text-[9px] font-mono text-blue-300 block tracking-wider uppercase font-bold">Generative Regulatory Consultation</span>
                    </div>
                  </div>
  
                  <p className="text-xs text-slate-400 leading-relaxed text-justify">
                    Query international regulatory guidelines. Ask targeted questions about clinical trial comparators, health economics modeling parameters, or regional review rules.
                  </p>
  
                  <form onSubmit={triggerConsultation} className="space-y-4 mt-5 text-left">
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">Target HTA Board Focus:</label>
                      <select
                        value={consultRegion}
                        onChange={(e) => setConsultRegion(e.target.value as any)}
                        className="w-full bg-slate-930 text-white text-xs py-2 px-3 rounded-lg border border-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer font-bold shadow-md"
                      >
                        <option value="Global">Global / Generic Multi-Regional Strategy</option>
                        <option value="EU">EU Joint Clinical Assessment (JCA) Board</option>
                        <option value="UK">UK NICE (National Institute for Health & Care Excellence)</option>
                        <option value="USA">US FDA & CMS parallel frameworks</option>
                        <option value="CAN">Canada CADTH Pharmaceutical Advisory</option>
                        <option value="AUS">Australia PBAC Benefits Board</option>
                      </select>
                    </div>
  
                    <div>
                      <label className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">Dossier / Compliance Query:</label>
                      <textarea
                        value={consultQuery}
                        onChange={(e) => setConsultQuery(e.target.value)}
                        placeholder="e.g. What comparator standard is preferred by NICE for triple-negative breast cancer therapies, and how are surrogate endpoints weighted?"
                        rows={4}
                        className="w-full bg-slate-930 text-white text-xs py-2 px-3 rounded-lg border border-white/15 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500 font-medium shadow-md"
                        id="consultation-input-query"
                      />
                    </div>
  
                    <button
                      type="submit"
                      disabled={isConsulting || !consultQuery.trim()}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 px-4 rounded-lg text-xs font-bold tracking-wider uppercase transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 shadow-lg hover:shadow-xl"
                      id="submit-consultation-btn"
                    >
                      {isConsulting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Consulting Database...</span>
                        </>
                      ) : (
                        <>
                          <Search className="w-4 h-4" />
                          <span>Submit Query to AI</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
  
                {/* Consultation Answer Display */}
                {(consultAnswer || isConsulting) && (
                  <div className="bg-slate-950 p-4 rounded-xl border border-white/5 mt-5 max-h-72 overflow-y-auto text-left shadow-inner">
                    <div className="flex justify-between items-center border-b border-white/5 pb-1 mb-2">
                      <span className="text-[8px] tracking-wider uppercase font-mono font-bold text-blue-300 block">AI Expert Response:</span>
                      {!isConsulting && (
                        <span className="text-[8px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded flex items-center gap-1 animate-pulse">
                          <span>📁 Auto-Saved to /knowledge-base</span>
                        </span>
                      )}
                    </div>
                    {isConsulting ? (
                      <div className="flex items-center gap-2 text-xs text-blue-400 py-2 font-mono font-bold">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                        Scanning guidelines database...
                      </div>
                    ) : (
                      <div className="text-xs text-slate-300 leading-relaxed font-sans space-y-2 markdown-body text-justify font-medium">
                        <Markdown>{consultAnswer ?? ""}</Markdown>
                      </div>
                    )}
                  </div>
                )}
              </div>
 
            </div>
 
          </div>
        )}

        {/* ==================================
            TAB: AGENCY REQUIREMENTS REFERENCE GUIDE (INTEGRATED INTERACTIVE KNOWLEDGE GRAPH & RECENT PAPERS)
           ================================== */}
        {activeTab === "guidelines" && (() => {
          const filteredVersions = REGULATORY_VERSIONS.filter(v => v.region === selectedGraphRegion);
          const activeVersion = filteredVersions.find(v => v.id === selectedVersionId) || filteredVersions[0];
          const currentNode = activeVersion?.nodes.find(n => n.id === selectedNodeId) || activeVersion?.nodes.find(n => n.id === "center") || activeVersion?.nodes[0];

          return (
            <div className="space-y-8 animate-fade-in text-slate-100" id="hta-guidelines-section">
              
              {/* Header and overview */}
              <div className="bg-white/5 backdrop-blur-md p-6 rounded-2xl border border-white/10 shadow-xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <GitCompare className="w-5 h-5 text-blue-400" />
                      HTA Knowledge Net & Regulatory Version Explorer
                    </h2>
                    <p className="text-2xs text-slate-400 mt-1">
                      Explore detailed comparative change networks across historic, current, and drafted regulation versions — supplemented by active evidence validation papers from the last 12 months.
                    </p>
                  </div>
                  {activeVersion && (
                    <span className="text-[10px] font-mono bg-blue-500/10 text-blue-350 px-3 py-1 rounded-full font-bold border border-blue-500/20 uppercase tracking-widest">
                      {activeVersion.status} Version Loaded
                    </span>
                  )}
                </div>
              </div>

              {/* Main Interactive Versioning & Network Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Side: Agency and Version Selection Controllers (Col 4) */}
                <div className="lg:col-span-4 space-y-5">
                  
                  {/* Step 1: Select Jurisdiction */}
                  <div className="bg-slate-900/60 p-4 rounded-xl border border-white/10 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Globe2 className="w-4 h-4 text-blue-400" />
                      1. Select HTA Board
                    </h3>
                    <div className="grid grid-cols-5 gap-1.5">
                      {(["EU", "UK", "USA", "CAN", "AUS"] as const).map(regionId => {
                        const agency = HTA_AGENCIES.find(a => a.id === regionId);
                        const isSelected = selectedGraphRegion === regionId;
                        return (
                          <button
                            key={regionId}
                            onClick={() => setSelectedGraphRegion(regionId)}
                            className={`p-2.5 rounded-lg border text-2xs font-mono font-bold transition flex flex-col items-center justify-center cursor-pointer ${
                              isSelected
                                ? "bg-blue-600/20 border-blue-400 text-blue-300 shadow-md scale-102"
                                : "bg-white/5 border-white/15 text-slate-400 hover:bg-white/10 hover:text-slate-200"
                            }`}
                            title={agency?.fullName}
                          >
                            <span>{regionId}</span>
                            <span className="text-[7px] text-slate-500 font-normal truncate max-w-full mt-0.5">{agency?.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Available Regulatory Standard Versions */}
                  <div className="bg-slate-900/60 p-4 rounded-xl border border-white/10 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-blue-400" />
                      2. Choose Regulation Link / Version
                    </h3>
                    
                    <div className="space-y-2.5">
                      {filteredVersions.map((ver) => {
                        const isVerSelected = selectedVersionId === ver.id;
                        return (
                          <div
                            key={ver.id}
                            onClick={() => {
                              setSelectedVersionId(ver.id);
                              setSelectedNodeId("center");
                            }}
                            className={`p-3.5 rounded-xl border transition cursor-pointer text-left block relative group ${
                              isVerSelected
                                ? "bg-gradient-to-r from-blue-900/10 to-indigo-900/10 border-blue-400 text-white shadow-lg"
                                : "bg-white/5 border-white/5 text-slate-300 hover:bg-white-[8%] hover:border-white/15"
                            }`}
                          >
                            <div className="flex justify-between items-start gap-1 mb-1">
                              <h4 className="text-2xs font-bold leading-snug pr-12 group-hover:text-blue-300 transition">
                                {ver.versionName}
                              </h4>
                              <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold absolute top-3.5 right-3.5 ${
                                ver.status === "Active" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                ver.status === "Draft Proposal" ? "bg-blue-500/10 text-blue-300 border border-blue-500/20" :
                                "bg-slate-800 text-slate-400 border border-white/5"
                              }`}>
                                {ver.status}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono mt-1 flex items-center gap-1.5">
                              <span>Released: {ver.releaseDate}</span>
                              <span>•</span>
                              <span>{ver.nodes.length} Network Nodes</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 3: Referral Document Link */}
                  {activeVersion && (
                    <div className="bg-gradient-to-br from-blue-950/40 via-slate-900/40 to-slate-950/40 p-4 rounded-xl border border-blue-500/10 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <ExternalLink className="w-4 h-4 text-blue-400" />
                        <h4 className="text-xs font-bold text-slate-200">Official Policy Link</h4>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">
                        Navigate to the official published legislative standard, registry criteria, and annex worksheets for the designated evaluation criteria.
                      </p>
                      <a
                        href={activeVersion.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white transition text-[10px] font-bold py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 border border-blue-500 shadow-md glow-btn uppercase tracking-wider cursor-pointer"
                      >
                        <span>Open Regulatory Annex</span>
                        <ChevronRight className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                </div>

                {/* Right Side: Interactive Knowledge Graph Canvas & Node Specifications Panel (Col 8) */}
                <div className="lg:col-span-8 bg-slate-900/30 rounded-2xl border border-white/10 p-5 space-y-5">
                  
                  <div className="border-b border-white/5 pb-3">
                    <h3 className="text-xs font-bold text-white uppercase tracking-widest">
                      Interactive Knowledge Graph: {activeVersion?.versionName}
                    </h3>
                    <p className="text-3xs text-slate-400 mt-1 leading-normal">
                      Connects central regulation modules with evidence protocols. Selecting nodes highlights status change tags (<span className="text-emerald-400 font-bold">Added</span>, <span className="text-amber-400 font-semibold">Modified</span>, <span className="text-blue-400">Unchanged</span>, or <span className="text-rose-400 font-mono underline">Deprecated</span>).
                    </p>
                  </div>

                  {activeVersion ? (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                      
                      {/* Responsive Graphical Display Arena (md:col-span-7) */}
                      <div className="md:col-span-7 bg-slate-950/30 rounded-xl border border-white/5 p-2 relative h-[320px] overflow-hidden flex flex-col justify-between">
                        
                        {/* Interactive SVG Connector Lines */}
                        <div className="absolute inset-0 z-0 pointer-events-none">
                          <svg className="w-full h-full" viewBox="0 0 500 300" preserveAspectRatio="none">
                            <defs>
                              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                                <feGaussianBlur stdDeviation="3" result="blur" />
                                <feComposite in="SourceGraphic" in2="blur" operator="over" />
                              </filter>
                            </defs>
                            {activeVersion.links.map((link, i) => {
                              const sNode = activeVersion.nodes.find(n => n.id === link.source);
                              const tNode = activeVersion.nodes.find(n => n.id === link.target);
                              if (!sNode || !tNode) return null;
                              
                              const isLinkedToSelected = selectedNodeId === link.source || selectedNodeId === link.target;
                              
                              return (
                                <line
                                  key={i}
                                  x1={`${(sNode.x / 500) * 100}%`}
                                  y1={`${(sNode.y / 300) * 100}%`}
                                  x2={`${(tNode.x / 500) * 100}%`}
                                  y2={`${(tNode.y / 300) * 100}%`}
                                  stroke={isLinkedToSelected ? "rgba(96, 165, 250, 0.75)" : "rgba(255, 255, 255, 0.12)"}
                                  strokeWidth={isLinkedToSelected ? 2.5 : 1.2}
                                  strokeDasharray={tNode.changeType === "Deprecated" ? "4,4" : undefined}
                                  filter={isLinkedToSelected ? "url(#glow)" : undefined}
                                  className="transition-all duration-300"
                                />
                              );
                            })}
                          </svg>
                        </div>

                        {/* Interactive HTML Node Overlay Tags */}
                        <div className="absolute inset-0 z-10 pointer-events-auto">
                          {activeVersion.nodes.map((node) => {
                            const isNodeSelected = selectedNodeId === node.id;
                            
                            // Style calculation based on change state
                            let stateStyles = "";
                            if (node.changeType === "Added") {
                              stateStyles = isNodeSelected
                                ? "bg-emerald-500/25 border-emerald-400 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)] ring-2 ring-emerald-550"
                                : "bg-emerald-950/85 border-emerald-550/60 text-emerald-300 hover:bg-emerald-900/90 hover:border-emerald-400 shadow-sm";
                            } else if (node.changeType === "Modified") {
                              stateStyles = isNodeSelected
                                ? "bg-amber-500/25 border-amber-400 text-white shadow-[0_0_15px_rgba(245,158,11,0.3)] ring-2 ring-amber-550"
                                : "bg-amber-950/85 border-amber-550/60 text-amber-300 hover:bg-amber-900/90 hover:border-amber-400 shadow-sm";
                            } else if (node.changeType === "Deprecated") {
                              stateStyles = isNodeSelected
                                ? "bg-rose-500/25 border-rose-450 text-rose-100 shadow-[0_0_15px_rgba(239,68,68,0.25)] ring-2 ring-rose-550 line-through"
                                : "bg-rose-950/40 border-rose-900/30 text-rose-400/80 line-through hover:bg-rose-950/60 hover:text-rose-350 opacity-60";
                            } else {
                              stateStyles = isNodeSelected
                                ? "bg-blue-600/30 border-blue-400 text-white shadow-[0_0_15px_rgba(59,130,246,0.3)] ring-2 ring-blue-550"
                                : "bg-slate-900/90 border-slate-700/60 text-slate-350 hover:bg-slate-800 hover:border-slate-500 hover:text-slate-200";
                            }

                            // Distinct styling for central anchoring node
                            const isCenter = node.id === "center";
                            const centeringStyles = isCenter ? "font-bold text-[9px] uppercase tracking-wide border-dashed rounded-xl py-2 px-2.5" : "text-[8px] py-1.5 px-2.5 rounded-lg";
                            
                            return (
                              <button
                                key={node.id}
                                onClick={() => setSelectedNodeId(node.id)}
                                style={{
                                  left: `${(node.x / 500) * 100}%`,
                                  top: `${(node.y / 300) * 100}%`,
                                  transform: "translate(-50%, -50%)"
                                }}
                                className={`absolute border select-none cursor-pointer hover:scale-105 transition-all duration-200 flex items-center gap-1 shadow-md z-10 text-center justify-center leading-none ${centeringStyles} ${stateStyles}`}
                              >
                                {isCenter ? (
                                  <ShieldCheck className="w-3 h-3 text-blue-400 flex-shrink-0" />
                                ) : (
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    node.changeType === "Added" ? "bg-emerald-400 animate-pulse" :
                                    node.changeType === "Modified" ? "bg-amber-400" :
                                    node.changeType === "Deprecated" ? "bg-rose-500" : "bg-blue-400"
                                  }`} />
                                )}
                                <span className="font-semibold text-2xs truncate max-w-[124px]">{node.label}</span>
                              </button>
                            );
                          })}
                        </div>
                        
                        <div className="z-10 bg-slate-900/95 border border-white/5 py-1 px-3 rounded-lg text-[8px] font-mono flex items-center justify-between mt-auto mx-2 mb-2">
                          <span className="text-slate-400">🔍 Graph Navigator</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-blue-300">Click elements to inspect</span>
                        </div>

                      </div>

                      {/* Node Specifications Details Card Panel (md:col-span-5) */}
                      <div className="md:col-span-5 flex flex-col justify-between">
                        {currentNode ? (
                          <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 flex flex-col justify-between h-full space-y-4">
                            <div>
                              <div className="flex items-center justify-between border-b border-white/5 pb-2.5 mb-3.5">
                                <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                                  currentNode.changeType === "Added" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15" :
                                  currentNode.changeType === "Modified" ? "bg-amber-500/10 text-amber-400 border border-amber-500/15" :
                                  currentNode.changeType === "Deprecated" ? "bg-rose-500/10 text-rose-400 border border-rose-500/15 line-through" :
                                  "bg-white/5 text-slate-400 border border-white/5"
                                }`}>
                                  {currentNode.changeType} Requirement
                                </span>
                                <span className="text-3xs font-mono text-slate-500">ID: {currentNode.id}</span>
                              </div>

                              <h4 className="text-xs font-bold text-white mb-2 leading-snug flex items-center gap-1.5 font-sans">
                                <Activity className="w-4 h-4 text-blue-400" />
                                {currentNode.label}
                              </h4>
                              
                              <p className="text-[11px] text-slate-350 leading-relaxed text-justify">
                                {currentNode.details}
                              </p>
                            </div>

                            {/* Coordinate Graph Legend */}
                            <div className="border-t border-white/5 pt-3.5 mt-auto space-y-2 text-[10px]">
                              <span className="text-slate-400 block font-mono text-3xs uppercase tracking-wider">Change Status Legend:</span>
                              <div className="grid grid-cols-2 gap-2 font-mono text-2xs text-slate-300">
                                <div className="flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-400 block" />
                                  <span>Added (New Rule)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 rounded bg-amber-500/20 border border-amber-400 block" />
                                  <span>Modified (Refined)</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 rounded bg-slate-900 border border-slate-700 block" />
                                  <span>Unchanged (Stable)</span>
                                </div>
                                <div className="flex items-center gap-2 opacity-60">
                                  <span className="w-2.5 h-2.5 rounded bg-rose-500/25 border border-rose-400 block" />
                                  <span className="line-through">Deprecated</span>
                                </div>
                              </div>
                            </div>

                          </div>
                        ) : (
                          <div className="bg-slate-950/20 p-4 rounded-xl border border-white/5 h-full flex flex-col justify-center items-center text-center text-slate-500">
                            <Info className="w-8 h-8 opacity-40 mb-2" />
                            <p className="text-2xs italic">Select a node inside the knowledge graph to browse changes and directives.</p>
                          </div>
                        )}
                      </div>

                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Loading network graph elements...</p>
                  )}

                </div>

              </div>

              {/* Supporting Empirical Evidence Selection (Last 12 Months Only) */}
              <div className="bg-slate-900/20 rounded-2xl border border-white/10 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5 border-b border-white/5 pb-4">
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <Award className="w-5 h-5 text-blue-400" />
                      Evidence Verification: Empirical Research Publications <span className="text-blue-300 font-normal">(Last 12 Months Only)</span>
                    </h3>
                    <p className="text-2xs text-slate-400 mt-1">
                      Direct academic papers published within the last 12 months supporting scientific validity.
                    </p>
                  </div>
                  <span className="text-[9px] font-mono bg-blue-500/10 text-blue-300 px-3 py-1 rounded-full border border-blue-500/20 uppercase tracking-widest font-bold">
                    12M RECENT WINDOW
                  </span>
                </div>

                {activeVersion && activeVersion.supportingPapers.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {activeVersion.supportingPapers.map((paper) => (
                      <div
                        key={paper.id}
                        className="bg-white/5 hover:bg-white-[8%] p-5 rounded-2xl border border-white/5 hover:border-white/10 transition duration-200 flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          {/* Paper Header */}
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-[9px] font-mono bg-blue-500/10 text-blue-350 px-2.5 py-0.5 rounded-md border border-blue-500/20 font-bold block whitespace-nowrap">
                              DOI SUPPORTED
                            </span>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                              <Calendar className="w-3.5 h-3.5 text-blue-400" />
                              <span>{paper.date} (Recent)</span>
                            </div>
                          </div>

                          {/* Paper Title */}
                          <h4 className="text-xs font-bold text-white font-sans leading-relaxed tracking-tight">
                            {paper.title}
                          </h4>

                          {/* Authors & Journal */}
                          <div className="text-[10px] font-mono text-slate-350 leading-relaxed bg-slate-950/30 px-3 py-1.5 rounded-lg border border-white/5">
                            <span className="font-bold text-slate-300 block">{paper.journal}</span>
                            <span className="text-slate-400 block mt-0.5">Authors: {paper.authors}</span>
                          </div>

                          {/* Support description */}
                          <div className="bg-emerald-500/10 border-l-2 border-emerald-500 p-3 rounded-r-lg text-2xs text-emerald-100 leading-relaxed text-justify">
                            <strong className="text-emerald-300 uppercase tracking-wider block text-[8px] mb-1">Compliance Support Value</strong>
                            {paper.howItSupports}
                          </div>
                        </div>

                        {/* Paper Actions */}
                        <div className="border-t border-white/5 pt-3.5 flex justify-between items-center text-[10px]">
                          <span className="text-3xs font-mono text-slate-500">ID Reference: {paper.id}</span>
                          <a
                            href={paper.doi}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-400 hover:text-blue-300 font-bold inline-flex items-center gap-1 transition"
                          >
                            <span>Open Article DOI</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-2xs text-slate-400 italic">No supporting evidence papers indexed for this regulatory version.</p>
                )}
              </div>

              {/* SECTION SEPARATOR */}
              <div className="border-t border-slate-200 pt-8 mt-12 text-left">
                <div className="mb-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-800 mb-1">Regional Appraisal Board Reference Directory</h3>
                  <p className="text-3xs text-slate-500 leading-relaxed font-semibold">
                    Check standard regional utility expectations, localized value modifiers, and official state domains.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {HTA_AGENCIES.map(agency => (
                    <div key={agency.id} className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-slate-350 hover:bg-slate-50/50 shadow-sm transition duration-200 flex flex-col justify-between text-slate-800">
                      <div>
                        <div className="flex justify-between items-center border-b border-slate-150 pb-2.5 mb-3">
                          <div>
                            <span className="text-blue-700 font-mono font-bold text-[10px] bg-blue-50/80 border border-blue-200 px-2 py-0.5 rounded-lg block">{agency.id}</span>
                          </div>
                          <span className="text-3xs font-mono text-slate-500 font-bold uppercase tracking-widest">{agency.jurisdiction.split(" ")[0]}</span>
                        </div>

                        <h3 className="text-xs font-bold text-slate-900 font-sans">{agency.name}</h3>
                        <p className="text-[10px] text-slate-500 font-bold font-mono italic">{agency.fullName}</p>
                        
                        <div className="space-y-3 mt-4 text-xs leading-relaxed">
                          <div>
                            <strong className="text-slate-505 text-[8px] uppercase tracking-widest font-extrabold block">Primary Evaluation Focus</strong>
                            <span className="text-slate-705 text-2xs block mt-0.5 font-semibold">{agency.focus}</span>
                          </div>
                          <div>
                            <strong className="text-slate-550 text-[8px] uppercase tracking-widest font-extrabold block">Relational Cost Ceiling</strong>
                            <span className="text-2xs font-mono block text-blue-700 font-bold mt-0.5">
                              {agency.costEfficacyThreshold}
                            </span>
                          </div>
                          <div>
                            <strong className="text-slate-550 text-[8px] uppercase tracking-widest font-extrabold block">Methodological Preference</strong>
                            <span className="text-slate-705 text-2xs block mt-0.5 font-semibold">{agency.preferredUtilityMethod}</span>
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-slate-150 pt-3 mt-5 flex justify-between items-center flex-wrap gap-2">
                        <span className="text-3xs font-mono text-slate-500 font-semibold font-bold">Jurisdiction: {agency.jurisdiction}</span>
                        <div className="flex gap-2">
                          {agency.links.map((linkStr, i) => (
                            <a 
                              key={i} 
                              href={linkStr} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-blue-650 hover:text-blue-800 hover:underline text-2xs font-bold inline-flex items-center gap-0.5"
                            >
                              <span>Official Portal</span>
                              <ExternalLink className="w-3" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comparative methodologies consultant banner shortcut */}
              <div className="bg-gradient-to-r from-blue-50 via-slate-50 to-indigo-50 text-slate-800 p-6 rounded-2xl border border-blue-200 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md text-left">
                <div className="space-y-2 max-w-2xl font-semibold">
                  <h3 className="text-sm font-bold text-blue-850 uppercase tracking-widest">Need Complex Multi-Regional PICO Support?</h3>
                  <p className="text-xs text-slate-600 leading-relaxed text-justify font-semibold">
                    Every target country board defines its baseline comparator landscape uniquely. Choosing a comparator that is not standard clinical practice in Australia or Canada, even if FDA-approved, may yield an immediate negative medical recommendation. Coordinate early using scientific consult files.
                  </p>
                </div>
                <button 
                  onClick={() => {
                    setActiveTab("policy-alerts");
                    setConsultQuery("How are indirect comparators and network meta-analyses reviewed by PBAC Australia and EU JCA?");
                  }}
                  className="bg-blue-650 hover:bg-blue-750 text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-md flex items-center gap-1.5 cursor-pointer transition flex-shrink-0"
                >
                  <span>Consult Comparator Expert</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          );
        })()}

        {/* ==================================
            TAB: EXPERT RAG KNOWLEDGE BASE
           ================================== */}
        {activeTab === "knowledge-base" && (
          <div className="space-y-8 animate-fade-in text-slate-100">
            {/* Header Card */}
            <div className="bg-gradient-to-r from-emerald-950/45 to-slate-900/40 p-6 rounded-2xl border border-emerald-500/20 shadow-xl">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-emerald-400" />
                    Expert RAG Knowledge Base & Architectural Safeguards
                  </h2>
                  <p className="text-xs text-slate-350 mt-1.5 leading-relaxed">
                    Prevent artificial intelligence hallucinations by grounding the Gemini model in absolute human-authored compliance guidelines. These rule modules are read directly from the filesystem <code className="bg-slate-950 px-1 py-0.5 rounded text-xs text-emerald-300">/knowledge-base/</code> directory as ground-truth facts during appraisal.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddKnowledgeForm(!showAddKnowledgeForm)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition cursor-pointer shadow-lg shadow-emerald-950/40 border border-emerald-400/20"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{showAddKnowledgeForm ? "Collapse Form" : "Add Expert Standard"}</span>
                </button>
              </div>
            </div>

            {/* Custom Expert Rules Form (Collapsible) */}
            {showAddKnowledgeForm && (
              <div className="bg-slate-900/80 backdrop-blur-md p-6 rounded-2xl border border-emerald-500/20 shadow-xl animate-slide-down space-y-4">
                <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2 flex items-center gap-2">
                  <PlusCircle className="w-4 h-4 text-emerald-400" />
                  Register New Regulatory Knowledge Standard
                </h3>
                <form onSubmit={handleSaveKnowledgeItem} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-3xs uppercase tracking-wider text-slate-400 mb-1">Standard ID (Unique alphanumeric, lowercase)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. cadth_gene_2026"
                        value={newKId}
                        onChange={(e) => setNewKId(e.target.value)}
                        className="w-full bg-slate-950 text-slate-100 rounded-lg p-2.5 border border-white/10 text-xs focus:border-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs uppercase tracking-wider text-slate-400 mb-1">Standard Name / Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CADTH Canada Gene Therapy Standard"
                        value={newKName}
                        onChange={(e) => setNewKName(e.target.value)}
                        className="w-full bg-slate-950 text-slate-100 rounded-lg p-2.5 border border-white/10 text-xs focus:border-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs uppercase tracking-wider text-slate-400 mb-1">Author / Lead Expert</label>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Marie-Claire Tremblay, McGill"
                        value={newKAuthor}
                        onChange={(e) => setNewKAuthor(e.target.value)}
                        className="w-full bg-slate-950 text-slate-100 rounded-lg p-2.5 border border-white/10 text-xs focus:border-emerald-500 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-3xs uppercase tracking-wider text-slate-400 mb-2">Applicable Jurisdictions (Comma separated)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. CAN, USA, EU"
                        value={newKRegions}
                        onChange={(e) => setNewKRegions(e.target.value)}
                        className="w-full bg-slate-950 text-slate-100 rounded-lg p-2.5 border border-white/10 text-xs focus:border-emerald-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-3xs uppercase tracking-wider text-slate-400 mb-2">Detailed Architecture / Rationale (Guides AI model behaviors)</label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Explain the background logic or strict modeling steps that the AI must follow to satisfy this policy."
                        value={newKArchitecture}
                        onChange={(e) => setNewKArchitecture(e.target.value)}
                        className="w-full bg-slate-950 text-slate-100 rounded-lg p-2.5 border border-white/10 text-xs focus:border-emerald-500 outline-none resize-none font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-3xs uppercase tracking-wider text-slate-400 mb-1">Ground-Truth Guidelines Rules (One specific rule/constraint per line)</label>
                    <textarea
                      rows={4}
                      required
                      placeholder="RULE: Double-blind RCTs are the mandatory comparative benchmark.&#10;RULE: Utility data must map directly to regional QoL indexes.&#10;RULE: Reject single-arm trial submissions without dynamic Markov adjustments."
                      value={newKRules}
                      onChange={(e) => setNewKRules(e.target.value)}
                      className="w-full bg-slate-950 text-slate-100 rounded-lg p-2.5 border border-white/10 text-xs focus:border-emerald-500 outline-none font-mono"
                    />
                  </div>

                  <div className="flex justify-end gap-2 shrink-0 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddKnowledgeForm(false)}
                      className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-white/10 rounded-lg text-xs font-semibold text-slate-350 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-md cursor-pointer transition glow-btn"
                    >
                      Save and Update RAG Context
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* List of Knowledge items */}
            {isLoadingKnowledge ? (
              <div className="text-center py-12 bg-white/5 border border-white/10 rounded-2xl">
                <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto mb-3" />
                <p className="text-slate-400 font-mono text-xs">Querying expert reference guidelines index...</p>
              </div>
            ) : knowledgeItems.length === 0 ? (
              <div className="text-center py-12 bg-white/5 border border-white/10 rounded-2xl">
                <Database className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-white">No custom expert rules loaded</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">Create an expert standard file or check server logs to confirm permissions.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {knowledgeItems.map((item) => (
                  <div 
                    key={item.id}
                    className={`bg-slate-900/50 backdrop-blur-md rounded-2xl border transition-all p-6 flex flex-col justify-between ${
                      item.active 
                        ? "border-emerald-500/30 ring-1 ring-emerald-500/10 shadow-emerald-950/15" 
                        : "border-slate-800 hover:border-slate-700 shadow-slate-950/25"
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="font-bold text-white text-sm flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${item.active ? "bg-emerald-400 animate-pulse" : "bg-slate-600"}`} />
                            {item.name}
                          </h4>
                          <p className="text-[10px] font-mono text-slate-400 mt-1">
                            ID: {item.id} &bull; Author: {item.author} &bull; Updated: {item.updatedAt}
                          </p>
                        </div>

                        {/* Jurisdictions badges */}
                        <div className="flex flex-wrap gap-1 leading-none">
                          {item.applicableRegions?.map((reg: string) => (
                            <span 
                              key={reg} 
                              className="px-1.5 py-0.5 rounded text-[8px] font-mono tracking-wider bg-slate-950 text-slate-300 border border-slate-800 uppercase font-bold"
                            >
                              {reg}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Rules count & list */}
                      <div className="my-4 space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 block mb-1">Authoritative Expert Rules</span>
                        {item.rules && item.rules.map((rule: string, idx: number) => (
                          <div key={idx} className="flex items-start gap-2 bg-slate-950/40 p-2.5 rounded-lg border border-white/5">
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-slate-200 leading-normal">{rule}</p>
                          </div>
                        ))}
                      </div>

                      {/* Technical architecture */}
                      {item.architectureDetails && (
                        <div className="bg-slate-950/90 p-3 rounded-lg border border-emerald-500/15 font-mono text-xs leading-relaxed text-slate-400 space-y-1">
                          <span className="text-emerald-450 font-bold block uppercase tracking-wider text-[8px]">RAG Prompt Target Constraint</span>
                          <p className="text-slate-350">{item.architectureDetails}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-center mt-6 pt-4 border-t border-white/5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400">RAG Activation status</span>
                        <button
                          type="button"
                          onClick={() => toggleKnowledgeActive(item)}
                          className={`px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition ${
                            item.active
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30"
                              : "bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700"
                          }`}
                        >
                          {item.active ? "Active (Adhering)" : "Paused (Ignored)"}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteKnowledgeItem(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition cursor-pointer"
                        title="Delete expert guidelines standard file"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* --- SUBMISSION DRAWER MODAL (FROSTED POPUP DIALOG) --- */}
      {isCreating && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/90 backdrop-blur-xl rounded-2xl max-w-lg w-full p-6 border border-white/15 shadow-2xl space-y-6 text-slate-100 animate-fade-in">
            <div className="border-b border-white/10 pb-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="text-blue-400 w-5 h-5" />
                Initialize New HTA Submission Dossier
              </h2>
              <p className="text-2xs text-slate-400 mt-1">Specify trial attributes and comparative health framework parameters</p>
            </div>

            <form onSubmit={createNewSubmission} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-2xs font-semibold uppercase tracking-wider text-slate-300 mb-1">Dossier / Therapy Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Oncolytic G-Therapy for Rare SMA"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              {/* Product Type */}
              <div>
                <label className="block text-2xs font-semibold uppercase tracking-wider text-slate-300 mb-1">Product Category</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                  className="w-full text-sm bg-slate-950 border border-white/10 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
                >
                  <option value="Therapeutic" className="bg-slate-905 text-white">Therapeutic Druggable Agent</option>
                  <option value="Medical Device" className="bg-slate-905 text-white">Emerging Medical Device</option>
                  <option value="Diagnostic" className="bg-slate-905 text-white">Molecular Diagnostic Tool</option>
                  <option value="Digital Health" className="bg-slate-905 text-white">Digital Therapeutics Platform</option>
                </select>
              </div>

              {/* Area */}
              <div>
                <label className="block text-2xs font-semibold uppercase tracking-wider text-slate-300 mb-1">Therapeutic Area / Specialty</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rare Genetic Neuropathies"
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  className="w-full text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              {/* Regions selector */}
              <div>
                <label className="block text-2xs font-semibold uppercase tracking-wider text-slate-300 mb-1">Target HTA Regions</label>
                <div className="flex gap-2 flex-wrap mt-1.5">
                  {HTA_AGENCIES.map(a => {
                    const isChecked = newRegions.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setNewRegions(prev => 
                            prev.includes(a.id) ? prev.filter(r => r !== a.id) : [...prev, a.id]
                          );
                        }}
                        className={`px-3 py-1.5 rounded-lg text-2xs font-mono font-bold border transition cursor-pointer ${
                          isChecked 
                            ? "bg-blue-500/20 border-blue-400 text-blue-300 shadow-md" 
                            : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"
                        }`}
                      >
                        {a.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 flex justify-end gap-2 text-sm">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-4 py-2 border border-white/10 hover:bg-white/5 text-slate-300 font-semibold rounded-lg text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTitle.trim() || !newArea.trim() || newRegions.length === 0}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg text-xs transition disabled:opacity-40 cursor-pointer shadow-lg glow-btn"
                >
                  Create Dossier
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* --- INFO / RESOURCE MODALS --- */}
      
      {/* 1. DOSSIER GUIDANCE MANUAL MODAL */}
      {activeResourceModal === "guidance" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/95 backdrop-blur-xl rounded-2xl max-w-2xl w-full p-6 border border-white/15 shadow-2xl space-y-6 text-slate-100 animate-fade-in">
            <div className="flex justify-between items-start border-b border-white/10 pb-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <BookOpen className="text-blue-400 w-5 h-5" />
                  Seesami HTA Guidance Manual
                </h2>
                <p className="text-2xs text-slate-400 mt-0.5">Key international methodology protocols and evaluation criteria</p>
              </div>
              <button
                onClick={() => setActiveResourceModal("none")}
                className="text-slate-400 hover:text-white font-bold text-xs bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded transition cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2 text-xs leading-relaxed text-slate-350">
              <div className="p-4 bg-slate-950/40 rounded-xl border border-white/5 space-y-2">
                <h3 className="font-bold text-blue-300 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  1. PICO Model Standardization
                </h3>
                <p className="text-slate-300">
                  Every HTA submission lives and dies by its <strong>PICO</strong> (Population, Intervention, Comparator, Outcomes) structure. International boards like <strong>NICE (UK)</strong> and the new **EU JCA** mandate that your therapy be compared directly against the current local Standard of Care (SoC). Selecting a comparator that is not commonly prescribed locally can result in automatic evidence rejection.
                </p>
              </div>

              <div className="p-4 bg-slate-950/40 rounded-xl border border-white/5 space-y-2">
                <h3 className="font-bold text-blue-300 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  2. Cost-Utility Thresholds (ICER)
                </h3>
                <p className="text-slate-300">
                  While the US focus rests on budget impact metrics, Commonwealth and European regions run rigorous Cost-Utility Analyses (CUA) to calculate the Incremental Cost-Effectiveness Ratio (ICER) per Quality-Adjusted Life Year (QALY). <strong>NICE UK</strong> enforces a standard threshold range of £20,000 to £30,000, while <strong>CADTH (Canada)</strong> and **PBAC (Australia)** align closer to $50,000 AUD/CAD ceilings.
                </p>
              </div>

              <div className="p-4 bg-slate-950/40 rounded-xl border border-white/5 space-y-2">
                <h3 className="font-bold text-blue-300 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <GitCompare className="w-4 h-4 text-blue-400" />
                  3. Real World Evidence Integration
                </h3>
                <p className="text-slate-300">
                  Under Accelerated Access pathways (e.g., UK Innovative Licensing and Access Pathway or CMS TCET), regulators are accepting early single-arm trials paired with synthetic control arms constructed from global clinical registries. Ensure you provide rigorous matching algorithms (such as propensity-score matching) when submitting non-RCT datasets.
                </p>
              </div>

              <div className="p-4 bg-slate-950/40 rounded-xl border border-white/5 space-y-2">
                <h3 className="font-bold text-blue-300 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <Globe2 className="w-4 h-4 text-purple-400" />
                  4. Parallel Multi-Region Submissions
                </h3>
                <p className="text-slate-300">
                  To avoid redundant assessments, the European Union's 2026 Joint Clinical Assessment regulations establish standard scientific evaluations shared across all 27 member states. Coordinating clinical evidence early allows manufacturers to draft a single master clinical dossier, focusing purely on local pricing adaptations site-by-site.
                </p>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 flex justify-between items-center text-2xs md:text-xs">
              <span className="text-slate-500 font-mono">Expert Partner: Seesami Data Consulting</span>
              <button
                onClick={() => setActiveResourceModal("contact")}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1 text-2xs"
              >
                <span>Request Custom PICO Review</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. SYSTEM STEP-BY-STEP TUTORIAL MODAL */}
      {activeResourceModal === "tutorial" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/95 backdrop-blur-xl rounded-2xl max-w-lg w-full p-6 border border-white/15 shadow-2xl space-y-6 text-slate-100 animate-fade-in">
            <div className="flex justify-between items-start border-b border-white/10 pb-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <HelpCircle className="text-blue-400 w-5 h-5 animate-bounce" />
                  HTA Advisor System Onboarding
                </h2>
                <p className="text-2xs text-slate-400 mt-0.5">Quick guide to optimizing and evaluating your therapy dossier</p>
              </div>
              <button
                onClick={() => setActiveResourceModal("none")}
                className="text-slate-400 hover:text-white font-bold text-xs bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded transition cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-4 pr-1 text-xs">
              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-mono font-bold flex-shrink-0 text-2xs">
                  1
                </div>
                <div>
                  <strong className="text-slate-200 block text-xs">Calibrate Your Dossier Specifications</strong>
                  <p className="text-slate-400 text-2xs leading-relaxed mt-1">
                    Select your active pipeline dossier or construct a brand new one using the **Create Dossier** button. Customize clinical evidence levels, comparator choices, and patient registry sizes to model your compound.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-mono font-bold flex-shrink-0 text-2xs">
                  2
                </div>
                <div>
                  <strong className="text-slate-200 block text-xs">Review Documentation Completeness</strong>
                  <p className="text-slate-400 text-2xs leading-relaxed mt-1">
                    Supply mandatory legally-mapped files under Western and Europe compliance protocols in the **Submission Benders** tab. Simulated file uploads grant instantaneous verification score boosts block-by-block.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-mono font-bold flex-shrink-0 text-2xs">
                  3
                </div>
                <div>
                  <strong className="text-slate-200 block text-xs">Evaluate and Run Real-Time Checklists</strong>
                  <p className="text-slate-400 text-2xs leading-relaxed mt-1">
                    Request automated audits in the **AI Evidence Appraiser** tab. Review the polar grid metrics, toggle recommendations checkboxes to model strategic improvements, and consult with the interactive AI compliance advisor.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-mono font-bold flex-shrink-0 text-2xs">
                  4
                </div>
                <div>
                  <strong className="text-slate-200 block text-xs">Compile and Export Compliance Reports</strong>
                  <p className="text-slate-400 text-2xs leading-relaxed mt-1">
                    Click the global **Summary Report** button to view a multi-regional adherence index, print professional summaries, or instantly dispatch a draft report to HTA experts at Seesami Data Consulting.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 flex justify-end">
              <button
                onClick={() => setActiveResourceModal("none")}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-1.5 rounded-lg transition text-xs cursor-pointer shadow"
              >
                Let's Get Started
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. STANDARD EXAMPLES MODAL */}
      {activeResourceModal === "example" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/95 backdrop-blur-xl rounded-2xl max-w-2xl w-full p-6 border border-white/15 shadow-2xl space-y-6 text-slate-100 animate-fade-in">
            <div className="flex justify-between items-start border-b border-white/10 pb-4">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Award className="text-blue-400 w-5 h-5" />
                  Pre-Configured HTA Reference Cases
                </h2>
                <p className="text-2xs text-slate-400 mt-0.5">Explore standard real-world mock dossiers matching international structures</p>
              </div>
              <button
                onClick={() => setActiveResourceModal("none")}
                className="text-slate-400 hover:text-white font-bold text-xs bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded transition cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Product Case 1 */}
              <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <span className="text-[9px] font-mono font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 uppercase">
                    CAR-T Gene Therapy (ATMP)
                  </span>
                  <h3 className="font-bold text-slate-200 text-xs">Axicabtagene Infantile Cardiopathy</h3>
                  <p className="text-slate-400 text-3xs leading-relaxed">
                    A high-stakes orphan drug targeting ultra-rare infantile specialties. Demonstrates single-arm survival trial structure (Phase II surrogate biomaker PFS focus), cost-utility limits model alignment, and UK Innovative Medicines Fund integration.
                  </p>
                </div>
                <button
                  onClick={() => {
                    // Preload Axicabtagene Case representation
                    const sampleSub: Submission = {
                      id: "sub-sample-sma",
                      title: "Axicabtagene Infantile Cardiopathy (Orphan Gene)",
                      productType: "Therapeutic",
                      therapeuticArea: "Cardiovascular Genetical Pathologies",
                      clinicalEvidence: "phase_2_single_arm",
                      comparativeEfficacy: "superior",
                      economicApproach: "cost_utility",
                      patientDataIncluded: "robust",
                      budgetImpact: "medium",
                      regions: ["EU", "UK", "AUS"],
                      status: "Under Evaluation",
                      updatedAt: "2026-06-22"
                    };
                    setSubmissions(prev => [sampleSub, ...prev.filter(x => x.id !== "sub-sample-sma")]);
                    setActiveSubmissionId("sub-sample-sma");
                    setActiveResourceModal("none");
                    setActiveTab("submissions");
                  }}
                  className="w-full text-center bg-blue-600/20 border border-blue-500/30 text-blue-300 hover:bg-blue-600 hover:text-white transition text-2xs py-1.5 rounded-lg font-bold cursor-pointer"
                >
                  Load SMA Gene Reference
                </button>
              </div>

              {/* Product Case 2 */}
              <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 uppercase">
                    Precision Medical Device
                  </span>
                  <h3 className="font-bold text-slate-200 text-xs">CerebroVascular Micro-Stent Advisor</h3>
                  <p className="text-slate-400 text-3xs leading-relaxed">
                    Designed for automated stroke evaluations and comparative disease monitoring. Aligning and indexing observational clinical registry studies (Real-World Evidence Focus) under US CMS TCET standards alongside regional NHS cost-minimization criteria.
                  </p>
                </div>
                <button
                  onClick={() => {
                    // Preload device case
                    const sampleSub: Submission = {
                      id: "sub-sample-stent",
                      title: "CerebroVascular Micro-Stent System",
                      productType: "Medical Device",
                      therapeuticArea: "Interventional Neuroradiology",
                      clinicalEvidence: "rwe",
                      comparativeEfficacy: "non_inferior",
                      economicApproach: "cost_minimisation",
                      patientDataIncluded: "partial",
                      budgetImpact: "low",
                      regions: ["USA", "CAN"],
                      status: "Draft",
                      updatedAt: "2026-06-22"
                    };
                    setSubmissions(prev => [sampleSub, ...prev.filter(x => x.id !== "sub-sample-stent")]);
                    setActiveSubmissionId("sub-sample-stent");
                    setActiveResourceModal("none");
                    setActiveTab("submissions");
                  }}
                  className="w-full text-center bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-600 hover:text-white transition text-2xs py-1.5 rounded-lg font-bold cursor-pointer"
                >
                  Load Stent Device Reference
                </button>
              </div>
            </div>

            <div className="border-t border-white/5 pt-4 text-center">
              <span className="text-slate-500 text-3xs font-mono">Loading a reference case will insert a preview-ready compliance blueprint into your active workspace.</span>
            </div>
          </div>
        </div>
      )}

      {/* 4. CONTACT SEESAMI DATA CONSULTING MODAL */}
      {activeResourceModal === "contact" && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/95 backdrop-blur-xl rounded-2xl max-w-lg w-full p-6 border border-white/15 shadow-2xl space-y-5 text-slate-100 animate-fade-in animate-duration-250">
            <div className="flex justify-between items-start border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center">
                  <Mail className="w-4 h-4 text-blue-300 animate-pulse" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white leading-tight">Seesami Data Consulting</h2>
                  <span className="text-3xs font-mono uppercase tracking-wider text-slate-400 font-bold block mt-0.5">Scientific Evaluation & Evidence Harmonization</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setActiveResourceModal("none");
                  setContactSubmitted(false);
                }}
                className="text-slate-400 hover:text-white font-bold text-xs bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded transition cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            {!contactSubmitted ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!contactEmail.trim() || !contactMessage.trim()) return;
                  setContactSubmitted(true);
                }}
                className="space-y-4 text-xs"
              >
                <div className="bg-blue-950/20 border border-blue-500/10 p-3 rounded-xl text-2xs text-blue-100/90 leading-tight">
                  Our principal consultant advisors help biotechnology teams devise network meta-analyses (NMA), draft high-efficiency clinical value dossiers, prepare JCA Annexes, and align populations under multi-region comparator rules.
                </div>

                <div>
                  <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Your Professional Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. scientist@biomedical-pipeline.com"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-slate-900 transition"
                  />
                </div>

                <div>
                  <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Specialty Subject / Compound Area</label>
                  <input
                    type="text"
                    placeholder="e.g. Rare Infantile Muscular Specialty PICO Mapping"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    className="w-full text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-slate-900 transition"
                  />
                </div>

                <div>
                  <label className="block text-3xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Inquiry / Scientific Challenge Description</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe comparator standards of care, single-arm clinical limitations, or joint appraisal difficulties..."
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    className="w-full text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-slate-900 transition resize-none"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={!contactEmail.trim() || !contactMessage.trim()}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-lg transition disabled:opacity-40 flex items-center gap-1.5 cursor-pointer shadow-lg text-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Consultation Query</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="py-8 text-center space-y-4 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                  <CheckSquare className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-bold text-white text-sm">Consultation Dispatch Successful!</h3>
                  <p className="text-slate-400 text-2xs leading-relaxed max-w-sm mx-auto">
                    The scientific operations desk at **Seesami Data Consulting** has logged your pipeline details. An expert HTA specialist will evaluate your case specifications and respond within 24 working hours.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setContactSubmitted(false);
                    setContactSubject("");
                    setContactMessage("");
                  }}
                  className="text-xs text-blue-400 hover:text-blue-300 font-bold underline cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. SUMMARY COMPLIANCE REPORT COMPILATION MODAL */}
      {isSummaryReportOpen && activeSubmission && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900/98 backdrop-blur-xl rounded-2xl max-w-3xl w-full p-6 border border-white/15 shadow-2xl space-y-6 text-slate-100 animate-fade-in print:bg-white print:text-slate-900 print:p-0 print:border-none print:shadow-none print:max-w-none">
            
            {/* Header section */}
            <div className="flex justify-between items-start border-b border-white/10 pb-4 print:border-b-2 print:border-slate-800">
              <div>
                <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest block bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded w-max print:text-emerald-700 print:bg-emerald-50 print:border-emerald-300">
                  EXECUTIVE SUMMARY COMPLIANCE REPORT
                </span>
                <h1 className="text-lg font-extrabold text-white mt-1.5 print:text-slate-900">
                  {activeSubmission.title}
                </h1>
                <p className="text-2xs text-slate-400 font-mono tracking-tight uppercase mt-0.5 print:text-slate-600">
                  Therapy Specialization: {activeSubmission.therapeuticArea} • Product Model: {activeSubmission.productType}
                </p>
              </div>

              <div className="hidden print:block text-right text-3xs font-mono text-slate-500">
                <span className="block font-bold">Consultancy Partner: Seesami Data Consulting</span>
                <span className="block">Date Compiled: {new Date().toLocaleDateString()}</span>
              </div>

              <button
                onClick={() => setIsSummaryReportOpen(false)}
                className="text-slate-400 hover:text-white font-bold text-xs bg-white/5 hover:bg-white/10 px-2.5 py-1 rounded transition cursor-pointer print:hidden"
              >
                ✕ Close
              </button>
            </div>

            {/* Main specs table summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2">
              <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 space-y-3 print:bg-slate-50 print:border-slate-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-white/5 pb-1 flex items-center gap-1.5 print:text-slate-800 print:border-slate-200">
                  <FileText className="w-4 h-4 text-blue-400" />
                  Dossier Configuration Specs
                </h3>
                <div className="space-y-2 text-2xs leading-relaxed text-slate-300 print:text-slate-700">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Clinical Evidence:</span>
                    <strong className="text-slate-200 font-mono print:text-slate-900">
                      {activeSubmission.clinicalEvidence.toUpperCase().replace(/_/g, " ")}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Comparative Efficacy:</span>
                    <strong className="text-slate-200 font-mono print:text-slate-900">
                      {activeSubmission.comparativeEfficacy.toUpperCase()}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Economic Model:</span>
                    <strong className="text-slate-200 font-mono print:text-slate-900">
                      {activeSubmission.economicApproach.toUpperCase().replace(/_/g, " ")}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Patient Registries:</span>
                    <strong className="text-slate-200 font-mono print:text-slate-900">
                      {activeSubmission.patientDataIncluded.toUpperCase()}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Budget Impact Rating:</span>
                    <strong className="text-slate-200 font-mono print:text-slate-900">
                      {activeSubmission.budgetImpact.toUpperCase()}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Compliance Scores */}
              <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 space-y-3 print:bg-slate-50 print:border-slate-200">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-white/5 pb-1 flex items-center gap-1.5 print:text-slate-800 print:border-slate-200">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  Compliance & Rating Index
                </h3>
                <div className="space-y-2 text-2xs leading-relaxed text-slate-300 print:text-slate-700">
                  <div className="flex justify-between items-baseline">
                    <span className="text-slate-400">Overall Rating (Refined):</span>
                    <strong className="text-xl font-mono text-emerald-400 print:text-emerald-700">
                      {currentFeedbackLoop?.adjustedOverall ?? activeEvResult?.overallScore ?? 60}%
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Appraisal Pathway Risk:</span>
                    <strong className={`font-mono ${
                      (currentFeedbackLoop?.adjustedRisk === "Low") ? "text-emerald-400 print:text-emerald-700" :
                      (currentFeedbackLoop?.adjustedRisk === "Medium") ? "text-amber-400 print:text-amber-700" : "text-rose-400 print:text-rose-700"
                    }`}>
                      {(currentFeedbackLoop?.adjustedRisk ?? activeEvResult?.riskLevel ?? "HIGH").toUpperCase()}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mapped Regions:</span>
                    <strong className="text-slate-200 font-mono print:text-slate-900">
                      {activeSubmission.regions.join(", ")}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mandatory Files Provided:</span>
                    <strong className="text-slate-200 font-mono print:text-slate-900">
                      {currentFeedbackLoop?.uploadedCount ?? 0} / {currentFeedbackLoop?.totalCount ?? 0} ({Math.round(currentFeedbackLoop?.percentDocumentsCompleted ?? 0)}%)
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Document Checklists details */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-white/5 pb-1 print:text-slate-850 print:border-slate-200">
                <CheckCircle className="w-4 h-4 text-blue-400" />
                Evidence & Document Checklist Status
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-3xs font-mono leading-relaxed text-slate-300 print:grid-cols-2 print:text-slate-700">
                {documents.filter(doc => doc.requiredFor.some(regId => activeSubmission.regions.includes(regId))).map((doc) => (
                  <div key={doc.id} className="p-2 rounded bg-slate-950/35 border border-white/5 flex items-center justify-between print:border-slate-200 print:bg-slate-50">
                    <span className="truncate max-w-[200px] font-semibold text-slate-200 print:text-slate-800">{doc.name}</span>
                    <span className={`px-2 py-0.5 rounded text-[8px] border ${
                      doc.uploaded 
                        ? "bg-emerald-500/15 border-emerald-500/25 text-emerald-300 print:text-emerald-700 print:border-emerald-200" 
                        : "bg-amber-500/15 border-amber-500/25 text-amber-300 print:text-amber-700 print:border-amber-200"
                    }`}>
                      {doc.uploaded ? "SUBMITTED" : "PENDING"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations Applied details */}
            {activeEvResult && activeEvResult.evidenceBasedApproaches.some(a => a.isApplied) && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-white/5 pb-1 print:text-slate-850 print:border-slate-200">
                  <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
                  Simulated Evidence Enhancement Actions
                </h3>
                <div className="space-y-2 text-2xs leading-relaxed text-slate-350 print:text-slate-700">
                  {activeEvResult.evidenceBasedApproaches.filter(a => a.isApplied).map((rec) => (
                    <div key={rec.id} className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 flex gap-2.5 items-start print:bg-slate-50 print:border-slate-200">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                      <div>
                        <strong className="text-slate-100 block print:text-slate-900">{rec.title} <span className="text-[9px] text-emerald-400 font-mono font-bold">(+{rec.impactOnScore} points)</span></strong>
                        <p className="text-slate-400 text-3xs mt-0.5 print:text-slate-600">{rec.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Call to Seesami action bottom bar */}
            <div className="border-t border-white/10 pt-5 flex flex-col sm:flex-row justify-between items-center gap-4 print:border-slate-800 print:mt-8">
              <div className="text-left text-2xs space-y-0.5 max-w-sm">
                <strong className="text-slate-300 block font-bold print:text-slate-900">Seesami Data Consulting Partnership</strong>
                <p className="text-slate-500 text-3xs leading-relaxed print:text-slate-600">
                  Leverage advanced Bayesian network meta-analyses, target region parallel reviews, and compliant pricing compilation dossiers. Contact: seesami@seesamidata.consulting.
                </p>
              </div>

              <div className="flex gap-2.5 print:hidden">
                <button
                  onClick={() => {
                    // Send to consultation state
                    setContactSubject(`Dossier Valuation Review: ${activeSubmission.title}`);
                    setContactMessage(`Hello Seesami team, I completed modeling clinical configurations for our compound "${activeSubmission.title}" (${activeSubmission.therapeuticArea}) with an overall HTA adherence rating of ${currentFeedbackLoop?.adjustedOverall ?? 60}%. We would like to request structured Bayesian network meta-analyses and parallel filing consulting.`);
                    setActiveResourceModal("contact");
                    setIsSummaryReportOpen(false);
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-3 py-2 rounded-lg text-xs transition flex items-center gap-1.5 cursor-pointer shadow-lg glow-btn"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Send to Seesami Consultant</span>
                </button>

                <button
                  onClick={() => downloadDossierMarkdown(activeSubmission, activeEvResult)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-100 border border-white/10 px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer hover:border-slate-500"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Markdown</span>
                </button>

                <button
                  onClick={() => window.print()}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-2 rounded-lg text-xs transition flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Compliance Sheet</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* --- FOOTER BAR --- */}
      <footer className="bg-slate-950 border-t border-white/5 text-slate-500 py-6 mt-12 px-4 sm:px-6 lg:px-8 text-center text-xs relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 font-mono">
          <div>
            © 2026 Health Information Appraisal Suite • Fast-track Compliance Operations.
          </div>
          <div className="flex gap-4 text-slate-450 font-semibold">
            <span>Security Rules: Active</span>
            <span>Region Registry: Synced</span>
            <span>FDA/EC Parallel API: Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

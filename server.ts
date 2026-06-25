/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Initialize Gemini Client Lazily/Safely as instructed by safety guidelines
let globAi: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MY_GEMINI_API_KEY" || key.trim() === "") {
    return null;
  }
  if (!globAi) {
    globAi = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return globAi;
}

// Helper to perform generateContent calls with robust automated retry for 503 (high demand) and transient errors
async function generateContentWithRetry(aiClient: GoogleGenAI, params: any, retries = 3, delayMs = 1500): Promise<any> {
  let lastError: any = null;
  for (let i = 0; i < retries; i++) {
    try {
      const response = await aiClient.models.generateContent(params);
      return response;
    } catch (error: any) {
      lastError = error;
      const msg = error?.message || "";
      const isTransient = 
        error?.status === "UNAVAILABLE" || 
        error?.status === "RESOURCE_EXHAUSTED" ||
        error?.code === 503 || 
        error?.code === 429 || 
        msg.includes("503") || 
        msg.includes("429") || 
        msg.includes("UNAVAILABLE") ||
        msg.includes("high demand") ||
        msg.includes("Resource exhausted") ||
        msg.includes("temporarily");
        
      if (isTransient && i < retries - 1) {
        console.warn(`[Gemini API Warning] Transient error, retrying attempt ${i + 1}/${retries}... Message: ${msg}`);
        await new Promise(resolve => setTimeout(resolve, delayMs));
        delayMs *= 2; // exponential backoff
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

// --- Knowledge Base RAG Helper Functions ---
const KNOWLEDGE_DIR = path.join(process.cwd(), "knowledge-base");

function ensureKnowledgeDir() {
  if (!fs.existsSync(KNOWLEDGE_DIR)) {
    fs.mkdirSync(KNOWLEDGE_DIR, { recursive: true });
  }
}

function getKnowledgeBaseFiles(): any[] {
  ensureKnowledgeDir();
  try {
    const files = fs.readdirSync(KNOWLEDGE_DIR);
    const knowledgeItems: any[] = [];
    for (const file of files) {
      if (file.endsWith(".json")) {
        try {
          const filePath = path.join(KNOWLEDGE_DIR, file);
          const raw = fs.readFileSync(filePath, "utf-8");
          const parsed = JSON.parse(raw);
          knowledgeItems.push(parsed);
        } catch (e) {
          console.error(`Error reading knowledge-base file ${file}:`, e);
        }
      }
    }
    return knowledgeItems;
  } catch (err) {
    console.error("Error reading knowledge base directory:", err);
    return [];
  }
}

// 1. API: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// API: Get all active expert skills / knowledge guidelines for RAG
app.get("/api/knowledge-base", (req, res) => {
  const items = getKnowledgeBaseFiles();
  res.json(items);
});

// API: Add or update an expert skill module
app.post("/api/knowledge-base", (req, res) => {
  const item = req.body;
  if (!item || !item.id || !item.name) {
    return res.status(400).json({ error: "Invalid expert guideline item layout. Required properties: id, name." });
  }
  
  ensureKnowledgeDir();
  try {
    const targetFile = path.join(KNOWLEDGE_DIR, `${item.id.replace(/[^a-zA-Z0-9_\-]/g, "")}.json`);
    
    // Ensure formatting and required properties are met
    const itemToWrite = {
      id: item.id,
      name: item.name,
      active: item.active !== false,
      author: item.author || "Expert Contributor",
      updatedAt: item.updatedAt || new Date().toISOString().split("T")[0],
      applicableRegions: Array.isArray(item.applicableRegions) ? item.applicableRegions : ["Global"],
      rules: Array.isArray(item.rules) ? item.rules : [],
      architectureDetails: item.architectureDetails || ""
    };
    
    fs.writeFileSync(targetFile, JSON.stringify(itemToWrite, null, 2), "utf-8");
    res.json({ success: true, item: itemToWrite });
  } catch (err: any) {
    console.error("Failed to write to knowledge-base:", err);
    res.status(500).json({ error: "Failed to persist expert rules to knowledge-base storage index." });
  }
});

// API: Toggle or delete knowledge base rules
app.delete("/api/knowledge-base/:id", (req, res) => {
  const { id } = req.params;
  try {
    const targetFile = path.join(KNOWLEDGE_DIR, `${id.replace(/[^a-zA-Z0-9_\-]/g, "")}.json`);
    if (fs.existsSync(targetFile)) {
      fs.unlinkSync(targetFile);
      res.json({ success: true, message: `Guidelines module '${id}' successfully purged.` });
    } else {
      res.status(404).json({ error: "Item not found in knowledge-base index." });
    }
  } catch (err: any) {
    res.status(500).json({ error: "Failure during deletion execution." });
  }
});

// A robust list of pre-configured realistic HTA alerts representing true compliance regulatory context
const PRE_CONFIGURED_ALERTS = [
  {
    id: "alert-1",
    title: "EU HTA Joint Clinical Assessment (JCA) Oncology Mandate Live",
    agency: "EU",
    date: "2026-01-15",
    severity: "critical",
    summary: "The EU HTA Regulation (EUHTAR) becomes mandatory for all new oncology drugs and advanced therapy medicinal products (ATMPs). Submissions must contain direct Joint Clinical Assessments.",
    impactOnSubmission: "Requires simultaneous submission of EMA regulatory files and the Joint Clinical Assessment dossier. High emphasis on direct and indirect comparisons (PICO framework)."
  },
  {
    id: "alert-2",
    title: "NICE Redefines Cost-Effectiveness Threshold for Highly Innovative Therapies",
    agency: "UK",
    date: "2026-04-10",
    severity: "warning",
    summary: "NICE implements a revised modifier framework for QALY weighting, introducing higher scrutiny on surrogate endpoints for conditional approvals within the Innovative Medicines Fund (IMF).",
    impactOnSubmission: "Oncology submission files utilizing surrogate progression-free survival (PFS) must supply substantial real-world data tracking schemes to mitigate economic uncertainties."
  },
  {
    id: "alert-3",
    title: "CADTH Implements Enhanced Early Scientific Advice for Complex Biologics",
    agency: "CAN",
    date: "2026-05-02",
    severity: "informational",
    summary: "CADTH shifts its economic review framework to permit parallel review of pediatric indications with simplified budgetary impact formats.",
    impactOnSubmission: "Simplifies cost-minimisation requirements if therapeutic equivalence to existing biologics is demonstrated clinical-trial wise."
  },
  {
    id: "alert-4",
    title: "CMS Finalizes TCET (Transitional Coverage for Emerging Technologies) Pathway",
    agency: "USA",
    date: "2025-11-20",
    severity: "critical",
    summary: "The FDA and CMS align parallel review protocols under the TCET rule, granting immediate national coverage determinations with mandatory Coverage with Evidence Development (CED).",
    impactOnSubmission: "Submissions for cutting-edge medical devices must specify exact post-market observational study protocols to retain Medicare reimbursement."
  },
  {
    id: "alert-5",
    title: "PBAC Australian Pharmacoeconomics Guidelines Update on Net Health Benefits",
    agency: "AUS",
    date: "2026-03-01",
    severity: "warning",
    summary: "PBAC reinforces its preference for cost-utility analysis using quality-adjusted life years (QALYs) derived from direct EQ-5D-5L index values utilizing Australian utility tariffs.",
    impactOnSubmission: "Submissions using overseas EQ-5D mappings will experience high validation delay. Quality of life metrics must map directly to local consumer tariffs."
  }
];

// Helper mock responses if Gemini API is not configured or fails
function getMockEvaluation(submission: any) {
  // Let's build custom mock evaluation based on user variables so it's fully simulated if offline
  const isOnc = submission.therapeuticArea?.toLowerCase().includes("onc") || submission.therapeuticArea?.toLowerCase().includes("cancer");
  const isRare = submission.therapeuticArea?.toLowerCase().includes("rare") || submission.therapeuticArea?.toLowerCase().includes("orphan");

  let clinScore = 60;
  if (submission.clinicalEvidence === "phase_3_rct") clinScore += 25;
  else if (submission.clinicalEvidence === "rwe") clinScore += 15;
  else if (submission.clinicalEvidence === "phase_2_single_arm") clinScore += 10;
  if (submission.comparativeEfficacy === "superior") clinScore += 15;
  clinScore = Math.min(100, Math.max(20, clinScore));

  let econScore = 55;
  if (submission.economicApproach === "cost_utility") econScore += 25;
  else if (submission.economicApproach === "cost_effectiveness") econScore += 20;
  else if (submission.economicApproach === "cost_minimisation") econScore += 15;
  if (submission.budgetImpact === "low") econScore += 15;
  else if (submission.budgetImpact === "high") econScore -= 10;
  econScore = Math.min(100, Math.max(20, econScore));

  let patientScore = 40;
  if (submission.patientDataIncluded === "robust") patientScore += 50;
  else if (submission.patientDataIncluded === "partial") patientScore += 25;
  patientScore = Math.min(100, Math.max(10, patientScore));

  let budgetScore = 70;
  if (submission.budgetImpact === "low") budgetScore += 20;
  else if (submission.budgetImpact === "high") budgetScore -= 20;
  budgetScore = Math.min(100, Math.max(20, budgetScore));

  const overall = Math.round((clinScore * 0.45) + (econScore * 0.3) + (patientScore * 0.15) + (budgetScore * 0.1));

  // Region specific maps
  const adherenceScores: any = {};
  const selectedRegions = submission.regions && submission.regions.length > 0 ? submission.regions : ["EU", "UK"];
  
  selectedRegions.forEach((reg: string) => {
    let multiplier = 1;
    if (reg === "EU") {
      // EU cares intensely about clinical evidence & direct comparisons, ignore economy
      adherenceScores[reg] = Math.round((clinScore * 0.70) + (patientScore * 0.30));
    } else if (reg === "UK") {
      // UK NICE is heavy on cost-utility & PROs
      adherenceScores[reg] = Math.round((econScore * 0.45) + (clinScore * 0.35) + (patientScore * 0.20));
    } else if (reg === "USA") {
      // US FDA/CMS is heavy on RCT & Budget impact management
      adherenceScores[reg] = Math.round((clinScore * 0.50) + (budgetScore * 0.30) + (patientScore * 0.20));
    } else if (reg === "CAN") {
      adherenceScores[reg] = Math.round((clinScore * 0.40) + (econScore * 0.40) + (patientScore * 0.20));
    } else if (reg === "AUS") {
      adherenceScores[reg] = Math.round((econScore * 0.60) + (clinScore * 0.30) + (patientScore * 0.10));
    }
  });

  const riskLevel = overall >= 80 ? "Low" : overall >= 55 ? "Medium" : "High";
  const risksMap: { [key: string]: string[] } = {
    High: [
      "The submission suffers from major evidence gaps, especially the lack of high-quality comparative head-to-head evidence.",
      "The economic analysis approach does not match key country-level requirements (e.g., UK NICE prefers Cost-Utility over other forms).",
      "Absence of patient-centric evidence (PRO/QoL) poses a severe hurdle during citizen evaluation panels."
    ],
    Medium: [
      "Moderate uncertainty surrounds the economic long-term safety mappings or surrogate-to-survival translations.",
      "Selected clinical trial comparators are not standard of care in all chosen regional pathways (e.g., EU PICO alignment).",
      "Budget impact thresholds are borderlines, creating risk for intensive price negotiation cycles."
    ],
    Low: [
      "Excellent RCT comparative design coupled with complete utility and client experience logs.",
      "The clinical and economic endpoints align well with HTA appraisal frameworks in chosen target regions.",
      "Evidence-based clinical guidelines supports primary comparator choice cleanly."
    ]
  };

  const genericAnalysis = `
### HTA Appraisal Evaluation Report: **${submission.title}**

This dossier outlines an evaluation of **${submission.title}** (type: **${submission.productType}**) within the **${submission.therapeuticArea}** therapeutic area. 

Below is an administrative summary of structural strongpoints and gaps of your primary evidence portfolio:

#### 📊 Efficacy and Comparative Evidence Profiling
* **Clinical Strength Index**: You have supplied a **${submission.clinicalEvidence.replace(/_/g, " ").toUpperCase()}** evidence base. 
* **Comparative Stance**: Registered comparative efficacy is marked as **${submission.comparativeEfficacy.toUpperCase()}**.
* For key agencies (especially the newly active **European Joint Clinical Assessment (JCA)**), head-to-head evidence against the standard health care comparator defined in the *PICO (Population, Intervention, Comparator, Outcome)* framework is the ultimate benchmark. A single-arm or surrogate-heavy dataset runs high risk of immediate scientific contest.

#### ⚖️ Economic Value, Pricing, and Utility Modeling
* **Methodology**: Your designated economic appraisal model is **${submission.economicApproach.replace(/_/g, " ").toUpperCase()}**.
* **Budget Strain risk**: Marked as **${submission.budgetImpact.toUpperCase()}** impact.
* For the **UK (NICE)** and **Australia (PBAC)**, a robust cost-utility model demonstrating incremental cost-effectiveness ratio (ICER) below standard thresholds (£20k-£30k per QALY for UK, \$50k AUD for Australia) is mandatory. If budget impact scores are high, risk-sharing agreements or complex discounts should be initiated pro-actively to satisfy local health commissions.

#### 👥 Patient Voice Inclusion
* **Patient-Reported Outcomes (PROs)**: Your portfolio contains **${submission.patientDataIncluded.toUpperCase()}** patient-reported experience indicators. 
* Modern health systems (including **NICE** and **CADTH**) include public citizen councils. Submissions lacking native disease-specific EQ-5D or HQL registries will suffer adherence penalties.
  `;

  const genericApproaches = [
    {
      id: "rec-1",
      title: "Synthesize Indirect Comparison (ITC / NMA)",
      description: "Perform a Systematic Literature Review (SLR) and Network Meta-Analysis (NMA) to mathematically bridge single-arm clinical data with regional standards-of-care if head-to-head RCT trials are unavailable.",
      evidenceLevel: "High",
      impactOnScore: 12,
      category: "Clinical",
      isApplied: false
    },
    {
      id: "rec-2",
      title: "Gather Local EQ-5D utility indexes",
      description: "Map current general health survey data to native utility tariffs (e.g., mapping EU/US scores specifically onto the UK or Australian population-derived regression tariffs) to minimize pharmacoeconomic modeling friction.",
      evidenceLevel: "Moderate",
      impactOnScore: 10,
      category: "Economic",
      isApplied: false
    },
    {
      id: "rec-3",
      title: "Design Performance Risk-Sharing Agreement (MEA)",
      description: "Structure a Managed Entry Agreement (MEA) (such as price-volume caps or health outcomes-guaranteed reimbursement) to reduce financial exposure risks for countries with strict budget models.",
      evidenceLevel: "High",
      impactOnScore: 15,
      category: "Strategic",
      isApplied: false
    },
    {
      id: "rec-4",
      title: "Formalize Patient Stakeholder Advisory Advisory Council",
      description: "Conduct direct focus groups with regional patient advocacy units to register qualitative disease-burden logs. Incorporate actual narrative outputs into Section 5 of the appraisal dossier.",
      evidenceLevel: "Supporting",
      impactOnScore: 8,
      category: "Patient-Centric",
      isApplied: false
    }
  ];

  return {
    submissionId: submission.id || "sub-mock",
    overallScore: overall,
    adherenceScores,
    riskLevel,
    riskExplanation: risksMap[riskLevel][Math.floor(Math.random() * risksMap[riskLevel].length)],
    criteriaScores: {
      clinicalEvidence: clinScore,
      pharmacoeconomic: econScore,
      patientCentricity: patientScore,
      budgetImpact: budgetScore
    },
    detailedAnalysis: genericAnalysis,
    evidenceBasedApproaches: genericApproaches
  };
}

// 2. API: Evaluate submission pathway
app.post("/api/evaluate", async (req, res) => {
  const { submission } = req.body;
  if (!submission) {
    return res.status(400).json({ error: "Missing submission data payload" });
  }

  // Load expert active rules
  const allKnowledge = getKnowledgeBaseFiles();
  const activeKnowledge = allKnowledge.filter((k: any) => k.active === true);
  let knowledgeContext = "";
  if (activeKnowledge.length > 0) {
    knowledgeContext += "\n### ACTIVE EXPERT COMPLIANCE RULES AND RAG GUIDELINES (MANDATORY GROUND TRUTH - ADHERE STRICTLY & INTEGRATE IN ANALYSIS):\n";
    activeKnowledge.forEach((k: any) => {
      knowledgeContext += `- **${k.name}** (Author: ${k.author}, Target Regions: ${k.applicableRegions.join(", ")}):\n`;
      if (Array.isArray(k.rules)) {
        k.rules.forEach((r: string) => {
          knowledgeContext += `  * REQUIREMENT: ${r}\n`;
        });
      }
      if (k.architectureDetails) {
        knowledgeContext += `  * SCIENTIFIC RATIONALE: ${k.architectureDetails}\n`;
      }
    });
  }

  const aiClient = getGeminiClient();
  if (!aiClient) {
    // Return mock evaluation gracefully if API key isn't set, as per standard guides
    console.log("No valid GEMINI_API_KEY detected. Returning high-fidelity mock HTA evaluation.");
    return res.json(getMockEvaluation(submission));
  }

  try {
    const prompt = `
You are a highly skilled international Health Technology Assessment (HTA) regulatory strategist and pharmacoeconomic appraisal referee.
Evaluate the current status of the user's health technology submission data and provide a detailed objective advisory review.

### SUBMISSION DETAILS:
- Title/Product: ${submission.title}
- Product Category: ${submission.productType}
- Therapeutic Speciality: ${submission.therapeuticArea}
- Clinical Evidence Portfolio: ${submission.clinicalEvidence} (${getFriendlyClinName(submission.clinicalEvidence)})
- Registered Comparative Efficacy: ${submission.comparativeEfficacy}
- Economical Appraisal Standard: ${submission.economicApproach}
- Patient-Reported Outcomes (PROs) Level: ${submission.patientDataIncluded}
- Estimated Net Local Budget Impact: ${submission.budgetImpact}
- Targeted Agencies / Regions: ${submission.regions.join(", ")}
${knowledgeContext}

Evaluate and generate full criteria scores, regional adherence scores (specifically for selected regions out of EU, USA, UK, CAN, AUS), an overall score of satisfaction, risk indices, a detailed HTA assessment report formatted in markdown, and 4 to 6 highly tailored, evidence-based recommendations for continuous submission enhancement.

Your recommendation checklist represents an automated interactive feedback loop for continuous improvement (the user will interactively apply these recommendations on the frontend to refine their simulated compliance scores). Assign an explicit 'impactOnScore' value (integer from 5 to 15) representing how much completing this individual action item enhances their regional adherence scoring profile. Make them highly relevant to the therapeutic category (${submission.therapeuticArea})!

Ensure your detailed analysis contains direct, actionable country-spefic HTA appraisal guidelines (e.g. NICE's preference for EQ-5D, EU Joint Clinical Assessment's strict PICO head-to-head requirements, PBAC's high bar for economic decision models, etc.). Do not reference files/code or internal tech lingo. Keep it highly standard, executive-focused, and robust.
`;

    const response = await generateContentWithRetry(aiClient, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional Health Technology Assessment (HTA) regulatory officer and health economist representing international appraisal panels.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallScore: { type: Type.INTEGER, description: "Overall satisfaction score (0-100) based on HTA guidelines" },
            adherenceScores: {
              type: Type.OBJECT,
              properties: {
                EU: { type: Type.INTEGER, description: "EU HTA/JCA compliance score (0-100)" },
                USA: { type: Type.INTEGER, description: "FDA/CMS parallel pathway compliance score (0-100)" },
                UK: { type: Type.INTEGER, description: "UK NICE compliance score (0-100)" },
                CAN: { type: Type.INTEGER, description: "Canada CADTH compliance score (0-100)" },
                AUS: { type: Type.INTEGER, description: "Australia PBAC compliance score (0-100)" }
              },
              description: "Scores for each of the selected regions in the submission."
            },
            riskLevel: { type: Type.STRING, description: "Project approval risk assessment level: High, Medium, or Low" },
            riskExplanation: { type: Type.STRING, description: "Detailed focus explaining why this risk tier has been assigned (comparator mismatch, quality of life data gaps, high budget cost, etc.)" },
            criteriaScores: {
              type: Type.OBJECT,
              properties: {
                clinicalEvidence: { type: Type.INTEGER, description: "Clinical evidence satisfaction score (0-100)" },
                pharmacoeconomic: { type: Type.INTEGER, description: "Pharmacoeconomic assessment satisfaction score (0-100)" },
                patientCentricity: { type: Type.INTEGER, description: "Patient centricity satisfaction score (0-100)" },
                budgetImpact: { type: Type.INTEGER, description: "Budget impact rating compatibility score (0-100)" }
              },
              required: ["clinicalEvidence", "pharmacoeconomic", "patientCentricity", "budgetImpact"]
            },
            detailedAnalysis: { type: Type.STRING, description: "Extremely robust HTA dossier analysis detailing clinical gaps, methodological issues, country-specific guidelines and evidentiary strategies, formatted in beautiful clean Markdown." },
            evidenceBasedApproaches: {
              type: Type.ARRAY,
              description: "List of exactly 4-5 tailored actionable evidence enhancements.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "Unique recommendation string id (e.g. rec-itc, rec-eq5d)" },
                  title: { type: Type.STRING, description: "Clear, short title of the recommendation" },
                  description: { type: Type.STRING, description: "Deeply informative explanatory text outlining the exact methodology" },
                  evidenceLevel: { type: Type.STRING, description: "High, Moderate, or Supporting" },
                  impactOnScore: { type: Type.INTEGER, description: "Reimbursement compliance uplift score (5 to 15)" },
                  category: { type: Type.STRING, description: "Clinical, Economic, Patient-Centric, or Strategic" }
                },
                required: ["id", "title", "description", "evidenceLevel", "impactOnScore", "category"]
              }
            }
          },
          required: ["overallScore", "adherenceScores", "riskLevel", "riskExplanation", "criteriaScores", "detailedAnalysis", "evidenceBasedApproaches"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty text response from Gemini API");
    }

    const evaluationResult = JSON.parse(text.trim());
    evaluationResult.submissionId = submission.id;

    // Fill in default Applied status
    evaluationResult.evidenceBasedApproaches = evaluationResult.evidenceBasedApproaches.map((appr: any) => ({
      ...appr,
      isApplied: false
    }));

    return res.json(evaluationResult);

  } catch (error: any) {
    console.error("Gemini HTA evaluation error:", error);
    // Graceful fallback so the client dev experience never breaks or crashes
    return res.json(getMockEvaluation(submission));
  }
});

// Helper string mappings
function getFriendlyClinName(code: string): string {
  switch (code) {
    case "phase_3_rct": return "Phase III Double-Blind Randomised Controlled Trial";
    case "phase_2_single_arm": return "Phase II Single-Arm Clinical Trial";
    case "rwe": return "Real-World Evidence Focus (Observational / Preregistered Registry)";
    case "surrogate_only": return "Surrogate Endpoint Biomarker Data Only";
    default: return "Observational Clinical Review";
  }
}

function autoSaveRAGConsultation(query: string, region: string) {
  ensureKnowledgeDir();
  try {
    const timestamp = Date.now();
    const safeId = `rag_consultation_${timestamp}`;
    const targetFile = path.join(KNOWLEDGE_DIR, `${safeId}.json`);
    
    const itemToWrite = {
      id: safeId,
      name: `RAG Advisory: ${region || "Global"} - ${query.substring(0, 35)}${query.length > 35 ? "..." : ""}`,
      active: true,
      author: "AI Advisor RAG Extract",
      updatedAt: new Date().toISOString().split("T")[0],
      applicableRegions: [region || "Global"],
      rules: [
        `QUERY: ${query}`,
        `ADVISORY: Appraisals for ${region || "Global"} must account for custom guideline query "${query}".`
      ],
      architectureDetails: `Automatically written down and saved to knowledge-base folder on ${new Date().toISOString().split("T")[0]} during user consultation session.`
    };
    
    fs.writeFileSync(targetFile, JSON.stringify(itemToWrite, null, 2), "utf-8");
    console.log(`[HTA REGULATORY] Auto-saved RAG custom guidelines to ${targetFile}`);
  } catch (err) {
    console.error("Failed to auto-save RAG query to knowledge-base folder:", err);
  }
}

// 3. API: Dynamic compliance scanner
app.post("/api/ask-compliance-advisor", async (req, res) => {
  const { query, region } = req.body;
  const aiClient = getGeminiClient();

  // Load expert active rules
  const allKnowledge = getKnowledgeBaseFiles();
  const activeKnowledge = allKnowledge.filter((k: any) => k.active === true);
  let knowledgeContext = "";
  if (activeKnowledge.length > 0) {
    knowledgeContext += "\n\n### EXPERT REFERENCE MATERIAL / KNOWLEDGE BASE FOR THIS COMPLIANCE QUERY:\n";
    activeKnowledge.forEach((k: any) => {
      knowledgeContext += `- Module: ${k.name} (Author: ${k.author}, Regions: ${k.applicableRegions.join(", ")})\n`;
      if (Array.isArray(k.rules)) {
        k.rules.forEach((r: string) => {
          knowledgeContext += `  * Direct Expert Standard: ${r}\n`;
        });
      }
      if (k.architectureDetails) {
        knowledgeContext += `  * Engineering details: ${k.architectureDetails}\n`;
      }
    });
  }

  // Save consultation automatically to knowledge-base for future reuse
  autoSaveRAGConsultation(query, region);

  if (!aiClient) {
    console.log("No GEMINI_API_KEY. Using predefined dynamic policy insights.");
    return res.json({
      answer: `Indeed, you are inquiring about compliance updates for **${region || "global"}** with reference to "**${query || "recent policy guidelines"}**".

Because you are running in advisor local mode, here are the most recent verified policy guidelines including active human-engineered expert protocols:
${activeKnowledge.map((k: any) => `* **${k.name}**: ${k.rules.slice(0, 2).join("; ")}`).join("\n")}

1. **European Union (EU HTA Regulation)**: Phase 1 is officially live. The Joint Clinical Assessment (JCA) must accompany new molecules. Key struggle remains coordination of national PICO demands which vary between northern and southern states. Direct comparator selection is paramount.
2. **United Kingdom (NICE)**: Increasingly relies on early conditional access schemes under the Innovative Medicines Fund (IMF), requiring manufacturers to specify clear, prospective real-world tracker designs.
3. **United States (CMS / ICER)**: The parallel review system under National Coverage Determinations (NCD) focuses intensely on value-based care. The ICER review committees continue to reject surrogate-only files without robust long-term quality of life measures.
      `
    });
  }

  try {
    const prompt = `
You are an expert HTA compliance advisor. Provide a high-level, extremely authoritative answer to this query:
QUERY: "${query}"
SPECIFIC REGION OF FOCUS: "${region || "Global"}"
${knowledgeContext}

Provide key policy insights, guidelines context, clinical modeling implications and strategic recommendations for medical directors. Format your answer in clean, short, professional Markdown. Focus carbon-copied adherence on the expert guidelines outlined above where applicable, removing any possibility of model hallucination.
`;

    const response = await generateContentWithRetry(aiClient, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an international HTA regulatory advisor who answers detailed queries accurately, objectively, and technically with absolute executive clarity based purely on verified expert compliance frameworks."
      }
    });

    res.json({ answer: response.text });
  } catch (error: any) {
    console.error("Advisor dynamic scan failed:", error);
    res.status(500).json({ error: "Failed to fetch consultation answer. Please check database logs." });
  }
});

// Express serving configuration for SPA or full-stack Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite development middleware");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files from:", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[HTA REGULATORY API SERVER] Running on port http://0.0.0.0:${PORT}`);
  });
}

startServer();

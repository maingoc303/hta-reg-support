/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HtaAgency, DocumentItem, PolicyAlert, Submission } from "../types";

export const HTA_AGENCIES: HtaAgency[] = [
  {
    id: "EU",
    name: "Joint Clinical Assessment (JCA)",
    fullName: "EU HTA Coordination Group / European Commission",
    jurisdiction: "European Union (27 Member States)",
    focus: "Clinical comparison, Relative Effectiveness, Safety, Quality of Clinical Evidence (no cost data)",
    costEfficacyThreshold: "N/A (Strictly outlaws economic evaluation or pricing criteria)",
    preferredUtilityMethod: "Relative Benefit/Risk Ratio, PICO target comparative frames",
    links: ["https://health.ec.europa.eu", "https://eur-lex.europa.eu"],
  },
  {
    id: "UK",
    name: "NICE",
    fullName: "National Institute for Health and Care Excellence",
    jurisdiction: "United Kingdom (England & Wales)",
    focus: "Cost-minimisation, Cost-utility, Budget Impact, clinical efficacy, citizen social values",
    costEfficacyThreshold: "£20,000 - £30,000 per Quality-Adjusted Life Year (QALY) incremental ceiling",
    preferredUtilityMethod: "EQ-5D-5L health utility questionnaires, direct patient registries",
    links: ["https://www.nice.org.uk", "https://scie.org.uk"],
  },
  {
    id: "USA",
    name: "FDA/CMS Pathways",
    fullName: "Food and Drug Administration / Centers for Medicare & Medicaid Services",
    jurisdiction: "United States (Federal level / Medicare / private insurance)",
    focus: "Safety/Efficacy (FDA), Reasonable and Necessary (CMS), ICER value-based benchmarks",
    costEfficacyThreshold: "$100,000 - $150,000 per QALY (ICER evaluation reference bounds)",
    preferredUtilityMethod: "National Coverage Determinations (NCD), Coverage with Evidence Development (CED)",
    links: ["https://www.cms.gov", "https://www.fda.gov", "https://icer.org"],
  },
  {
    id: "CAN",
    name: "CADTH",
    fullName: "Canada's Drug and Health Technology Agency",
    jurisdiction: "Canada (excluding Quebec - INESSS)",
    focus: "Clinical review, cost-effectiveness modelling, provincial budget impact advisory",
    costEfficacyThreshold: "$50,000 CAD per QALY (informal decision-making band)",
    preferredUtilityMethod: "Markov state-transition models, partitioned-survival economic architectures",
    links: ["https://www.cadth.ca", "https://canada.ca"],
  },
  {
    id: "AUS",
    name: "PBAC",
    fullName: "Pharmaceutical Benefits Advisory Committee",
    jurisdiction: "Australia (Pharmaceutical Benefits Scheme)",
    focus: "Comparative cost-effectiveness, cost-minimisation models, native patient safety parameters",
    costEfficacyThreshold: "$50,000 AUD per QALY (highly pharmacoeconomic intensive review)",
    preferredUtilityMethod: "Cost-utility analyses derived specifically with Australian consumer tariffs",
    links: ["https://www.pbs.gov.au", "https://health.gov.au"],
  }
];

export const MANDATORY_DOCUMENTS: DocumentItem[] = [
  {
    id: "doc-1",
    name: "Systematic Literature Review (SLR) Protocol",
    category: "Clinical Evidence",
    requiredFor: ["EU", "UK", "USA", "CAN", "AUS"],
    uploaded: true,
    fileName: "Oncology_SLR_Draft_v2.pdf",
    fileSize: "4.8 MB",
    lastModified: "2026-05-10",
    reviewStatus: "Verified"
  },
  {
    id: "doc-2",
    name: "Network Meta-Analysis (NMA) Study File & Code",
    category: "Clinical Evidence",
    requiredFor: ["EU", "UK", "CAN", "AUS"],
    uploaded: false,
    fileName: null,
    fileSize: null,
    lastModified: null,
    reviewStatus: "Missing"
  },
  {
    id: "doc-3",
    name: "Cost-Utility Markov Decision Tree Model (.xlsm)",
    category: "Economic Assessment",
    requiredFor: ["UK", "CAN", "AUS"],
    uploaded: true,
    fileName: "Markov_Cost_Utility_v1.4.xlsm",
    fileSize: "12.3 MB",
    lastModified: "2026-06-02",
    reviewStatus: "Pending Review"
  },
  {
    id: "doc-4",
    name: "EQ-5D-5L Patient Quality of Life Questionnaire Dataset",
    category: "Patient Experience",
    requiredFor: ["UK", "CAN", "AUS", "EU"],
    uploaded: false,
    fileName: null,
    fileSize: null,
    lastModified: null,
    reviewStatus: "Missing"
  },
  {
    id: "doc-5",
    name: "Budget Impact Model (BIM) Sheet",
    category: "Economic Assessment",
    requiredFor: ["USA", "UK", "CAN", "AUS"],
    uploaded: true,
    fileName: "Budget_Impact_Model_5yr_Forecast.xlsx",
    fileSize: "3.1 MB",
    lastModified: "2026-05-28",
    reviewStatus: "Verified"
  },
  {
    id: "doc-6",
    name: "Direct Comparator relative safety dossier",
    category: "Clinical Evidence",
    requiredFor: ["EU", "CAN", "AUS"],
    uploaded: true,
    fileName: "Comparator_Safety_Profile_JCA.pdf",
    fileSize: "1.2 MB",
    lastModified: "2026-06-12",
    reviewStatus: "Needs Revision"
  },
  {
    id: "doc-7",
    name: "Patient Advisory Group Advocacy Endorsement Statement",
    category: "Patient Experience",
    requiredFor: ["UK", "CAN", "EU"],
    uploaded: false,
    fileName: null,
    fileSize: null,
    lastModified: null,
    reviewStatus: "Missing"
  }
];

export const INITIAL_SUBMISSIONS: Submission[] = [
  {
    id: "sub-101",
    title: "NexGene-X (Oncolytic ATMP for TNBC)",
    productType: "Therapeutic",
    therapeuticArea: "Oncology (Triple-Negative Breast Cancer)",
    clinicalEvidence: "phase_3_rct",
    comparativeEfficacy: "superior",
    economicApproach: "cost_utility",
    patientDataIncluded: "robust",
    budgetImpact: "high",
    regions: ["EU", "UK", "CAN"],
    status: "Draft",
    updatedAt: "2026-06-20",
  },
  {
    id: "sub-102",
    title: "CardioScan-AI Ultra Diagnostic Probe",
    productType: "Diagnostic",
    therapeuticArea: "Cardiology (Coronary Artery Plaque AI Imaging)",
    clinicalEvidence: "rwe",
    comparativeEfficacy: "non_inferior",
    economicApproach: "cost_effectiveness",
    patientDataIncluded: "partial",
    budgetImpact: "low",
    regions: ["USA", "EU"],
    status: "Draft",
    updatedAt: "2026-06-18",
  },
  {
    id: "sub-103",
    title: "OrphaSolve-Rare (Gene Therapy for SMA Type III)",
    productType: "Therapeutic",
    therapeuticArea: "Orphan Disease (Spinal Muscular Atrophy)",
    clinicalEvidence: "phase_2_single_arm",
    comparativeEfficacy: "superior",
    economicApproach: "cost_utility",
    patientDataIncluded: "none",
    budgetImpact: "high",
    regions: ["EU", "UK", "AUS"],
    status: "Draft",
    updatedAt: "2026-06-15",
  }
];

export const PRE_CONFIGURED_ALERTS: PolicyAlert[] = [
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

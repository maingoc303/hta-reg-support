/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RegionId = "EU" | "USA" | "UK" | "CAN" | "AUS";

export interface HtaAgency {
  id: RegionId;
  name: string;
  fullName: string;
  jurisdiction: string;
  focus: string;
  costEfficacyThreshold: string;
  preferredUtilityMethod: string;
  links: string[];
}

export type ProductType = "Therapeutic" | "Medical Device" | "Diagnostic" | "Digital Health";

export interface Submission {
  id: string;
  title: string;
  productType: ProductType;
  therapeuticArea: string;
  clinicalEvidence: "phase_3_rct" | "phase_2_single_arm" | "rwe" | "surrogate_only" | "observational";
  comparativeEfficacy: "superior" | "non_inferior" | "unproven";
  economicApproach: "cost_utility" | "cost_effectiveness" | "cost_minimisation" | "budget_impact_only";
  patientDataIncluded: "robust" | "partial" | "none";
  budgetImpact: "high" | "medium" | "low";
  regions: RegionId[];
  status: "Draft" | "Ready for Eval" | "Under Evaluation" | "Ready for Submission" | "Submitted";
  updatedAt: string;
}

export interface CriteriaScores {
  clinicalEvidence: number;      // 0 - 100
  pharmacoeconomic: number;      // 0 - 100
  patientCentricity: number;     // 0 - 100
  budgetImpact: number;          // 0 - 100
}

export interface ActionableRecommendation {
  id: string;
  title: string;
  description: string;
  evidenceLevel: "High" | "Moderate" | "Supporting";
  impactOnScore: number; // e.g. +10, +15 to adherence
  category: "Clinical" | "Economic" | "Patient-Centric" | "Strategic";
  isApplied: boolean; // Continuous improvement feedback loop state
}

export interface EvaluationResult {
  submissionId: string;
  overallScore: number;
  adherenceScores: { [key in RegionId]?: number };
  riskLevel: "High" | "Medium" | "Low";
  riskExplanation: string;
  criteriaScores: CriteriaScores;
  detailedAnalysis: string; // Markdown summary
  evidenceBasedApproaches: ActionableRecommendation[];
}

export interface DocumentItem {
  id: string;
  name: string;
  category: "Clinical Evidence" | "Economic Assessment" | "Patient Experience" | "Country Dossier" | "Other";
  requiredFor: RegionId[];
  uploaded: boolean;
  fileName: string | null;
  fileSize: string | null;
  lastModified: string | null;
  reviewStatus: "Missing" | "Pending Review" | "Verified" | "Needs Revision";
}

export interface PolicyAlert {
  id: string;
  title: string;
  agency: RegionId;
  date: string;
  severity: "critical" | "warning" | "informational";
  summary: string;
  impactOnSubmission: string;
  sourceUrl?: string;
}

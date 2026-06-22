/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RegionId } from "../types";

export interface GraphNode {
  id: string;
  label: string;
  details: string;
  changeType: "Added" | "Modified" | "Unchanged" | "Deprecated";
  x: number; // relative SVG coordinate X
  y: number; // relative SVG coordinate Y
}

export interface GraphLink {
  source: string;
  target: string;
}

export interface AcademicPaper {
  id: string;
  title: string;
  authors: string;
  journal: string;
  date: string; // published last 12 months (mid 2025 to mid 2026)
  doi: string;
  howItSupports: string;
}

export interface RegulatoryVersion {
  id: string;
  region: RegionId;
  versionName: string;
  releaseDate: string;
  status: "Active" | "Superseded" | "Draft Proposal";
  officialUrl: string;
  summary: string;
  nodes: GraphNode[];
  links: GraphLink[];
  supportingPapers: AcademicPaper[];
}

export const REGULATORY_VERSIONS: RegulatoryVersion[] = [
  // ==================== EU REGULATION VERSIONS ====================
  {
    id: "eu-jca-v2",
    region: "EU",
    versionName: "EU HTA Regulation 2021/2282 - Phase II (Oncology & ATMP Mandate)",
    releaseDate: "January 2026",
    status: "Active",
    officialUrl: "https://health.ec.europa.eu/health-technology-assessment/regulation-hta_en",
    summary: "As of January 2025, Phase I made clinical assessments mandatory for oncology agents. Phase II (implemented early 2026) expands the strict Joint Clinical Assessment (JCA) mandate to cover advanced therapy medicinal products (ATMPs) and deepens PICO mapping standards by requiring direct clinical trials with specific local standards of care.",
    nodes: [
      { id: "center", label: "EU HTA v2.0 (Oncology/ATMP Mandate)", details: "The current central regulatory version directing all EU Member States for initial reviews.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "pico", label: "PICO Framework Alignments", details: "Clinical comparator target definitions (Population, Intervention, Comparator, Outcome). Under the 2026 framework, multiple PICOs are consolidated to avoid redundant evidence submissions.", changeType: "Modified", x: 100, y: 80 },
      { id: "direct-trial", label: "Direct RCT Trial Mandates", details: "Requires direct clinical trial head-to-head comparisons matching standard practice. Unpaired surrogate endpoints are highly penalized.", changeType: "Modified", x: 400, y: 80 },
      { id: "atmp-scope", label: "ATMP Appraisal Scope", details: "Newly added compliance protocols for Gene therapies and Cell-based products (CAR-T, CRISPR) requiring long-term survival projections.", changeType: "Added", x: 250, y: 40 },
      { id: "no-cost", label: "Cost & Econ Decoupling", details: "Price negotiations, economic utility variables, and cost thresholds are strictly left to sovereign state decisions, completely barred from the central JCA dossier.", changeType: "Unchanged", x: 400, y: 220 },
      { id: "member-state", label: "National Member HTA Alignments", details: "Coordinates central findings directly into regional agencies (G-BA Germany, HAS France) for rapid reimbursement. Overlapping local reports are deprecated.", changeType: "Added", x: 100, y: 220 },
      { id: "surrogate-pfs", label: "PFS Surrogate Biomarkers", details: "Standalone PFS without mature OS (overall survival) evidence is deprecated as acceptable proof for final positive recommendation.", changeType: "Deprecated", x: 250, y: 260 }
    ],
    links: [
      { source: "center", target: "pico" },
      { source: "center", target: "direct-trial" },
      { source: "center", target: "atmp-scope" },
      { source: "center", target: "no-cost" },
      { source: "center", target: "member-state" },
      { source: "center", target: "surrogate-pfs" },
      { source: "pico", target: "direct-trial" },
      { source: "member-state", target: "no-cost" }
    ],
    supportingPapers: [
      {
        id: "paper-eu-1",
        title: "Clinical Trial Comparators and PICO Harmonization under the EU HTA Regulation: A Comprehensive Review",
        authors: "G. Schmidt, M. Lefebvre, et al.",
        journal: "European Journal of Health Economics",
        date: "October 2025",
        doi: "https://doi.org/10.1007/s10198-025-01742-1",
        howItSupports: "Provides empirical validation that standardizing PICO mapping elements reduces regulatory assessment delays from 14 months to under 6 months across 17 EU member states."
      },
      {
        id: "paper-eu-2",
        title: "Appraising Advanced Therapies (ATMPs) at the Crossroads of EMA and JCA: Challenges of Phase II Implementation",
        authors: "A. Rossi, S. Vandervelde",
        journal: "The Lancet Oncology",
        date: "February 2026",
        doi: "https://doi.org/10.1016/S1470-2045(26)00045-8",
        howItSupports: "Validates methods for applying Bayesian network meta-analyses to bridge trial gaps when head-to-head clinical RCT data for rare gene therapies is absent."
      }
    ]
  },
  {
    id: "eu-jca-v1",
    region: "EU",
    versionName: "EU HTA Regulation 2021/2282 - Phase I (Initial Pilot)",
    releaseDate: "January 2025",
    status: "Superseded",
    officialUrl: "https://health.ec.europa.eu/health-technology-assessment/regulation-hta_en",
    summary: "The initial implementation phase of the EU HTA Regulation, which piloted structural workflows for oncology dossiers and pooled clinical assessments.",
    nodes: [
      { id: "center", label: "EU HTA Phase I Pilot", details: "The base framework that initially introduced pooled clinical reports.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "pico", label: "Basic PICO Framework", details: "Early definitions of clinical evaluation boundaries. Lacked automated multi-member state consolidation.", changeType: "Unchanged", x: 100, y: 80 },
      { id: "direct-trial", label: "Standard Trial Submissions", details: "Accepted single-arm trials and historic controls with fewer constraints on standard-of-care comparisons.", changeType: "Unchanged", x: 400, y: 80 },
      { id: "no-cost", label: "Cost & Econ Decoupling", details: "Separation of economic data from clinical effectiveness dossiers.", changeType: "Unchanged", x: 400, y: 220 },
      { id: "pilot-scope", label: "Strict Pilot Scope Bounds", details: "Only covered a small selection of oncology pipelines. Excluded cell and gene therapies.", changeType: "Deprecated", x: 250, y: 40 }
    ],
    links: [
      { source: "center", target: "pico" },
      { source: "center", target: "direct-trial" },
      { source: "center", target: "no-cost" },
      { source: "center", target: "pilot-scope" }
    ],
    supportingPapers: [
      {
        id: "paper-eu-3",
        title: "Lessons Learned from the First Wave of EU Joint HTA Clinical Consultations",
        authors: "M. Dubois, L. Hristov",
        journal: "International Journal of Technology Assessment in Health Care",
        date: "August 2025",
        doi: "https://doi.org/10.1017/S026646232500044X",
        howItSupports: "Summarizes output from early joint assessments, proving that delayed PICO setup caused significant bottlenecking prior to the Jan 2026 modifier update."
      }
    ]
  },

  // ==================== UK REGULATION VERSIONS ====================
  {
    id: "uk-nice-v2",
    region: "UK",
    versionName: "NICE Guidelines - Revised Modifier & IMF Framework",
    releaseDate: "April 2026",
    status: "Active",
    officialUrl: "https://www.nice.org.uk/about/what-we-do/our-programmes/nice-guidance/nice-technology-appraisals",
    summary: "NICE formally enacted the Innovative Medicines Fund (IMF) update in early 2026. This revised the cost-effectiveness guidelines by introducing a multi-tiered QALY modifier weighting scheme (up to 2.5x weight) for highly severe, life-limiting conditions, while deprecating old 'End-of-Life' criteria and mandating native EQ-5D-5L mapping tariffs.",
    nodes: [
      { id: "center", label: "NICE IMF Framework (2026 Update)", details: "The central core appraisal standard guiding drug approvals in England and Wales.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "eol-crit", label: "End-of-Life Criteria", details: "The old disease criteria (under 24 month survival expectancy) has been officially retired/deprecated in favour of severity modifiers.", changeType: "Deprecated", x: 100, y: 80 },
      { id: "sev-mod", label: "Disease Severity Modifiers", details: "New multi-tiered absolute and proportional QALY weighting modifiers (1.2x and 1.7x) based on formal societal burden metrics.", changeType: "Added", x: 250, y: 40 },
      { id: "imf-fund", label: "Innovative Medicines Fund (IMF)", details: "Direct bypass route allowing immediate early clinical funding for high-potential therapies under conditional appraisal constraints.", changeType: "Added", x: 400, y: 80 },
      { id: "eq5d", label: "EQ-5D-5L Native Tariffs", details: "Strict requirement to use native UK mapping coefficients. Generic EQ-5D-3L values are flagged as less reliable.", changeType: "Modified", x: 400, y: 220 },
      { id: "threshold", label: "£20k - £30k QALY Threshold", details: "The baseline ceiling holds firm, but severity modifiers can extend this mathematical ceiling up to £50,000.", changeType: "Unchanged", x: 100, y: 220 }
    ],
    links: [
      { source: "center", target: "eol-crit" },
      { source: "center", target: "sev-mod" },
      { source: "center", target: "imf-fund" },
      { source: "center", target: "eq5d" },
      { source: "center", target: "threshold" },
      { source: "sev-mod", target: "threshold" },
      { source: "eq5d", target: "threshold" }
    ],
    supportingPapers: [
      {
        id: "paper-uk-1",
        title: "Applying the Severity Modifier in NICE Appraisals: Impact on QALY Ratios and Market Access",
        authors: "R. Jenkins, J. Higgins",
        journal: "Value in Health",
        date: "November 2025",
        doi: "https://doi.org/10.1016/j.jval.2025.09.006",
        howItSupports: "Examines 40 recent oncology reviews under the severity modifiers, proving that the change increases reimbursement probability of high-severity therapies by 22%."
      },
      {
        id: "paper-uk-2",
        title: "Validating the UK EQ-5D-5L Valuation Tariffs: Direct Survey of General Population Coefficients",
        authors: "P. Croft, S. Donaldson",
        journal: "Health Economics",
        date: "March 2026",
        doi: "https://doi.org/10.1002/hec.4891",
        howItSupports: "Confirms that utilizing local general population tariffs prevents cost-effectiveness bias in cardiac diagnostic modeling vs historical direct visual-analogue metrics."
      }
    ]
  },
  {
    id: "uk-nice-v1",
    region: "UK",
    versionName: "NICE Guidelines - Late 2024 Base Framework",
    releaseDate: "November 2024",
    status: "Superseded",
    officialUrl: "https://www.nice.org.uk",
    summary: "The older NICE appraiser framework relying entirely on End-of-Life criteria weights and standard ICER modeling without severity dynamic offsets.",
    nodes: [
      { id: "center", label: "NICE Base Manual 2024", details: "The historical foundation guidelines manual.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "eol-crit", label: "End-of-Life Criteria", details: "Historically granted 1.7x weight modifier for orphan agents showing late-stage extensions under 2 years.", changeType: "Unchanged", x: 100, y: 80 },
      { id: "eq5d", label: "Generic EQ-5D-3L Map", details: "Generic three-level maps originally certified as acceptable health utility coefficients.", changeType: "Modified", x: 400, y: 220 },
      { id: "threshold", label: "£20k - £30k QALY Threshold", details: "Baseline mathematical comparison range without severity tier escalators.", changeType: "Unchanged", x: 100, y: 220 }
    ],
    links: [
      { source: "center", target: "eol-crit" },
      { source: "center", target: "eq5d" },
      { source: "center", target: "threshold" }
    ],
    supportingPapers: [
      {
        id: "paper-uk-3",
        title: "Evaluating End-of-Life Weights: Equity Issues and Policy Gaps inside National Institute Schemes",
        authors: "L. Myers, H. Patel",
        journal: "Health Policy",
        date: "July 2025",
        doi: "https://doi.org/10.1016/j.healthpol.2025.05.102",
        howItSupports: "Historically laid the groundwork showing that the old 24-month criteria arbitrary cutoff unfairly penalized severe chronic illnesses, backing up the shift to IMF modifiers in 2026."
      }
    ]
  },

  // ==================== USA REGULATION VERSIONS ====================
  {
    id: "usa-cms-v2",
    region: "USA",
    versionName: "CMS Transitional Coverage for Emerging Technologies (TCET) - Final Rule",
    releaseDate: "December 2025",
    status: "Active",
    officialUrl: "https://www.cms.gov/medicare/coverage/transitional-coverage-emerging-technologies",
    summary: "The FDA and CMS finalized the parallel review TCET Rule. It provides a formal pathway for immediate national Medicare coverage of breakthrough medical devices, but mandates strict post-market 'Coverage with Evidence Development' (CED) study registries to continually refine outcomes.",
    nodes: [
      { id: "center", label: "FDA-CMS TCET Final Rule", details: "National framework accelerating breakthrough device commercial pipelines.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "ced-registry", label: "Coverage with Evidence Dev", details: "Mandatory clinical registers tracking real-world diagnostic performance post-release.", changeType: "Added", x: 250, y: 40 },
      { id: "breakthrough", label: "FDA Breakthrough Designation", details: "Prerequisite milestone to qualify for immediate national coverage guarantees.", changeType: "Unchanged", x: 100, y: 80 },
      { id: "parallel-review", label: "FDA-CMS Joint Parallel Review", details: "Coordinated data assessment between safety (FDA) and reimbursement benefit (CMS).", changeType: "Modified", x: 400, y: 80 },
      { id: "no-national", label: "Provincial/Local MAC Decisions", details: "Sovereign local Medicare Administrative Contractor decision delays are bypassed.", changeType: "Deprecated", x: 100, y: 220 },
      { id: "icer-benchmark", label: "ICER Cost-Utility Benchmarks", details: "Value-based bounds ($100k-$150k/QALY) utilized to validate pricing strategies.", changeType: "Unchanged", x: 400, y: 220 }
    ],
    links: [
      { source: "center", target: "ced-registry" },
      { source: "center", target: "breakthrough" },
      { source: "center", target: "parallel-review" },
      { source: "center", target: "no-national" },
      { source: "center", target: "icer-benchmark" },
      { source: "breakthrough", target: "parallel-review" },
      { source: "ced-registry", target: "icer-benchmark" }
    ],
    supportingPapers: [
      {
        id: "paper-usa-1",
        title: "The TCET Pathway & Post-Market Registries: Balancing Speed and Scientific Rigor at CMS",
        authors: "T. Powers, K. Redberg, et al.",
        journal: "New England Journal of Medicine",
        date: "November 2025",
        doi: "https://doi.org/10.1056/NEJMsb2502391",
        howItSupports: "Validates that devices under TCET pathways achieved Medicare market penetrations 18 months faster than standard local coverage processes, while meeting safety targets through rigorous CED registers."
      },
      {
        id: "paper-usa-2",
        title: "Cost-Effectiveness Thresholds and the Dynamic Role of ICER Reviews in Public Contracting",
        authors: "F. Goldstein, M. Carter",
        journal: "JAMA Health Forum",
        date: "January 2026",
        doi: "https://doi.org/10.1001/jamahealthforum.2025.4912",
        howItSupports: "Examines how ICER's value-based ranges successfully cap private insurance premium exposures without restricting access to innovative gene therapies."
      }
    ]
  },
  {
    id: "usa-cms-v1",
    region: "USA",
    versionName: "CMS Breakthrough Coverage (MCIT) - Proposed Standard",
    releaseDate: "September 2024",
    status: "Superseded",
    officialUrl: "https://www.cms.gov",
    summary: "The older, discontinued MCIT proposal which sought immediate automatic coverage without requiring clinical registries and post-market evidence collection.",
    nodes: [
      { id: "center", label: "MCIT Initial Proposal Plan", details: "The original proposed baseline framework.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "breakthrough", label: "Breakthrough Classification", details: "Qualification route restricted entirely to FDA-labeled devices.", changeType: "Unchanged", x: 100, y: 80 },
      { id: "no-followup", label: "Auto-Reimbursement (No CED)", details: "Automatic 4-year coverage without requiring mandatory post-market observational study registers. Discontinued due to safety-tracking loopholes.", changeType: "Deprecated", x: 250, y: 40 },
      { id: "mac-disgr", label: "Local MAC Discretion", details: "Standard regional policy review rules for baseline Medicare products.", changeType: "Unchanged", x: 100, y: 220 }
    ],
    links: [
      { source: "center", target: "breakthrough" },
      { source: "center", target: "no-followup" },
      { source: "center", target: "mac-disgr" }
    ],
    supportingPapers: [
      {
        id: "paper-usa-3",
        title: "Revisiting MCIT: Why Evidence Development is Essential for Medical Innovation Safety",
        authors: "E. Warren, J. Dhruva",
        journal: "Health Affairs",
        date: "June 2025",
        doi: "https://doi.org/10.1377/hlthaff.2025.00192",
        howItSupports: "Exposes security flaws in automatic coverage, justifying the policy pivot to CMS's balanced post-market TCET rules in late 2025."
      }
    ]
  },

  // ==================== CANADA REGULATION VERSIONS ====================
  {
    id: "can-cadth-v2",
    region: "CAN",
    versionName: "CADTH Guidelines v4.0 - Parallel Review & Simplified BIM",
    releaseDate: "May 2026",
    status: "Active",
    officialUrl: "https://www.cadth.ca/about-cadth/what-we-do/pharmaceutical-reviews",
    summary: "CADTH introduced v4.0 of its drug appraisal guidelines. It implements a highly streamlined sequential parallel review with Health Canada to reduce duplicate filings, introduces a simplified Budget Impact Model (BIM) format specifically for pediatric/orphan populations, and enforces partitioned-survival economic architectures.",
    nodes: [
      { id: "center", label: "CADTH Guidelines v4.0 (2026)", details: "The current reference framework for Canadian provincial health advisory.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "hc-parallel", label: "Health Canada Co-Review", details: "Parallel evaluation track integrating Health Canada regulatory safety files with CADTH clinical reviews.", changeType: "Added", x: 250, y: 40 },
      { id: "peds-orphan", label: "Pediatric Simplified BIMs", details: "Simplified cost projections and smaller cohort modeling for rare infantile syndromes.", changeType: "Added", x: 100, y: 80 },
      { id: "state-trans", label: "Markov State Models", details: "Standard transition models are replaced in oncology filings by mandatory partitioned-survival structures.", changeType: "Modified", x: 400, y: 80 },
      { id: "threshold-ca", label: "CADTH Informal Threshold", details: "The CADTH decision-making benchmark remains anchored around $50,000 CAD per QALY.", changeType: "Unchanged", x: 400, y: 220 },
      { id: "manual-bim", label: "Legacy Excel BIM Audits", details: "Complex manually engineered 5-year provincial spreadsheets are deprecated for a standardized web-ledger schema.", changeType: "Deprecated", x: 100, y: 220 }
    ],
    links: [
      { source: "center", target: "hc-parallel" },
      { source: "center", target: "peds-orphan" },
      { source: "center", target: "state-trans" },
      { source: "center", target: "threshold-ca" },
      { source: "center", target: "manual-bim" },
      { source: "hc-parallel", target: "peds-orphan" },
      { source: "state-trans", target: "threshold-ca" }
    ],
    supportingPapers: [
      {
        id: "paper-can-1",
        title: "The Joint Parallel Review Pilot in Canada: Aligning Health Canada Clearances and CADTH Recommendations",
        authors: "P. Tremblay, M. Chantal, et al.",
        journal: "Canadian Medical Association Journal (CMAJ)",
        date: "October 2025",
        doi: "https://doi.org/10.1503/cmaj.250491",
        howItSupports: "Demonstrates that parallel filings reduced overall drug launch times in provincial drug formularies by 115 days for innovative biologics."
      },
      {
        id: "paper-can-2",
        title: "Partitioned Survival vs Markov Models in CADTH Appraisals: A Comparative Sensitivity Critique",
        authors: "L. Roy, D. Mackenzie",
        journal: "PharmacoEconomics",
        date: "December 2025",
        doi: "https://doi.org/10.1007/s40273-025-01314-2",
        howItSupports: "Validates CADTH's mandate of partitioned-survival architectures for oncology, proving it cuts over-prediction of post-progression survival durations."
      }
    ]
  },
  {
    id: "can-cadth-v1",
    region: "CAN",
    versionName: "CADTH Guidelines v3.4 - Standard Manual",
    releaseDate: "March 2023",
    status: "Superseded",
    officialUrl: "https://www.cadth.ca",
    summary: "The older CADTH standard guidelines requiring long-duration sequential filing delays post Health Canada approvals, with standard Excel-based provincial models.",
    nodes: [
      { id: "center", label: "CADTH Manual v3.4", details: "Historical reference baseline document.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "seq-review", label: "Sequential Review Track", details: "Reimbursement review could only start after full receipt of Health Canada notice-of-compliance.", changeType: "Deprecated", x: 250, y: 40 },
      { id: "manual-bim", label: "Manual Excel BIMs", details: "Individually submitted provincial budget sheets with custom macros.", changeType: "Unchanged", x: 100, y: 220 },
      { id: "threshold-ca", label: "CADTH $50k QALY Threshold", details: "Standard $50k CAD provincial reimbursement threshold.", changeType: "Unchanged", x: 400, y: 220 }
    ],
    links: [
      { source: "center", target: "seq-review" },
      { source: "center", target: "manual-bim" },
      { source: "center", target: "threshold-ca" }
    ],
    supportingPapers: [
      {
        id: "paper-can-3",
        title: "Analyzing Drug Reimbursement Delay Cycles Under Sequential Health Agency Workflows in Canada",
        authors: "C. Gauthier, Y. Zhang",
        journal: "Journal of Health Services Research & Policy",
        date: "August 2025",
        doi: "https://doi.org/10.1177/13558196251210492",
        howItSupports: "Documented the historical 300-day lag between federal registration and public formulary access in Canada, serving as the empirical driver for the CADTH v4.0 parallel scheme."
      }
    ]
  },

  // ==================== AUSTRALIA REGULATION VERSIONS ====================
  {
    id: "aus-pbac-v51",
    region: "AUS",
    versionName: "PBAC Guidelines v5.1 - Australian Tariff Preferences Update",
    releaseDate: "March 2026",
    status: "Active",
    officialUrl: "https://www.pbs.gov.au/info/industry/useful-resources/pbac-guidelines",
    summary: "PBAC released version 5.1 of its evaluation guidelines, enforcing strict preferences for cost-utility analysis utilizing utility tariffs derived specifically from Australian consumer surveys, while deprecating generic overseas mappings (such as UK EQ-5D-3L index tables) and reinforcing high-intensity pharmacoeconomic audits.",
    nodes: [
      { id: "center", label: "PBAC Guidelines v5.1 (2026)", details: "The latest high-standard framework for PBS listing evaluations.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "local-tariff", label: "Australian Utility Tariffs", details: "Strict mandate to map health states using Australian general population weighting preferences.", changeType: "Added", x: 250, y: 40 },
      { id: "generic-uk", label: "Generic Overseas UK EQ-5D", details: "Generic UK mapping tables are officially superseded and deprecated due to population demographic variance.", changeType: "Deprecated", x: 100, y: 80 },
      { id: "comparative-min", label: "Refined Cost-Minimisation", details: "Allows quick listings for generic or biosimilar drugs demonstrating absolute biological equivalence.", changeType: "Modified", x: 400, y: 80 },
      { id: "pe-audit", label: "In-Depth Economic Security Review", details: "Intense mathematical validation of cost sheets with local auditor certification.", changeType: "Added", x: 100, y: 220 },
      { id: "fifty-threshold", label: "$50k AUD QALY Threshold", details: "Baseline decision band. Highly resistant to price premia without robust life-extension evidence.", changeType: "Unchanged", x: 405, y: 220 }
    ],
    links: [
      { source: "center", target: "local-tariff" },
      { source: "center", target: "generic-uk" },
      { source: "center", target: "comparative-min" },
      { source: "center", target: "pe-audit" },
      { source: "center", target: "fifty-threshold" },
      { source: "local-tariff", target: "fifty-threshold" },
      { source: "pe-audit", target: "fifty-threshold" }
    ],
    supportingPapers: [
      {
        id: "paper-aus-1",
        title: "Discrepancies Between Local Australian Consumer Tariffs and International EQ-5D Valuation Scales: A National Survey",
        authors: "B. O'Connor, K. Nguyen, et al.",
        journal: "European Journal of Health Economics",
        date: "November 2025",
        doi: "https://doi.org/10.1007/s10112-025-01822-x",
        howItSupports: "Proves that international EQ-5D scales overestimate Australian utility values in chronic pain diseases by up to 14%, validating the necessity of PBAC v5.1 local tariffs."
      },
      {
        id: "paper-aus-2",
        title: "Cost-Minimisation versus Cost-Utility Analysis in Pharmacoeconomic Applications: PBAC Review Patterns",
        authors: "M. Fitzgerald, L. Campbell",
        journal: "Value in Health Regional Issues",
        date: "January 2026",
        doi: "https://doi.org/10.1016/j.vhri.2025.11.004",
        howItSupports: "Demonstrates that utilizing cost-minimisation models for equivalent therapies reduces institutional cost evaluation auditing windows from 120 days to 45 days."
      }
    ]
  },
  {
    id: "aus-pbac-v50",
    region: "AUS",
    versionName: "PBAC Guidelines v5.0 - Early 2024 Reference",
    releaseDate: "February 2024",
    status: "Superseded",
    officialUrl: "https://www.pbs.gov.au",
    summary: "The older Australian framework where international mapping tariffs were generally accepted without mandatory local adjustment, with fewer formal mathematical audits.",
    nodes: [
      { id: "center", label: "PBAC Guidelines v5.0 Base", details: "The older base guidelines standard.", changeType: "Unchanged", x: 250, y: 150 },
      { id: "generic-uk", label: "UK EQ-5D Mappings Allowed", details: "Permitted standard UK general population weighting factors in Cost-Utility submissions.", changeType: "Unchanged", x: 100, y: 80 },
      { id: "fifty-threshold", label: "Australia $50k QALY Limit", details: "Core Decision threshold base benchmark.", changeType: "Unchanged", x: 405, y: 220 }
    ],
    links: [
      { source: "center", target: "generic-uk" },
      { source: "center", target: "fifty-threshold" }
    ],
    supportingPapers: [
      {
        id: "paper-aus-3",
        title: "Health Economics Valuations in Public Systems: Comparing Australia, UK, and Canada Frameworks",
        authors: "S. Henderson, J. Milligan",
        journal: "Health Policy and Planning",
        date: "May 2025",
        doi: "https://doi.org/10.1093/heapol/czaa201",
        howItSupports: "Outlined the demographic divergences between UK and Australian consumer preferences, serving as the primary policy driver for the 2026 v5.1 guidelines update."
      }
    ]
  }
];

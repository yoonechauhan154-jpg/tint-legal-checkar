// TypeScript schema for /src/data/states.json
// NEVER invent law values. Unknown values must be "TODO_VERIFY" / null + notes.

export interface WindowRule {
  /** Minimum VLT % required, e.g. 35 means "must allow at least 35% light". null = unknown/unverified. */
  minVLT: number | null;
  /** Optional maximum total visible-light reflectance %, e.g. Massachusetts' 35% alternative to VLT. */
  maxReflectance?: number;
  /**
   * When true, the window is legal on its numbers alone only if a separate, documented
   * requirement is also satisfied, so the checker must answer LEGAL WITH CONDITIONS rather
   * than plain LEGAL. Example: Illinois 12-503(b)/(b-5) rear windows require side mirrors
   * on both sides in conformance with Section 12-502.
   */
  requiresCondition?: boolean;
  /** Human-readable statement of the extra requirement, shown next to the verdict. */
  condition?: string;
  notes: string;
  /** e.g. "AS-1 line / top 5 inches" for windshields. */
  allowedTop: string;
}

export interface VehicleRules {
  windshield: WindowRule;
  frontSide: WindowRule;
  backSide: WindowRule;
  rear: WindowRule;
}

export interface StateSource {
  title: string;
  url: string;
}

export interface MedicalExemption {
  allowed: boolean | 'TODO_VERIFY';
  process: string;
  notes: string;
}

export interface StateTintLaw {
  slug: string;
  name: string;
  abbr: string;
  /** YYYY-MM-DD or "TODO_VERIFY" */
  lastVerified: string;
  published: boolean;
  sources: StateSource[];
  sedan: VehicleRules;
  suvVan: VehicleRules;
  reflectivity: { front: string; back: string };
  prohibitedColors: string[];
  medicalExemption: MedicalExemption;
  stickerRequired: boolean | 'TODO_VERIFY';
  ticketFine: string;
  inspectionNotes: string;
  notes: string;
  faqs: { q: string; a: string }[];
  neighbours: string[];
}

export type WindowKey = keyof VehicleRules; // windshield | frontSide | backSide | rear
export type VehicleKey = 'sedan' | 'suvVan';
